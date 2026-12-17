-- =====================================================================
-- Xoá tài khoản khách (Google Play / App Store bắt buộc có).
-- Chạy file này một lần trong Supabase → SQL Editor, sau orders.sql.
-- Khách đang đăng nhập gọi rpc('delete_my_account') để xoá chính mình.
-- Đơn hàng và yêu cầu bánh theo mẫu vẫn giữ để tiệm đối soát (user_id tự về null).
-- =====================================================================
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Bạn cần đăng nhập để xoá tài khoản';
  end if;
  -- Không cho tài khoản quản trị tự xoá ở đây, tránh khoá mất trang admin
  if exists (select 1 from public.admins where user_id = v_uid) then
    raise exception 'Tài khoản admin không xoá ở đây được';
  end if;
  -- Ảnh mẫu khách đã tải lên: bỏ chủ sở hữu để xoá tài khoản không bị vướng (bản Supabase cũ có ràng buộc này)
  begin
    update storage.objects set owner = null where owner = v_uid;
  exception when others then null;
  end;
  delete from auth.users where id = v_uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
