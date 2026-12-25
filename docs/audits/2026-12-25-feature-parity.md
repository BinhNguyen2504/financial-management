# Giữ đủ tính năng khi đổi giao diện — 25/12/2026

Yêu cầu của chủ dự án: mỗi chức năng của bản cũ phải được **giữ nguyên hoặc có cách dùng tốt hơn**; không có cách tốt hơn thì giữ đủ. Dùng kèm [bản đánh giá và kế hoạch](2026-12-25-ux-audit.md) và [ảnh so sánh cũ và mới](../design/ux-2026-12-25/other-pages.html). Giao diện mới **chưa có trong app**.

## Điều kiện để một trang mới được thay trang cũ

1. **Không mất gì.** Mọi chữ, số, nút và liên kết hiện trên trang cũ vẫn hiện trên trang mới. Máy kiểm việc này trong bộ kiểm thử, không dựa vào mắt.
2. **Không thêm chạm.** Áp dụng cho mọi thao tác, không chỉ việc hằng ngày. Không dời nút hay số vào menu hoặc phần phải mở ra.
3. **Kiểm thử cũ vẫn qua.** Không xóa ca nào để cho qua.
4. **Hoàn lại được từng trang.** Mỗi trang là một commit riêng.
5. **Chủ dự án xem trên iPhone** rồi mới làm trang kế tiếp.

Muốn làm khác điều 1 hoặc 2 ở bất cứ chỗ nào thì phải hỏi chủ dự án trước.

## Kết quả so

Giao diện mới được viết thành CSS và áp lên app thật với dữ liệu mẫu: [trong app](../design/ux-2026-12-25/giao-dien-moi.css) và [trang giới thiệu](../design/ux-2026-12-25/giao-dien-moi-trang-gioi-thieu.css). Máy đọc mọi chữ và nút trước và sau khi áp. Số bên dưới là số mục còn lại trên số mục ban đầu.

| Trang | Chữ và số, điện thoại | Nút, điện thoại | Chữ và số, máy tính | Nút, máy tính |
| --- | --- | --- | --- | --- |
| Tổng quan | 88/88 | 23/23 | 100/100 | 29/29 |
| Chi tiêu | 55/55 | 27/27 | 167/167 | 109/109 |
| Thu nhập | 46/46 | 27/27 | 58/58 | 32/32 |
| Tiết kiệm | 97/97 | 29/29 | 114/114 | 37/37 |
| Đầu tư | 77/77 | 27/27 | 98/98 | 36/36 |
| Quỹ an toàn | 115/115 | 46/46 | 128/128 | 52/52 |
| Mục tiêu | 63/63 | 23/23 | 75/75 | 28/28 |
| Báo cáo | 155/155 | 37/37 | 163/163 | 42/42 |
| Cài đặt | 86/86 | 40/40 | 93/93 | 46/46 |

Ở 320 px, máy tính bảng 820 px và điện thoại nền tối cũng không mất mục nào; tổng cộng 45 màn hình. Không trang nào phải cuộn ngang. Trang giới thiệu giữ đủ 36 nút và liên kết trên điện thoại, 39 trên máy tính.

## Những chỗ khác bản cũ

| Chỗ | Khác gì | Vì sao tốt hơn |
| --- | --- | --- |
| Tổng quan trên điện thoại | Thứ, ngày, âm lịch và giờ từ cuối trang lên đầu trang | Thấy ngay khi mở app; trước đây phải cuộn hết trang |
| Thu nhập, Tiết kiệm, Đầu tư, Cài đặt trên điện thoại | Xếp gọn hơn, cùng nội dung | Trang ngắn hơn 10 đến 20% |
| Trang giới thiệu | Ba thẻ trang trí nghiêng thành bộ hũ bấm thử; tiêu đề mới, khẩu hiệu cũ lên dòng trên; chữ in hoa thành chữ thường | Khách hiểu cách dùng hũ trước khi đăng ký. Số thu nhập và tiết kiệm mẫu vẫn có trong phần xem thử |
| Mọi trang | Bớt viền; nút phụ dịu hơn; thanh tiến độ dày hơn | Số chính và nút chính nổi bật hơn |

