-- Supabase の SQL Editor に貼って実行してください（1回だけ）

-- 個人あての連絡は「宛先の本人」と「その団体の管理者」だけが読める
drop policy if exists "announcements_select_visible" on public.announcements;
create policy "announcements_select_visible"
  on public.announcements for select
  using (
    school_id in (select school_id from public.school_memberships where user_id = auth.uid())
    and (
      recipient_ids is null
      or cardinality(recipient_ids) = 0
      or auth.uid() = any(recipient_ids)
      or exists (
        select 1 from public.school_memberships m
        where m.user_id = auth.uid() and m.school_id = announcements.school_id and m.is_admin = true
      )
    )
  );

-- 保存時の権限エラー対策
grant select, insert, update (recipient_ids) on public.announcements to authenticated;
