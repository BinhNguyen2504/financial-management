# Đợt 9, phần B: khối số chính và hình hũ — 23/12/2026

Phần B chỉ đổi cách hiển thị: con số quan trọng nhất nổi hẳn lên, và mỗi hũ cho thấy ngay còn nhiều hay ít. Không đổi cách tính tiền, dữ liệu, CSV hay số chạm; **không có migration**.

Ngày 23/12/2026 áp dụng cho **Tổng quan** và **Chi tiêu**. Người dùng đã xem trên điện thoại thật và đồng ý, nên ngày 25/12/2026 làm tiếp [bốn trang còn lại](#bốn-trang-còn-lại--25122026).

## Khối số chính

- **Tổng quan:** khi thẻ Chi tiêu đứng đầu, "Còn trong các hũ chi tháng này" và "Còn được tiêu mỗi ngày" nằm trong một khối nền đậm. Câu giải thích và nút Chọn hũ cố định nằm ngay dưới khối. Các thẻ khác bỏ viền và bóng.
- **Chi tiêu:** "Còn trong mọi hũ" là khối nền đậm. Bốn số còn lại bỏ thẻ, chỉ còn đường kẻ mảnh.
- Nền sáng dùng màu chính của từng chủ đề; nền tối dùng sắc trầm hơn để không chói. Mỗi trang chỉ có một khối như vậy.

## Bốn trang còn lại — 25/12/2026

| Trang       | Số chính                           | Các số đi kèm                                            |
| ----------- | ---------------------------------- | -------------------------------------------------------- |
| Tiết kiệm   | Tài sản tiết kiệm                  | Biến động tháng, đã góp thêm, lãi/lỗ tháng               |
| Đầu tư      | Tài sản trong Đầu tư               | Lãi/lỗ phần đang giữ, tiền chờ                           |
| Quỹ an toàn | Tổng dự phòng                      | Tổng mục tiêu, các quỹ còn thiếu, số tháng đủ trang trải |
| Mục tiêu    | Số đã có của mục tiêu ưu tiên nhất | Còn thiếu, cần góp / tháng và hạn                        |

- Ba trang đầu giữ nguyên các số cũ, chỉ đổi cách trình bày.
- **Mục tiêu không có số tổng**, vì một khoản tiền có thể tính cho nhiều mục tiêu. Khối này lấy mục tiêu đang theo đuổi đứng đầu trong thứ tự ưu tiên của người dùng mà chưa đủ tiền. Chỉ có một mục tiêu, hoặc mọi mục tiêu đang theo đuổi đã đủ, thì không hiện khối.
- Điện thoại: các số đi kèm là từng hàng, nhãn bên trái và số bên phải, thay cho lưới thẻ.
- Kiểu dùng chung nằm ở `components/main-figures.css`. Tab Báo cáo của Tiết kiệm và Đầu tư giữ dạng thẻ.

## Đầu trang gọn trên điện thoại — 25/12/2026

Trên điện thoại, giữa tiêu đề và số chính chỉ còn **một hàng nút**: việc hay làm nhất và **Thao tác khác**. Máy tính giữ nguyên các nút.

| Trang       | Trong "Thao tác khác"                                | Số chính bắt đầu ở (rộng 390px) |
| ----------- | ---------------------------------------------------- | ------------------------------- |
| Đầu tư      | Thêm khoản đầu tư, Xem tài sản tại ngày khác, Tải lại | 371px → 261px                   |
| Quỹ an toàn | Nơi giữ tiền, Điều chỉnh mục tiêu                    | 258px → 202px                   |
| Tiết kiệm   | Đã gom từ trước, không đổi                           | 347px                           |

- Tiết kiệm còn thấp hơn hai trang kia vì có bộ chọn tháng. Bộ này giữ nguyên: các số bên dưới tính theo tháng đang chọn.
- Đầu tư chưa có khoản nào thì nút chính là **Thêm khoản đầu tư**, như Tiết kiệm.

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

### Bổ sung 25/12/2026: bốn trang còn lại và nút Ghi

Trên cloud (Node 22.24, Linux, Chromium máy tính và mô phỏng iPhone 13, PostgreSQL tạm, Auth double):

- lint, architecture (**384 source files / 0 violations**), typecheck, **601/601 unit** và build qua.
- `layout-guard` nay kiểm tương phản khối số chính ở sáu trang (năm chủ đề, sáng và tối), chữ và số bị cắt ở 1440, 390 và 360px, có mục tiêu với số tiền hàng chục tỷ. Ca mới: Mục tiêu bỏ qua mục đã đủ tiền; Ghi mở trên Tổng quan và Tiết kiệm, gõ từng phím, lưu, hoàn tác, Back, mất mạng rồi thử lại, chuyển trang khi đang tải.
- `round9-daily`, `layout-guard`: **35 qua**. `savings`, `funds`: **50 qua**. `goals`, `investments`, `round6-clarity`, `workspace-comfort`, `workspace-spacing`: **58 qua**.
- `overview`, `daily-use`: qua hết. `foreground-refresh`, `ui-quality`, `keep-draft`, `dialogs`: qua hết. `expense-funded`, `first-steps`, `mobile-button-wrap` lặp ba lần sau khi sửa bước đăng nhập của kiểm thử: qua hết.
- Đã xem ảnh bốn trang ở điện thoại và máy tính nền sáng, 1000px nền tối.
- Lỗi tìm thấy và đã sửa trong lúc làm: bản đầu đặt form trong thanh dưới; thanh này ẩn khi đang gõ nên ô số tiền mất chữ vừa nhập. Form nay nằm ngoài thanh.
- Bước đăng nhập của kiểm thử nay chờ rời trang đăng nhập. Trước đó vài ca đôi khi gọi dữ liệu khi chưa có phiên, kể cả trên bản chưa sửa.

Giới hạn: bốn trang và nút Ghi mới chưa kiểm trên iPhone thật, Safari, Firefox hay trình đọc màn hình; chưa chạy `test:visual` vì trên cloud không có bộ ảnh cũ để so.

### Bổ sung 25/12/2026: đầu trang gọn trên điện thoại

Cùng môi trường cloud ở trên: lint, architecture (**384 source files / 0 violations**), format, typecheck, **601/601 unit** và build qua. Đã chạy 18 spec trình duyệt có dùng các nút này, ở cấu hình máy tính và mô phỏng iPhone 13; ca hỏng ở lượt đầu đều qua khi chạy lại sau khi sửa kiểm thử (một ca còn theo cách bố trí cũ, các ca khác gọi dữ liệu trước khi đăng nhập xong). `layout-guard` có ca mới: ở 390 và 360px, ba trang chỉ có một hàng nút và số chính nằm trọn trong màn hình đầu. Chưa kiểm trên iPhone thật hay Safari.

### Bổ sung 25/12/2026: ba mục trong form Ghi

[Mô tả thay đổi](ux-round-9.md#ba-mục-trong-form-ghi--25122026). Trên cloud (Node 22, Linux, Chromium máy tính và mô phỏng iPhone 13, PostgreSQL tạm, Auth double):

- lint, architecture (**387 source files / 0 violations**), format, typecheck, **601/601 unit** và build qua.
- `round9-daily`: **28 qua / 4 bỏ qua**; `daily-use`, `keep-draft`, `expenses`: **42 qua**; `income`, `savings`, `localized-gold`, `fund-savings-link`: **48 qua**; `dialogs`, `foreground-refresh`, `localization`, `first-steps`, `interface-feedback`: **44 qua**; `layout-guard`, `mobile-button-wrap`, `select-controls`: **22 qua**.
- Ca mới, mở Ghi trên trang Tiết kiệm ở điện thoại: hai nguồn chưa ghi thì phải chọn; đổi nguồn khi đã gõ thì hỏi trước; dữ liệu đổi ở nơi khác thì báo xung đột và giữ số đang nhập; mất mạng rồi thử lại; Để dành không có vàng và không có ô loại giao dịch; số trên trang tự cập nhật; Back chỉ đóng form.
- Ô số tiền của cả hai mục nằm trong màn hình 390×664; axe không có lỗi ở nền sáng và tối.

Giới hạn: chưa kiểm trên iPhone thật, Safari, Firefox hay trình đọc màn hình.
