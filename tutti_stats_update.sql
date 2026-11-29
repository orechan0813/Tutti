-- Supabase の SQL Editor に貼って実行してください（1回だけ）

-- 団体・部員の「登録日」列（既存データは日付不明のまま＝直近7日の増加には入りません）
alter table public.schools add column if not exists created_at timestamptz;
alter table public.schools alter column created_at set default now();
alter table public.school_memberships add column if not exists created_at timestamptz;
alter table public.school_memberships alter column created_at set default now();

-- アクセス数の日別記録（直近7日の増加数用）
create table if not exists public.access_daily (
  day   date   not null,
  key   text   not null,
  count bigint not null default 0,
  primary key (day, key)
);
alter table public.access_daily enable row level security;

create or replace function public.record_access(p_kind text)
returns void language plpgsql security definer set search_path = public as $$
declare d date := (now() at time zone 'Asia/Tokyo')::date;
begin
  if p_kind not in ('total','demo') then return; end if;
  insert into public.access_counts(key, count) values (p_kind, 1)
  on conflict (key) do update set count = public.access_counts.count + 1;
  insert into public.access_daily(day, key, count) values (d, p_kind, 1)
  on conflict (day, key) do update set count = public.access_daily.count + 1;
end; $$;

create or replace function public.get_access_stats()
returns table(key text, count bigint) language plpgsql security definer set search_path = public as $$
declare d date := (now() at time zone 'Asia/Tokyo')::date;
begin
  if lower(coalesce(auth.jwt() ->> 'email','')) <> 'sachi.re.ko@gmail.com' then
    raise exception 'not allowed';
  end if;
  return query
    select a.key, a.count from public.access_counts a
  union all
    select a.key || '_7d', coalesce(sum(a.count), 0)::bigint
      from public.access_daily a where a.day >= d - 6 group by a.key
  union all
    select 'schools_total', count(*)::bigint from public.schools
  union all
    select 'schools_7d', count(*)::bigint from public.schools where created_at >= now() - interval '7 days'
  union all
    select 'members_total', count(distinct user_id)::bigint from public.school_memberships
  union all
    select 'members_7d', count(distinct user_id)::bigint from public.school_memberships where created_at >= now() - interval '7 days';
end; $$;

grant execute on function public.record_access(text) to anon, authenticated;
grant execute on function public.get_access_stats() to authenticated;
