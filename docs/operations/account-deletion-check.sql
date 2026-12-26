-- Chỉ đọc, không đổi gì. Chạy trước và sau khi áp migration tự xóa tài khoản:
-- "nguoi_dung" và "so_dong" phải giữ nguyên nếu trong lúc đó không ai ghi thêm.
select
  (select count(*) from auth.users) as nguoi_dung,
  (select sum((xpath('/row/n/text()',
      query_to_xml(format('select count(*) as n from public.%I', c.relname), false, true, '')))[1]::text::bigint)
   from pg_class c
   join pg_attribute a on a.attrelid = c.oid and a.attname = 'owner_id' and not a.attisdropped
   where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')) as so_dong,
  to_regprocedure('public.delete_account()') is not null as da_cai_ham_xoa,
  coalesce(has_function_privilege('authenticated', to_regprocedure('public.delete_account()')::oid, 'EXECUTE'), false) as app_goi_duoc,
  coalesce(has_function_privilege('anon', to_regprocedure('public.delete_account()')::oid, 'EXECUTE'), false) as khach_goi_duoc;
