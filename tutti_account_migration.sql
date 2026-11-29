-- Supabase の SQL Editor に貼って実行してください（1回だけ）

-- 1) テーブルと列
create table if not exists public.school_owner_extra (
  school_id uuid not null,
  user_id   uuid not null,
  created_at timestamptz not null default now(),
  primary key (school_id, user_id)
);
create table if not exists public.school_owner_transfers (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null,
  from_user uuid,
  to_email text not null,
  status text not null default 'pending',   -- pending / done / cancelled
  created_at timestamptz not null default now(),
  claimed_at timestamptz
);
alter table public.school_owner_extra enable row level security;
alter table public.school_owner_transfers enable row level security;
alter table public.schools add column if not exists needs_account_migration boolean not null default false;

-- 2) 既存の is_school_owner はそのまま残し、「移行先アカウント」も組織アカウントとして認める
do $$ begin
  if to_regprocedure('public.is_school_owner_legacy(uuid)') is null then
    alter function public.is_school_owner(uuid) rename to is_school_owner_legacy;
  end if;
end $$;
create or replace function public.is_school_owner(p_school_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.is_school_owner_legacy(p_school_id), false)
      or exists (select 1 from public.school_owner_extra e
                 where e.school_id = p_school_id and e.user_id = auth.uid());
$$;
grant execute on function public.is_school_owner(uuid) to authenticated;

-- 3) 移行の内部処理（直接は呼べない）
create or replace function public._apply_owner_transfer(p_school_id uuid, p_user_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.school_memberships set is_admin = true
    where school_id = p_school_id and user_id = p_user_id;
  insert into public.school_owner_extra(school_id, user_id) values (p_school_id, p_user_id)
    on conflict do nothing;
  update public.school_owner_transfers set status = 'done', claimed_at = now()
    where school_id = p_school_id and status = 'pending';
  update public.schools set needs_account_migration = false where id = p_school_id;
end; $$;
revoke all on function public._apply_owner_transfer(uuid, uuid) from public, anon, authenticated;

-- 4) 案内を出すべきか（組織アカウントにだけ true を返す）
create or replace function public.get_migration_notice(p_school_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_needed boolean; v_pending text;
begin
  if auth.uid() is null or not public.is_school_owner(p_school_id) then
    return jsonb_build_object('needed', false);
  end if;
  select needs_account_migration into v_needed from public.schools where id = p_school_id;
  select to_email into v_pending from public.school_owner_transfers
    where school_id = p_school_id and status = 'pending' order by created_at desc limit 1;
  return jsonb_build_object('needed', coalesce(v_needed, false), 'pending_email', v_pending);
end; $$;

-- 5) 移行の申請（新アドレスがすでに部員なら即時移行、まだなら新アカウントの初回ログインで完了）
create or replace function public.request_owner_transfer(p_school_id uuid, p_email text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_email text := lower(trim(p_email)); v_uid uuid;
begin
  if auth.uid() is null or not public.is_school_owner(p_school_id) then raise exception 'not allowed'; end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'invalid email'; end if;
  if v_email = lower(coalesce(auth.jwt() ->> 'email', '')) then raise exception 'same account'; end if;
  update public.school_owner_transfers set status = 'cancelled'
    where school_id = p_school_id and status = 'pending';
  insert into public.school_owner_transfers(school_id, from_user, to_email)
    values (p_school_id, auth.uid(), v_email);
  select id into v_uid from auth.users where lower(email) = v_email limit 1;
  if v_uid is not null and exists (select 1 from public.school_memberships
                                   where school_id = p_school_id and user_id = v_uid) then
    perform public._apply_owner_transfer(p_school_id, v_uid);
    return jsonb_build_object('status', 'transferred');
  end if;
  return jsonb_build_object('status', 'pending');
end; $$;

-- 6) 新アカウントのログイン時に、受付済みの移行を完了させる
create or replace function public.claim_school_transfer()
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_email text := lower(coalesce(auth.jwt() ->> 'email', '')); r record; v_done boolean := false;
begin
  if auth.uid() is null or v_email = '' then return null; end if;
  for r in select * from public.school_owner_transfers
           where status = 'pending' and lower(to_email) = v_email loop
    if exists (select 1 from public.school_memberships
               where school_id = r.school_id and user_id = auth.uid()) then
      perform public._apply_owner_transfer(r.school_id, auth.uid());
      v_done := true;
    end if;
  end loop;
  if v_done then return jsonb_build_object('status', 'claimed'); end if;
  return null;
end; $$;

-- 7) 「すでに専用アカウントです」
create or replace function public.acknowledge_dedicated_account(p_school_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or not public.is_school_owner(p_school_id) then raise exception 'not allowed'; end if;
  update public.schools set needs_account_migration = false where id = p_school_id;
end; $$;

grant execute on function public.get_migration_notice(uuid) to authenticated;
grant execute on function public.request_owner_transfer(uuid, text) to authenticated;
grant execute on function public.claim_school_transfer() to authenticated;
grant execute on function public.acknowledge_dedicated_account(uuid) to authenticated;

-- 8) 既存の組織すべてに案内を出す（笠岡高校・法政国際・東邦・中京・新栄中なども対象）
--    ※ 特定の団体だけにしたい場合は、下の行の末尾に where school_name like '%笠岡%' などを付けてください
update public.schools set needs_account_migration = true;
