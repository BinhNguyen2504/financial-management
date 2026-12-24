# Đợt 9, phần B: khối số chính và hình hũ — 23/12/2026

Phần B chỉ đổi cách hiển thị: con số quan trọng nhất nổi hẳn lên, và mỗi hũ cho thấy ngay còn nhiều hay ít. Không đổi cách tính tiền, dữ liệu, CSV hay số chạm; **không có migration**.

Mới áp dụng cho **Tổng quan** và **Chi tiêu**. Tiết kiệm, Đầu tư, Quỹ và Mục tiêu giữ nguyên cho đến khi người dùng xem trên điện thoại thật và đồng ý.

## Khối số chính

- **Tổng quan:** khi thẻ Chi tiêu đứng đầu, "Còn trong các hũ chi tháng này" và "Còn được tiêu mỗi ngày" nằm trong một khối nền đậm. Câu giải thích và nút Chọn hũ cố định nằm ngay dưới khối. Các thẻ khác bỏ viền và bóng.
- **Chi tiêu:** "Còn trong mọi hũ" là khối nền đậm. Bốn số còn lại bỏ thẻ, chỉ còn đường kẻ mảnh.
- Nền sáng dùng màu chính của từng chủ đề; nền tối dùng sắc trầm hơn để không chói. Mỗi trang chỉ có một khối như vậy.

## Hình hũ

- Có ở danh sách hũ (điện thoại và máy tính), chi tiết hũ, form Vừa chi và khối số chính của Tổng quan. Biểu tượng của hũ nằm trong hình; riêng 🫙 thì không vẽ thêm.
- **Mực** là số còn lại so với số lớn hơn giữa tiền có trong hũ tháng này và mức tháng. Vì vậy hũ chỉ còn ít tiền cũ và chưa được bỏ thêm sẽ gần cạn. Còn tiền thì luôn thấy một vạch mực.
- Hũ vượt mức hoặc còn dưới một phần năm dùng màu cần để ý. Chữ "Vượt …" và "Đã dùng …%" vẫn đứng cạnh, nên không phải đoán theo màu.
- Trong form Vừa chi, mực hạ theo số đang gõ. Máy bật giảm chuyển động thì mực đổi ngay, không chạy.
- **Ẩn số tiền** thì hình không có mực, vì mực cũng cho biết còn bao nhiêu.
- Hình thay thanh mức dùng mảnh trước đây.

## Lưới kiểm thử giao diện

- `npm run test:visual` chụp chín trang, chi tiết hũ và form Vừa chi trên dữ liệu mẫu đầy đủ (máy tính và điện thoại, sáng và tối; Tổng quan và Chi tiêu ở cả năm chủ đề), rồi so với bộ ảnh chụp trước khi sửa. Chỉ chạy trên máy: phông chữ và "hôm nay" khác nhau giữa các máy và các ngày.
- `tests/browser/layout-guard.spec.ts` chạy trong CI trên tài khoản đủ dữ liệu: nút có viền cách nhau ít nhất 6px, không chữ nào bị cắt, trang không tràn ngang ở 1440, 390 và 360px, tương phản đạt ở năm chủ đề sáng và tối. Kiểm thử cũ chạy trên tài khoản trống nên đã bỏ sót lỗi hai nút Sửa và Xóa dính nhau.
- Bộ chạy kiểm thử nay tự xóa bản build và cơ sở dữ liệu tạm sau mỗi lượt.

## Kiểm chứng

Trên máy (Node 22.12.0, macOS), ngày 23/12/2026:

- lint, architecture (**382 source files / 0 violations**), format, typecheck và **593/593 unit** qua; có ca cho mức mực (`tests/jar-level.test.ts`).
- So ảnh với bản trước khi sửa: chỉ Tổng quan, Chi tiêu, chi tiết hũ và form Vừa chi khác. Thu nhập, Tiết kiệm, Đầu tư, Quỹ, Mục tiêu, Báo cáo và Cài đặt khớp. Đã xem ảnh khác biệt ở máy tính và điện thoại, sáng và tối, đủ năm chủ đề ở ít nhất một khung hình.
- Thử thêm ở 360px: số tiền 98 tỷ, chữ 200%, ẩn số tiền, chi vượt số trong hũ; trang không tràn ngang.
- Browser (Chromium máy tính và mô phỏng iPhone 13): `layout-guard`, `round9-daily`, `daily-use`, `landing` **67 qua / 1 bỏ qua**; `overview`, `zen`, `first-steps`, `expense-funded`, `keep-draft` **72 qua / 2 bỏ qua**; trước các sửa đổi sau rà soát, `workspace-spacing`, `workspace-comfort`, `round6-clarity`, `friendly-content`, `ui-quality`, `review-data` **36/36**.
- Thử ngược: gỡ khoảng cách giữa nút Sửa và Xóa thì `layout-guard` báo lỗi đúng chỗ.
- Rà soát độc lập (invariant-reviewer) tìm 5 điểm, đã sửa; đáng kể nhất: mực đứng yên khi gõ khoản chi cho hũ tích lũy chưa đánh dấu bỏ tiền, và bố cục để lộ số dư từ 100 triệu khi đang ẩn số tiền.
- CI GitHub trên nhánh `ux-round-9b` (`3aba1cf`, run 51374444748): job `check` qua (gồm `test:db`), job `browser` **663 qua / 0 lỗi / 9 bỏ qua** (44,1 phút).
- CI chạy lại trên `main` (`acca9f0`): **662 qua / 1 lỗi / 9 bỏ qua**. Lỗi ở ca “a jar empties as its money is spent” trên máy tính, do ca kiểm thử chứ không do app: dữ liệu mẫu có năm hũ dùng cùng ngày nên hũ chọn sẵn thay đổi theo lượt; trúng hũ 36 triệu thì 300.000 ₫ chưa tới 1% và mức mực giữ nguyên 88. Ca này nay luôn chọn hũ Du lịch.

Giới hạn: chưa kiểm trên điện thoại thật, Safari, Firefox, trình đọc màn hình, bản in hay Supabase cloud.
