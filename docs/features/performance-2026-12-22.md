# Giảm thời gian chờ khi lưu — 22/12/2026

Người dùng báo: thao tác lưu chờ lâu, mở trang cũng chậm nhưng dễ chịu hơn. Phần này ghi nguyên nhân, cách sửa và cách kiểm tra trên bản online.

## Nguyên nhân: function và database ở hai nửa trái đất

- Bản online chạy function ở Washington (`iad1`, mặc định của Vercel cho project mới): header `x-vercel-id: hkg1::iad1::…` của trang landing và API, đo ngày 22/12/2026. Database Supabase ở Singapore (`ap-southeast-1`).
- Mỗi câu SQL là ít nhất một lượt đi–về giữa hai nơi. Câu có tham số tốn hai lượt, vì `postgres.js` với `prepare: false` hỏi kiểu tham số trước rồi mới chạy. Các câu trong một transaction phải chạy lần lượt.
- Vì vậy thời gian chờ gần như chỉ là số lượt nhân với khoảng cách, không phải do gói Supabase Free hay do phép tính.

Đo bằng repository thật trên PostgreSQL cục bộ cô lập, qua proxy TCP thêm độ trễ (không gồm HTTP, Auth và khởi động function):

| Thao tác | Câu SQL | Lượt đi–về | Đo ở RTT 100 ms | Ước tính ở 230 ms (Washington–Singapore) | Đo ở RTT 2 ms (cùng vùng) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mở Chi tiêu | 7 | ~10 | 1,0 giây | ~2,4 giây | 33 ms |
| Mở Mục tiêu | 12 | ~19 | 1,9 giây | ~4,3 giây | 57 ms |
| Ghi "Vừa chi" / bỏ tiền vào một hũ | 15 | ~26 | 2,6 giây | ~6 giây | 76 ms |
| Lưu một mục tiêu | 23 | ~41 | 4,1 giây | ~9,5 giây | 117 ms |

Cột 230 ms là phép nhân từ số lượt, với RTT giả định; không phải số đo trên cloud.

## Cách sửa

- **`vercel.json` đặt `regions: ["sin1"]`** (Singapore), cùng vùng với database và gần Việt Nam hơn. Có hiệu lực từ lần deploy kế tiếp. Nếu chuyển database sang vùng khác thì phải đổi giá trị này theo.
- **Bỏ tiền vào hũ hiện kết quả ngay.** Trước đây dòng hũ chờ server rồi mới đổi, và "Bỏ tiền vào tất cả" chờ lần lượt từng hũ. Nay màn hình đổi ngay khi chạm, bằng chính engine mà server dùng (`features/expenses/funding-marks.ts`), kèm vòng xoay nhỏ và dòng "Đang lưu thay đổi…".
  - Chỉ là phần hiển thị: version, lịch sử và mọi lệnh gửi đi vẫn dựa trên dữ liệu server đã xác nhận.
  - Lưu lỗi thì hũ trở về trạng thái đã lưu, kèm thông báo như trước. Thông báo thành công vẫn chỉ hiện sau khi server xác nhận.
  - Đóng hoặc tải lại tab ngay trong trang Chi tiêu khi còn dấu chưa lưu thì trình duyệt hỏi lại, nếu trình duyệt hỗ trợ (Safari trên iPhone thường không hỏi). Chuyển sang trang khác trong ứng dụng thì không hỏi; việc lưu vẫn chạy tiếp nếu không đóng tab.
  - "Vừa chi" và "Cập nhật số còn lại" của hũ đang lưu tạm khóa. Hộp thoại Vừa chi mở trong lúc này khóa ô nhập tới khi các dấu lưu xong rồi mới cho gõ, nên số đã gõ không đổi nghĩa. Sau đó dữ liệu của hộp thoại cố định: nơi khác vừa sửa thì vẫn báo xung đột như trước.
  - Giới hạn: mở biểu mẫu sửa/thêm hũ khi còn dấu đang lưu thì khi lưu có thể báo dữ liệu đã thay đổi; chọn tải lại, nội dung đã nhập được giữ.

## Cố ý không đổi

- Không gộp hay viết lại SQL ghi dữ liệu tài chính: khi cùng vùng, phần này còn khoảng 0,1 giây, không đáng đánh đổi thứ tự khóa và idempotency.
- Các biểu mẫu có số tiền vẫn chờ server xác nhận rồi mới đóng, để không báo "đã lưu" khi chưa chắc.
- Không lưu dữ liệu tài chính vào browser storage, không bỏ bước `getUser()` ở mỗi request.

## Kiểm tra sau khi deploy

1. Mở tab Network, xem header `x-vercel-id` của một request `/api/v1/…`: phần giữa phải là `sin1`.
2. Muốn xem chi tiết, đặt tạm `FINANCIAL_TIMING=1` rồi đọc `Server-Timing` (Auth, lấy kết nối, SQL, tổng); xong thì tắt.
3. Lần mở đầu tiên sau một lúc không dùng vẫn có thể chậm hơn do function khởi động lại.
