# Tính năng đang có và vị trí trong giao diện mới — 25/12/2026

Lập từ mã nguồn ở commit `efc0443`, để việc làm đẹp không làm mất tính năng. Dùng kèm [bản đánh giá và kế hoạch](2026-12-25-ux-audit.md) và [bản dựng thử](../design/ux-2026-12-25/other-pages.html). Đây là thiết kế, **chưa có trong app**.

## Điều kiện để một trang mới được thay trang cũ

1. Mọi dòng của trang đó trong bảng dưới đều dùng được. Bỏ hẳn một dòng phải hỏi chủ dự án trước.
2. Kiểm thử trình duyệt của trang vẫn qua. Được sửa cách tìm nút trong ca kiểm thử, không được xóa ca để cho qua.
3. Việc hằng ngày không tốn thêm chạm so với bản cũ: ghi khoản chi, bỏ tiền vào hũ, nhập thu nhập, thêm tiền vào quỹ, ghi giao dịch. Đếm trên bản cũ và bản mới, ghi vào tài liệu của đợt.
4. Mỗi trang là một commit riêng, để hoàn lại được một trang mà không ảnh hưởng trang khác.
5. Chủ dự án xem trang mới trên iPhone trước khi làm trang kế tiếp.

## Tổng quan

| Đang có | Ở bản mới |
| --- | --- |
| Tùy chỉnh: chọn, xếp thứ tự và khôi phục thẻ | Nút Tùy chỉnh ở nút ⋯ và cuối trang, như hiện nay |
| 11 thẻ, gồm Hũ theo dõi, Phân bổ chi tiêu, Sổ sắp đáo hạn | Nằm dưới phần "bạn có ổn không", đúng thứ tự bạn đã chọn |
| Cần chú ý | Lên ngay dưới số chính, hiện tối đa hai việc; còn nữa thì có "Xem tất cả" |
| Lời nhắn mỗi ngày, thứ, ngày dương, âm lịch và giờ | Giữ nguyên, cuối phần đầu trang |
| Các bước bắt đầu cho người mới | Giữ, đợt 4 làm ngắn hơn |

## Chi tiêu

| Đang có | Ở bản mới |
| --- | --- |
| Nút Vừa chi hoặc Bỏ tiền ngay trên dòng hũ | Vẫn ở trên dòng, vẫn một chạm |
| Bỏ tiền vào tất cả, hoàn tác bỏ tiền | Một dòng phía trên danh sách khi còn hũ chưa bỏ tiền |
| Tab Theo tháng, Khoản chi, Báo cáo năm | Giữ ba tab |
| Tìm, lọc theo loại, nơi để tiền, nhóm, đã bỏ tiền chưa; sắp xếp | Nút Tìm và lọc trên danh sách; máy tính giữ bảng, sắp xếp và chọn cột |
| Chốt năm và tổng kết năm; Phân loại; Thêm hũ | Nút ⋯ và Thêm hũ ở đầu danh sách |
| Sửa kế hoạch tháng, cập nhật số còn lại, hũ cố định, đổi biểu tượng, ngừng, xóa, lịch sử | Chạm vào hũ, như hiện nay |

## Thu nhập

| Đang có | Ở bản mới |
| --- | --- |
| Nhập số tiền cho từng nguồn | Bấm Đã nhận, xem lại số rồi mới ghi; sửa được số trước khi ghi |
| Số Cố định và Phát sinh | Viết thành một câu dưới số chính |
| Nguồn thu còn thiếu ở tháng cũ | Phần Còn chờ, có ghi rõ tháng |
| Sửa, xóa số thu | Chạm vào dòng |
| Nguồn thu đều đặn: thêm, sửa, ngừng | Giữ tab Nguồn thu đều đặn |
| Báo cáo, hai kiểu biểu đồ, lọc, xuất bảng | Giữ tab Báo cáo |

## Tiết kiệm

| Đang có | Ở bản mới |
| --- | --- |
| Ghi giao dịch, 13 loại | Nút chính của trang; form mở bằng loại hay dùng, còn lại trong "Loại khác" |
| Bốn số: tài sản, biến động, góp thêm, lãi/lỗ tháng | Một số lớn và một câu nêu đủ ba số còn lại |
| Tab Giao dịch, Báo cáo, Khoản tiết kiệm | Giữ đủ các tab |
| Chốt và mở lại tháng, Cập nhật giá vàng, Tải lại | Nút ⋯; giá vàng còn hiện nhắc khi giá đã cũ |
| Giá vốn, đợt vàng, lịch sử giá, sổ đã tất toán | Chạm vào khoản, như hiện nay |
| Cảnh báo khi rút làm giảm Quỹ an toàn | Giữ nguyên |

## Đầu tư