## Chức năng phải còn

Lấy từ các lệnh máy chủ nhận và các phần đang có trên màn hình. Dùng để rà lại khi viết mã cho từng trang.

| Nơi | Chức năng |
| --- | --- |
| Tổng quan | Thứ, ngày, âm lịch, giờ; lời nhắn mỗi ngày; 11 loại thẻ, bật tắt, xếp thứ tự, khôi phục; hũ theo dõi; các số Còn tiêu được, Còn được tiêu mỗi ngày, Tiền đã có trong hũ, Đã chi, Mức tháng; Cần chú ý; Vì sao ra số này; các bước bắt đầu; liên kết tới từng sổ |
| Chi tiêu | Vừa chi và hoàn tác; bỏ tiền vào một hũ hoặc tất cả và hoàn tác; hai loại hũ; thêm, sửa, ngừng, xóa hũ; sửa mức và số còn lại theo tháng; biểu tượng; hũ cố định; khoản dùng tiền tích lũy; phân loại; lọc, sắp xếp, chọn cột; ba tab; chốt năm |
| Thu nhập | Nguồn thu đều đặn: thêm, sửa, ngừng, xóa; nhập, sửa, xóa số thu tháng; khoản thu khác; tháng còn thiếu; báo cáo, biểu đồ, xuất bảng |
| Tiết kiệm | 13 loại giao dịch; sửa, hủy kèm lý do; thêm, sửa, lưu trữ khoản; cập nhật giá vàng; chốt và mở lại tháng; sổ đến hạn; bốn tab; hai biểu đồ; cảnh báo khi rút làm giảm Quỹ |
| Đầu tư | 8 loại giao dịch; sửa, hủy kèm lý do; thêm, sửa, lưu trữ khoản; xem tại ngày khác; bốn tab; bảy con số của từng khoản |
| Quỹ an toàn | Thêm tiền, rút, chuyển giữa các quỹ, số dư mở đầu; sửa, hủy kèm lý do; nơi giữ tiền; mục tiêu theo số tháng; mức sinh hoạt; tiền lấy từ Tiết kiệm; tìm, lọc, phân trang; hình theo chủ đề |
| Mục tiêu | Tạo, sửa; sổ góp riêng hoặc liên kết; góp, rút, chuyển; tạm dừng, hoàn thành, lưu trữ; xếp ưu tiên; tìm, lọc, tải lại |
| Báo cáo | Tháng, quý, năm; sáu tab; sức khỏe tài chính và cách tính; tài sản và so với kỳ trước; biểu đồ; bảng chi tiết; cập nhật; xuất bảng |
| Cài đặt và tài khoản | Ngôn ngữ; năm chủ đề; sáng, tối, theo hệ thống; sao lưu; khôi phục có xem trước; trạng thái từng mục; cài lên màn hình chính; làm trống dữ liệu; hồ sơ; đăng xuất; Dữ liệu của bạn |
| Trang giới thiệu | Xem thử tám mục, mở từng sổ, che số tiền; năm thẻ chức năng; câu chuyện và ba bước; tám câu hỏi; tiếng Anh; đăng nhập |
| Mọi trang | Ẩn số tiền; Hướng dẫn, mở được cả khi đang nhập; bản nháp và hỏi trước khi bỏ; chống ghi hai lần; báo mất mạng và Kiểm tra lại; nhớ tab, bộ lọc, kỳ đang xem |

## Giới hạn

- Mới so trang ở trạng thái mở ra. Hộp thoại và form không đổi trong giao diện mới này; khi đổi tới thì phải so lại.
- So sánh cho biết còn đủ, không cho biết người dùng thấy dễ hơn. Điều đó cần người dùng thật.
- Chưa thử iPhone thật, Safari hay trình đọc màn hình.
