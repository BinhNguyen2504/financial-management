# Bật tính năng tự xóa tài khoản

Dành cho chủ dự án. Mã đã có trong app nhưng nút **đang tắt**; không ai thấy gì cho tới khi làm xong các bước dưới. Làm lần lượt, dừng lại ở bất kỳ bước nào cũng an toàn.

Tệp cần chạy: [202612260001_account_deletion.sql](../../supabase/migrations/202612260001_account_deletion.sql). Chủ dự án báo đã chạy tệp này trên Supabase ngày 26/12/2026; chưa thử xóa thật.

## Tệp migration làm gì

Tệp **không sửa và không xóa dòng dữ liệu nào**. Nó chỉ cài thêm chức năng, gồm năm phần:

| Phần | Làm gì |
|---|---|
| 1. Tự kiểm tra | Xem đã đủ các migration trước và đủ quyền xóa email đăng nhập chưa. Thiếu thì báo lỗi và không tạo gì. |
| 2. Quyền đọc, xóa | Cho role "làm trống dữ liệu" sẵn có đụng tới bốn bảng mà việc làm trống vẫn giữ lại: nhật ký nhập, nhật ký làm trống, số lần làm trống, bố cục Tổng quan. Chỉ với dữ liệu của người đang yêu cầu. |
| 3. Hàm `erase_account_rows` | Xóa dữ liệu trong 45 bảng của đúng một người. App và người ngoài không gọi thẳng được. |
| 4. Hàm `delete_account` | Hàm duy nhất app gọi. Không nhận tên người cần xóa; tự lấy người đang đăng nhập. Xóa dữ liệu rồi xóa email trong cùng một lần: lỗi ở đâu thì tất cả trở lại như cũ. |
| 5. Trả lại quyền tạm | Quyền mượn trong lúc cài được trả về như trước. |

Nếu sau này có bảng mới mà quên thêm vào danh sách, hàm từ chối xóa và nêu tên bảng, không bỏ sót âm thầm.

## Bước 1: sao lưu cơ sở dữ liệu

Migration không đụng dữ liệu, nhưng nên có bản sao trước mọi lần chạy. Gói Supabase miễn phí có thể không có bản sao tự động: xem **Database → Backups**. Nếu không có thì tự tạo trên máy của bạn:

1. Cài công cụ PostgreSQL, bản không cũ hơn bản của Supabase (xem ở **Settings → Infrastructure**). Trên Mac: `brew install libpq`, rồi dùng `$(brew --prefix libpq)/bin/pg_dump`.
2. Trong Supabase bấm **Connect**, chọn **Session pooler**, chép địa chỉ và **xóa phần mật khẩu** khỏi địa chỉ đó. Lệnh dưới sẽ hỏi mật khẩu, nên mật khẩu không nằm lại trong lịch sử lệnh.
3. Ở thư mục dự án, chạy:

   ```bash
   mkdir -p backups
   pg_dump "ĐỊA_CHỈ_KHÔNG_CÓ_MẬT_KHẨU" --schema=public --schema=auth --format=custom --file=backups/truoc-xoa-tai-khoan.dump
   pg_restore --list backups/truoc-xoa-tai-khoan.dump | grep -c "TABLE DATA"
   ```

   Dòng cuối phải in ra một số lớn hơn 45. In ra 0 hoặc báo lỗi thì chưa có bản sao, đừng làm tiếp.

Tệp này chứa dữ liệu và email của **mọi người**. Chỉ giữ ở máy riêng (thư mục `backups/` không lên GitHub), và xóa khi không cần nữa: trong đó còn cả những người sẽ xóa tài khoản sau này.

Ngoài ra, vào Cài đặt trong app và tải bản sao lưu của chính bạn.

## Bước 2: chạy migration

1. Mở đúng dự án → **SQL Editor**. Chạy [account-deletion-check.sql](account-deletion-check.sql) và ghi lại `nguoi_dung`, `so_dong`.
2. Dán toàn bộ tệp migration vào một cửa sổ mới rồi chạy **một lần cả tệp**.
3. Chạy lại tệp kiểm tra. Đúng khi: `nguoi_dung` và `so_dong` như cũ (nếu không ai ghi thêm), `da_cai_ham_xoa` và `app_goi_duoc` là `true`, `khach_goi_duoc` là `false`.

Nếu báo lỗi, chưa có gì được tạo. Chép nguyên dòng lỗi để tìm nguyên nhân:

| Lỗi | Nghĩa là |
|---|---|
| `ACCOUNT_DELETION_PREREQUISITE_MISSING` | Còn thiếu một migration trước đó. |
| `ACCOUNT_DELETION_AUTH_ACCESS_MISSING` | Tài khoản SQL Editor không được phép xóa email đăng nhập. Đừng tự cấp thêm quyền; cần đổi cách làm. |
| `lock timeout` | Có người đang ghi dữ liệu. Chờ ít phút rồi chạy lại. |

## Bước 3: thử bằng một tài khoản phụ

1. Trên Vercel → **Settings → Environment Variables**, thêm `ACCOUNT_DELETION` cho Production, giá trị là **email của tài khoản phụ**. Nhiều email thì cách nhau bằng dấu phẩy. Triển khai lại (**Redeploy**) để có hiệu lực.
2. Đăng nhập tài khoản **chính**: Cài đặt không được có mục "Xóa tài khoản".
3. Đăng nhập tài khoản **phụ**, ghi vài khoản, tải bản sao lưu, rồi xóa tài khoản theo hướng dẫn trên màn hình.
4. Kiểm tra: tài khoản phụ không còn trong **Authentication → Users**; tài khoản chính vẫn đủ dữ liệu; `nguoi_dung` giảm đúng 1.
5. Đăng ký lại bằng email phụ và nhập bản sao lưu vừa tải.

Thử luôn mã cũ trong lần xóa ở mục 3: nhập đúng mã rồi để yên hơn 10 phút mới bấm Xóa vĩnh viễn. App phải đòi mã mới và tài khoản vẫn còn; gửi mã mới rồi xóa tiếp.

Nếu app luôn báo "Mã xác nhận đã quá 10 phút" dù vừa nhập mã thì Auth thật trả thông tin khác bản thử; để nút tắt và báo lại.

## Bước 4: mở cho mọi người

Chỉ làm khi trang "Dữ liệu của bạn" đã có địa chỉ liên hệ cho người mất hộp thư. Đổi `ACCOUNT_DELETION` thành `all` rồi triển khai lại. Trang đó tự đổi sang cách xóa trong Cài đặt.

## Tắt hoặc gỡ

- **Tắt:** xóa biến `ACCOUNT_DELETION` rồi triển khai lại. Nút biến mất và máy chủ từ chối.
- **Gỡ hàm** (không đụng dữ liệu): `drop function public.delete_account(); drop function public.erase_account_rows();`
- Tài khoản đã xóa thì **không lấy lại được**, trừ khi người đó có bản sao lưu.
