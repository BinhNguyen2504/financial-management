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

Lần đầu, giao diện mới chỉ đổi CSS cho chín trang. Không mất gì, nhưng chủ dự án nhận xét **gần như không khác bản cũ**, nên bản đó đã bỏ. Bản hiện nay sắp lại chính các phần đang có của Tổng quan và Chi tiêu trên điện thoại ([CSS](../design/ux-2026-12-25/mau-dien-thoai.css), [cách sắp](../design/ux-2026-12-25/mau-dien-thoai.js)); đây là bản thử, không phải mã để đưa vào app.

| Trang | Chữ và số còn đủ | Nút và liên kết còn đủ |
| --- | --- | --- |
| Tổng quan, 390 px và nền tối | 88/88 | 23/23 |
| Tổng quan, 320 px | 87/87 | 23/23 |
| Chi tiêu, 390 px và nền tối | 103/103 | 61/61 |
| Chi tiêu, 320 px | 102/102 | 61/61 |

Chi tiêu được so khi danh sách "Các hũ khác" đang mở ở cả hai bản. Trang giới thiệu chỉ đổi [CSS và phần đầu](../design/ux-2026-12-25/giao-dien-moi-trang-gioi-thieu.css), giữ đủ 36 nút và liên kết trên điện thoại, 39 trên máy tính.

## Những chỗ khác bản cũ

| Chỗ | Khác gì | Vì sao tốt hơn |
| --- | --- | --- |
| Tổng quan | Phần đầu xanh tràn màn hình; ngày, âm lịch, giờ từ cuối lên đầu trang | Thấy ngay khi mở app |
| Tổng quan | Thêm thanh so phần đã chi với phần tháng đã qua | Biết tiêu nhanh hay chậm mà không phải tính |
| Tổng quan | Thu nhập, Tiết kiệm, Đầu tư, Quỹ có biểu tượng, số tiền bên phải | Dễ dò; trang ngắn hơn 8% |
| Chi tiêu | Hũ có mực nước; nút Vừa chi ngang hàng với hũ | Thấy hũ nào sắp cạn |
| Chi tiêu | "Các hũ khác" mở sẵn | Bớt một chạm, nhưng trang dài hơn; **chờ chủ dự án chọn** |
| Trang giới thiệu | Ba thẻ trang trí thành bộ hũ bấm thử; tiêu đề mới | Hiểu cách dùng hũ trước khi đăng ký |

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

- Mới dựng hai trang trên điện thoại. Máy tính, hộp thoại, form, bốn chủ đề còn lại và các trang khác chưa dựng.
- Phần đầu xanh dựa vào thẻ Chi tiêu đứng đầu. Khi người dùng xếp thẻ khác lên trước hoặc tắt thẻ này thì phải có cách hiện khác.
- So sánh cho biết còn đủ, không cho biết người dùng thấy dễ hơn. Điều đó cần người dùng thật.
- Chưa thử iPhone thật, Safari hay trình đọc màn hình.