| Đang có | Ở bản mới |
| --- | --- |
| Ghi giao dịch: mua, bán, định giá, nạp, rút, chuyển ví, mở đầu | Nút chính của trang; ba loại hay dùng hiện sẵn, còn lại trong "Loại khác" |
| Vốn, giá trị, tiền chờ, lãi/lỗ, tỷ lệ, ngày định giá của từng khoản | Dòng hiện vốn, giá trị và tỷ lệ; chạm vào để xem đủ. Máy tính giữ bảng |
| Tab Giao dịch, Báo cáo, Quản lý | Giữ đủ các tab |
| Xem tài sản tại ngày khác | Nút ⋯, như hiện nay |
| Lưu trữ, khôi phục, tài sản mở đầu | Tab Quản lý |

## Quỹ an toàn

| Đang có | Ở bản mới |
| --- | --- |
| Thêm tiền cho từng quỹ | Nút trên từng dòng, vẫn một chạm |
| Tổng dự phòng, tổng mục tiêu, còn thiếu | Một dòng dưới sáu hũ |
| Hình cây, nước, lửa, đất, vàng theo chủ đề và lúc ăn mừng | Giữ trong trang của từng quỹ |
| Mức sinh hoạt gồm những hũ nào; nhắc khi mức này thay đổi | Chạm "mỗi tháng cần"; lời nhắc hiện ở đầu trang khi có thay đổi |
| Nơi giữ tiền, Điều chỉnh mục tiêu | Nút ⋯, như hiện nay |
| Tìm và lọc giao dịch, sửa, hủy, lịch sử | Bấm Xem tất cả |
| Hướng dẫn xây từng quỹ, tiền lấy từ Tiết kiệm | Trong trang của từng quỹ |

## Mục tiêu

| Đang có | Ở bản mới |
| --- | --- |
| Thứ tự ưu tiên bạn tự xếp | Vẫn quyết định thứ tự; mục tiêu bị trễ có nhãn, không tự nhảy lên |
| Sắp xếp ưu tiên | Liên kết Đổi thứ tự trên danh sách |
| Tìm và lọc trạng thái: tạm dừng, đã đạt, lưu trữ | Hiện khi có từ 8 mục tiêu; dưới mức đó có dòng "Đã đạt, tạm dừng" |
| Còn thiếu, hạn, cần góp mỗi tháng, thiếu so với mức dự định | Trên mục tiêu ưu tiên nhất; mục khác chạm để xem |
| Sổ góp riêng, nguồn liên kết, lịch sử, tạm dừng, hoàn thành | Trong từng mục tiêu, như hiện nay |

## Báo cáo

| Đang có | Ở bản mới |
| --- | --- |
| Xem theo tháng, quý, năm | Giữ ba lựa chọn |
| Sáu tab: Tổng hợp, Thu–chi, Tiết kiệm, Đầu tư, Quỹ an toàn, Mục tiêu | Giữ đủ các tab |
| Sức khỏe tài chính, tài sản đã ghi nhận, so với kỳ trước | Ngay dưới biểu đồ, mỗi phần một dòng mở ra |
| Bảng chi tiết, nguồn số liệu, cách tính | Giữ, mở ra khi cần |
| Xuất bảng dữ liệu, Cập nhật báo cáo | Nút ⋯ |

## Cài đặt

| Đang có | Ở bản mới |
| --- | --- |
| Ngôn ngữ, sáng/tối, năm chủ đề | Đầu trang, đổi chủ đề một chạm |
| Sao lưu; khôi phục ba bước có kiểm tra và xem trước | Mỗi việc một dòng, các bước giữ nguyên |
| Cài lên màn hình chính, Dữ liệu của bạn, Làm trống dữ liệu | Mỗi việc một dòng |
| Phần Sắp có | Giữ, tới khi bạn quyết định có gỡ hay không |

## Trang giới thiệu

| Đang có | Ở bản mới |
| --- | --- |
| Xem thử giao diện từng mục mà không cần tài khoản | Giữ, đặt dưới phần hũ dùng thử |
| Tám câu hỏi thường gặp | Giữ đủ tám, thêm hai câu cho người mới |
| Nói rõ phần nào đã có, phần nào đang làm | Trong câu hỏi đầu tiên và phần xem thử |
| Tiếng Anh, bật hoặc tắt số tiền minh họa | Giữ |

## Mọi trang

| Đang có | Ở bản mới |
| --- | --- |
| Ẩn số tiền | Nút mắt ở đầu mọi trang |
| Thông tin cá nhân, Đăng xuất | Trong Menu và Cài đặt |
| Hướng dẫn, mở được cả khi đang nhập | Nút ⋯ và trong form; trang trống vẫn hiện sẵn |
| Bản nháp, hỏi trước khi bỏ, hoàn tác, chống ghi hai lần, kiểm tra lại khi mất mạng | Giữ nguyên, không sửa phần này |
| Nhớ tab, bộ lọc và kỳ đang xem | Giữ nguyên |
