# Xóa hẳn một tài khoản

Dành cho chủ dự án, khi một người dùng yêu cầu xóa tài khoản. Khi [nút tự xóa](account-deletion-rollout.md) đã bật, cách này chỉ còn dùng cho người mất hộp thư nên không nhận được mã; khi đó phải xác nhận đúng người bằng cách khác bước 1. Trang công khai `/privacy` hứa việc này, nên đừng bỏ bước nào. Thao tác **không hoàn tác được**.

Làm trống dữ liệu trong Cài đặt không đủ để xóa tài khoản: bảng nhật ký nhập/làm trống và bố cục Tổng quan vẫn trỏ tới người dùng, nên Supabase từ chối xóa.

1. **Xác nhận đúng người.** Gửi thư tới đúng email đăng nhập và chờ họ trả lời đồng ý từ email đó. Nhắc họ tải bản sao lưu trong Cài đặt nếu còn muốn giữ dữ liệu.
2. Mở đúng dự án Supabase → **Authentication → Users**, tìm email đó và sao chép **User UID**.
3. Mở **SQL Editor**, dán toàn bộ [delete-account.sql](delete-account.sql), điền `USER_UID` và `USER_EMAIL` rồi chạy. Thông báo `Deleted … rows` là thành công. Hai giá trị không thuộc cùng một người thì tệp dừng và không xóa gì.
4. Quay lại **Authentication → Users**, chọn người đó → **Delete user**. Bước này xóa email, họ tên, ngày sinh, giới tính và các phiên đăng nhập.
5. Báo lại cho người yêu cầu.

Nếu bước 4 báo lỗi, có thể thiết bị của họ vừa ghi thêm dữ liệu: chạy lại bước 3 rồi thử lại.

Bản sao lưu do Supabase giữ, nếu gói đang dùng có, tự hết hạn theo lịch của Supabase. Đừng lưu UID hay email của người đã xóa vào kho này; kho đang công khai.

Khi thêm bảng mới có `owner_id`, thêm bảng đó vào danh sách trong tệp SQL. Quên thì tệp tự dừng và nêu tên bảng thiếu.

**Kiểm chứng 25/12/2026:** `tests/delete-account-postgres.test.ts` chạy tệp này trên PostgreSQL cục bộ. Chưa chạy trên Supabase thật.
