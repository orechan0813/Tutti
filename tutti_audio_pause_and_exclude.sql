-- Supabase の SQL Editor に貼って実行してください

-- A) 音声ファイルのアップロードを、サーバー側でも止める（画面を改造されても通らない）
--    ※連絡の添付（画像・PDFなど）は今まで通り使えます
drop policy if exists "song_audio_upload_paused_insert" on storage.objects;
drop policy if exists "song_audio_upload_paused_update" on storage.objects;
create policy "song_audio_upload_paused_insert"
  on storage.objects as restrictive for insert to authenticated
  with check (bucket_id <> 'song-audio' or name !~* '\.(audio|mp3|m4a|wav|ogg|aac|flac|opus|wma|aiff?)$');
create policy "song_audio_upload_paused_update"
  on storage.objects as restrictive for update to authenticated
  using (bucket_id <> 'song-audio' or name !~* '\.(audio|mp3|m4a|wav|ogg|aac|flac|opus|wma|aiff?)$');
-- 再開するときは次の2行を実行：
--   drop policy "song_audio_upload_paused_insert" on storage.objects;
--   drop policy "song_audio_upload_paused_update" on storage.objects;

-- B) @example.com のアカウントを集計から除外（ノーカン）
create or replace function public.record_access(p_kind text)
returns void language plpgsql security definer set search_path = public as $$
declare d date := (now() at time zone 'Asia/Tokyo')::date;
begin
  if p_kind not in ('total','demo') then return; end if;
  if lower(coalesce(auth.jwt() ->> 'email','')) like '%@example.com' then return; end if;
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
    select 'schools_total', count(*)::bigint from public.schools s
      where exists (select 1 from public.school_memberships m join auth.users u on u.id = m.user_id
                    where m.school_id = s.id and lower(coalesce(u.email,'')) not like '%@example.com')
  union all
    select 'schools_7d', count(*)::bigint from public.schools s
      where s.created_at >= now() - interval '7 days'
        and exists (select 1 from public.school_memberships m join auth.users u on u.id = m.user_id
                    where m.school_id = s.id and lower(coalesce(u.email,'')) not like '%@example.com')
  union all
    select 'members_total', count(distinct m.user_id)::bigint
      from public.school_memberships m join auth.users u on u.id = m.user_id
      where lower(coalesce(u.email,'')) not like '%@example.com'
  union all
    select 'members_7d', count(distinct m.user_id)::bigint
      from public.school_memberships m join auth.users u on u.id = m.user_id
      where m.created_at >= now() - interval '7 days' and lower(coalesce(u.email,'')) not like '%@example.com';
end; $$;

grant execute on function public.record_access(text) to anon, authenticated;
grant execute on function public.get_access_stats() to authenticated;
