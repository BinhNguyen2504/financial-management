# Đợt 9, phần A: ghi nhanh và xem lại từng khoản chi — 23/12/2026

Đợt này phục vụ hai việc làm hằng ngày: ghi khoản vừa chi và xem tiền đã đi đâu. Công thức tiền và định dạng số của CSV không đổi; **không có migration**. Phần nhìn mới (khối số chính, hình hũ vơi dần) thuộc phần B, chưa làm.

## Vừa chi

- **Nút Ghi trên điện thoại mở thẳng form Vừa chi** (`/budgets?add=record`). **Vừa nhận tiền** và **Để dành** nằm ở đầu form; chuyển sang đó khi đang nhập dở thì hỏi trước. Tài khoản chưa có hũ dùng được vẫn thấy ba lựa chọn như trước.
- **Số tiền đứng đầu.** Hũ là các nút bấm: có tối đa 6 hũ thì hiện đủ, nhiều hơn thì hiện các hũ hay dùng trong 60 ngày gần đây và danh sách **Hũ khác**. Hũ dùng gần nhất được chọn sẵn.
- **Gõ tắt** ở mọi ô số tiền VND: `45k`, `1,5tr`, `1tr2` (1.200.000), `2 tỷ`. Số đọc được hiện ngay dưới ô. Phần không ra số đồng nguyên, hoặc có thể hiểu theo hai cách như `1,500k`, thì báo lỗi. Bàn phím số không có chữ nên form có nút **000**.
- **Ghi chú** không bắt buộc, tối đa 200 ký tự.
- **Lưu và ghi tiếp** lưu rồi giữ form mở. Nút này không hiện khi mở form từ một hũ cụ thể hoặc khi khoản chi vượt số trong hũ.

Với hũ hay dùng, từ một trang bất kỳ: chạm Ghi, nhập số, chạm Lưu.

## Khoản chi

- Thẻ **Khoản chi** ở trang Chi tiêu xếp theo ngày, có tổng từng ngày, tìm theo ghi chú, tên hũ hoặc số tiền, và theo bộ lọc hũ đang bật. Chi tiết hũ chi tháng có thẻ cùng tên.
- Danh sách đọc từ lịch sử đã lưu, nên có cả những lần ghi bằng Vừa chi trước đây. Khoản đã hoàn tác không hiện.
- **Xóa một khoản** (lệnh `undoQuickSpend`) tính lại số còn lại như chưa có khoản đó và giữ nguyên các khoản ghi sau. Hoàn tác trong thông báo dùng cùng lệnh này.
- **Khoản không xóa được:** sau khi bạn nhập lại số còn lại hoặc sửa kế hoạch tháng của hũ, các khoản trước đó đã nằm trong số mới. Khoản ghi trước đợt 9 cũng chỉ xem được, vì lịch sử cũ không lưu trạng thái trước khi ghi. Muốn sửa thì cập nhật số còn lại của hũ.
- Khoản của hũ chi tháng trong tháng đã qua chỉ để xem lại. Nếu mức tháng đã giảm đến mức số tiền trả lại không còn vừa hũ thì cũng không có nút xóa.
- **Phần không có từng khoản:** số đã chi tính từ số còn lại mà không khớp với khoản nào được ghi thành một dòng riêng.
- Hũ tích lũy dùng lại cách sửa và xóa lần sử dụng có sẵn.

## Còn được tiêu mỗi ngày

Thẻ Chi tiêu ở Tổng quan lấy tiền còn trong các hũ chi tháng, trừ các hũ cố định, chia cho số ngày còn lại của tháng (tính cả hôm nay), làm tròn xuống nghìn đồng.

- **Hũ cố định** (tiền nhà, điện, internet) do người dùng tự chọn, ở thẻ này hoặc trong chi tiết hũ. Chưa chọn thì thẻ nói rõ số này còn gồm các hóa đơn.
- Không còn tiền thì không hiện số này. Đây là mức tham khảo, không phải giới hạn.

## Form giao dịch

Tiết kiệm và Đầu tư đặt ô số tiền ngay sau phần chọn khoản, trước ngày giao dịch. Quỹ đã có thứ tự này. Nút hướng dẫn và chú thích bắt buộc nằm chung một hàng ở cả ba form. Ô ngày bỏ câu giải thích định dạng, giữ dòng ngày đã chọn.

## Dữ liệu

- `quickSpend.note` và trạng thái `before` nằm trong chi tiết audit. `JarRule.fixed` nằm trong JSON cấu hình hũ. Cả hai không cần cột mới.
- Sao lưu giữ hai phần này. File sao lưu có hũ cố định **không khôi phục được bằng bản ứng dụng trước đợt 9**, vì bản cũ kiểm tra chặt các trường của cấu hình hũ.
- **Lùi phiên bản:** bản cũ vẫn đọc và ghi sổ, bỏ qua ghi chú và dấu hũ cố định. Nhưng tài khoản đã lưu hũ cố định sẽ không tải được bản sao lưu đầy đủ và không làm trống được dữ liệu bằng bản cũ, vì bước kiểm tra sao lưu của bản cũ từ chối trường `fixed`. Nên sửa tiếp thay vì lùi.
- Lịch sử trước đợt 9 không ghi rõ lần hoàn tác. Lần sửa tháng trong vòng 60 giây sau một khoản chi cũ được hiểu là hoàn tác, nên hiếm khi danh sách thiếu một khoản cũ. Số tiền của hũ không bị ảnh hưởng.

## Kiểm chứng

@@EVIDENCE@@
