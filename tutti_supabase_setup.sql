-- Supabase の SQL Editor に貼って実行してください（1回だけ）

-- 1) 個人あて連絡
alter table public.announcements add column if not exists recipient_ids uuid[];

-- ※ announcements に既存の SELECT ポリシーがある場合は、先にそれを drop してください
--   （残っていると個人あての連絡が全員に見えます）
create policy "announcements_select_visible"
  on public.announcements for select
  using (
    school_id in (select school_id from public.school_memberships where user_id = auth.uid())
    and (
      recipient_ids is null
      or cardinality(recipient_ids) = 0
      or auth.uid() = any(recipient_ids)
      or author_id = auth.uid()
    )
  );

-- 2) アクセス数（Tutti全体 / デモ画面）
create table if not exists public.access_counts (key text primary key, count bigint not null default 0);
alter table public.access_counts enable row level security;

create or replace function public.record_access(p_kind text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_kind not in ('total','demo') then return; end if;
  insert into public.access_counts(key, count) values (p_kind, 1)
  on conflict (key) do update set count = public.access_counts.count + 1;
end; $$;

create or replace function public.get_access_stats()
returns table(key text, count bigint) language plpgsql security definer set search_path = public as $$
begin
  if lower(coalesce(auth.jwt() ->> 'email','')) <> 'sachi.re.ko@gmail.com' then
    raise exception 'not allowed';
  end if;
  return query select a.key, a.count from public.access_counts a;
end; $$;

grant execute on function public.record_access(text) to anon, authenticated;
grant execute on function public.get_access_stats() to authenticated;
