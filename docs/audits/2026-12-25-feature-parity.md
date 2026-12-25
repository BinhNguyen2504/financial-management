# Giữ đủ tính năng khi đổi giao diện — 25/12/2026

Yêu cầu của chủ dự án: mỗi chức năng của bản cũ phải được **giữ nguyên hoặc có cách dùng tốt hơn**; không có cách tốt hơn thì giữ đủ. Dùng kèm [bản đánh giá và kế hoạch](2026-12-25-ux-audit.md) và [ảnh so sánh cũ và mới](../design/ux-2026-12-25/other-pages.html). Giao diện mới **chưa có trong app**.

## Điều kiện để một trang mới được thay trang cũ

1. **Không mất chức năng hay thông tin quan trọng.** Mọi nút, liên kết và ô chọn của trang cũ vẫn dùng được; máy kiểm việc này. Chữ thừa và chỗ lặp được bỏ, nhưng phải ghi lý do trong bảng chấm.
2. **Việc hằng ngày không thêm chạm.** Việc ít dùng được dời hay gộp nếu trang dễ dùng hơn, và phải ghi rõ nay nằm ở đâu.
3. **Kiểm thử cũ vẫn qua.** Không xóa ca nào để cho qua.
4. **Hoàn lại được từng trang.** Mỗi trang là một commit riêng.
5. **Chủ dự án xem trên iPhone** rồi mới làm trang kế tiếp.

Muốn bỏ hẳn một chức năng thì phải hỏi chủ dự án trước.

## Kết quả so

Chủ dự án làm rõ quy tắc ngày 25/12/2026: **không cần giữ từng chữ hay cách dùng y hệt**. Mỗi mục được cân theo mức cần thiết; thông tin quan trọng phải còn, chức năng không được mất, cách dùng được đổi nếu tốt hơn.

Bản thử của Tổng quan và Chi tiêu trên điện thoại ([CSS](../design/ux-2026-12-25/mau-dien-thoai.css), [cách sắp](../design/ux-2026-12-25/mau-dien-thoai.js)) theo quy tắc này. Đây không phải mã để đưa vào app. Máy đánh dấu từng nút, liên kết và ô chọn của bản cũ rồi tìm lại trong bản thử, ở 390 px, 320 px và nền tối:

| Trang     | Còn thấy ngay | Cần thêm một chạm                                 | Mất |
| --------- | ------------- | ------------------------------------------------- | --- |
| Tổng quan | 23/23         | 0                                                 | 0   |
| Chi tiêu  | 59/61         | 2: ô sắp xếp, nút Tăng dần (trong "Lọc, sắp xếp") | 0   |

Đã bấm thử 15 thao tác chính, đều mở đúng. Trang giới thiệu chỉ đổi [CSS và phần đầu](../design/ux-2026-12-25/giao-dien-moi-trang-gioi-thieu.css), giữ đủ 36 nút và liên kết trên điện thoại, 39 trên máy tính.

## Những chỗ khác bản cũ

Bảng chấm đủ từng mục nằm trong [trang so sánh](../design/ux-2026-12-25/other-pages.html#cham).

| Chỗ              | Khác gì                                                                                                | Vì sao                                |
| ---------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------- |
| Tổng quan        | Ngày, âm lịch, giờ lên đầu trang                                                                       | Chủ dự án yêu cầu giữ                 |
| Tổng quan        | Đã chi và tiền đã có trong hũ thành một thanh, so với phần tháng đã qua                                | Biết tiêu nhanh hay chậm              |
| Tổng quan        | Mức tháng và tiền lấy từ hũ tích lũy vào "Vì sao ra số này?"                                           | Ít xem; Mức tháng vẫn hiện ở Chi tiêu |
| Tổng quan        | "Chọn hũ cố định" thành một việc trong Cần chú ý; chọn xong thì liên kết nằm trong "Vì sao ra số này?" | Việc làm một lần                      |
| Tổng quan        | Thu nhập, Tiết kiệm, Đầu tư, Quỹ gom một thẻ; vẫn ẩn, hiện và xếp được từng sổ                         | Trang ngắn hơn một phần ba            |
| Chi tiêu         | "Cần bỏ thêm vào hũ" gộp vào nút "Bỏ vào cả 3 hũ"                                                      | Cùng một số                           |
| Chi tiêu         | Lọc và sắp xếp chung một nút; danh sách hũ mở sẵn                                                      | Thấy hũ sớm hơn                       |
| Chi tiêu         | Bỏ lời nhắn mỗi ngày và ghi chú lặp                                                                    | Lời nhắn còn ở Tổng quan              |
| Trang giới thiệu | Ba thẻ trang trí thành bộ hũ bấm thử; tiêu đề mới                                                      | Hiểu cách dùng hũ trước khi đăng ký   |

Khi viết mã phải giữ: số "Cần bỏ thêm" khi chỉ còn một hũ chưa có tiền (nút của hũ đó ghi số), "Dự kiến bỏ vào" ở tháng tương lai, và cảnh báo hũ vượt mức khi người dùng tắt thẻ Cần chú ý.

### Thu nhập, Tiết kiệm, Đầu tư — đã viết mã 25/12/2026

Máy mở bản cũ và bản mới cùng dữ liệu mẫu, vào từng tab, mở "Thao tác khác" và "Bộ lọc", rồi so tên mọi nút, liên kết và ô chọn ở 390px và 1440px.

| Trang     | Mất | Khác                                                                    |
| --------- | --- | ----------------------------------------------------------------------- |
| Thu nhập  | 0   | Không                                                                   |
| Tiết kiệm | 0   | Thêm nút mở từng sổ sắp đến hạn và nút Nhập giá                         |
| Đầu tư    | 0   | Bỏ dòng mở "Xem vốn và giá trị phần đang giữ" vì hai số đó nay hiện sẵn |

Lượt so đầu tìm ra hai chỗ mất, đã sửa trước khi đưa lên: "Thêm khoản thu khác" ở hai tab phụ của Thu nhập, và "Xem tài sản tại ngày khác" trên điện thoại.

### Quỹ an toàn, Mục tiêu, Báo cáo, Cài đặt — đã viết mã 25/12/2026

Máy mở bản cũ và bản mới cùng dữ liệu mẫu, tài khoản đầy và tài khoản mới, ở 390px và 1440px, đủ sáu tab Báo cáo, rồi so nút, liên kết, ô chọn và chữ. Không chức năng nào mất. Những chỗ khác:

| Trang       | Khác gì                                                                          | Vì sao                                       |
| ----------- | -------------------------------------------------------------------------------- | -------------------------------------------- |
| Quỹ an toàn | Phần trăm ghi "50%" thay cho "50,00%"; bỏ các câu khích lệ lặp lại               | Dễ đọc; số tiền và lời nhắc cần làm vẫn hiện |
| Mục tiêu    | Trên điện thoại, tìm, trạng thái và tải lại nằm trong nút "Tìm, lọc"             | Danh sách lên cao; thêm một chạm khi cần lọc |
| Báo cáo     | Tháng, Quý, Năm là ba nút; Cập nhật và Xuất bảng là hai nút riêng                | Bớt một chạm                                 |
| Báo cáo     | Số liệu dùng để tính chỉ số sức khỏe nằm trong "Cách tính"                       | Thẻ chỉ còn kết quả và lời khuyên            |
| Báo cáo     | "Diễn biến trong kỳ" đổi tên thành "Biểu đồ trong kỳ"                            | Có thêm sáu tháng ở đầu trang                |
| Cài đặt     | Mô tả chỉ hiện cho chủ đề đang chọn; các câu trùng về ngôn ngữ và sao lưu gộp lại | Trang ngắn hơn                               |

### Trang giới thiệu — đã viết mã 25/12/2026

So mã bản cũ và bản mới: đủ liên kết, đủ tám câu hỏi, đủ tám mục xem thử, che số tiền, đổi ngôn ngữ và đăng nhập. Những chỗ khác, ngoài các mục đã ghi ở trên:

| Phần          | Khác gì                                                                   | Vì sao                            |
| ------------- | ------------------------------------------------------------------------- | --------------------------------- |
| Đầu trang     | Khẩu hiệu cũ thành dòng dưới tiêu đề                                      | Tiêu đề nói thẳng app giúp gì     |
| Năm chức năng | Thành bảy, thêm Mục tiêu và Báo cáo                                       | Hai phần này đã có trong app      |
| Bản xem thử   | Năm thẻ Tổng quan gộp lại, mỗi sổ vẫn có nút Mở; thanh quỹ thành sáu hũ   | Giống app hiện nay                |

## Chức năng phải còn

Lấy từ các lệnh máy chủ nhận và các phần đang có trên màn hình. Dùng để rà lại khi viết mã cho từng trang.

| Nơi                  | Chức năng                                                                                                                                                                                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tổng quan            | Thứ, ngày, âm lịch, giờ; lời nhắn mỗi ngày; 11 loại thẻ, bật tắt, xếp thứ tự, khôi phục; hũ theo dõi; các số Còn tiêu được, Còn được tiêu mỗi ngày, Tiền đã có trong hũ, Đã chi, Mức tháng; Cần chú ý; Vì sao ra số này; các bước bắt đầu; liên kết tới từng sổ |
| Chi tiêu             | Vừa chi và hoàn tác; bỏ tiền vào một hũ hoặc tất cả và hoàn tác; hai loại hũ; thêm, sửa, ngừng, xóa hũ; sửa mức và số còn lại theo tháng; biểu tượng; hũ cố định; khoản dùng tiền tích lũy; phân loại; lọc, sắp xếp, chọn cột; ba tab; chốt năm                 |
| Thu nhập             | Nguồn thu đều đặn: thêm, sửa, ngừng, xóa; nhập, sửa, xóa số thu tháng; khoản thu khác; tháng còn thiếu; báo cáo, biểu đồ, xuất bảng                                                                                                                             |
| Tiết kiệm            | 13 loại giao dịch; sửa, hủy kèm lý do; thêm, sửa, lưu trữ khoản; cập nhật giá vàng; chốt và mở lại tháng; sổ đến hạn; bốn tab; hai biểu đồ; cảnh báo khi rút làm giảm Quỹ                                                                                       |
| Đầu tư               | 8 loại giao dịch; sửa, hủy kèm lý do; thêm, sửa, lưu trữ khoản; xem tại ngày khác; bốn tab; bảy con số của từng khoản                                                                                                                                           |
| Quỹ an toàn          | Thêm tiền, rút, chuyển giữa các quỹ, số dư mở đầu; sửa, hủy kèm lý do; nơi giữ tiền; mục tiêu theo số tháng; mức sinh hoạt; tiền lấy từ Tiết kiệm; tìm, lọc, phân trang; hình theo chủ đề                                                                       |
| Mục tiêu             | Tạo, sửa; sổ góp riêng hoặc liên kết; góp, rút, chuyển; tạm dừng, hoàn thành, lưu trữ; xếp ưu tiên; tìm, lọc, tải lại                                                                                                                                           |
| Báo cáo              | Tháng, quý, năm; sáu tab; sức khỏe tài chính và cách tính; tài sản và so với kỳ trước; biểu đồ; bảng chi tiết; cập nhật; xuất bảng                                                                                                                              |
| Cài đặt và tài khoản | Ngôn ngữ; năm chủ đề; sáng, tối, theo hệ thống; sao lưu; khôi phục có xem trước; trạng thái từng mục; cài lên màn hình chính; làm trống dữ liệu; hồ sơ; đăng xuất; Dữ liệu của bạn                                                                              |
| Trang giới thiệu     | Xem thử tám mục, mở từng sổ, che số tiền; năm thẻ chức năng; câu chuyện và ba bước; tám câu hỏi; tiếng Anh; đăng nhập                                                                                                                                           |
| Mọi trang            | Ẩn số tiền; Hướng dẫn, mở được cả khi đang nhập; bản nháp và hỏi trước khi bỏ; chống ghi hai lần; báo mất mạng và Kiểm tra lại; nhớ tab, bộ lọc, kỳ đang xem                                                                                                    |

## Giới hạn

- Mới dựng hai trang trên điện thoại. Máy tính, hộp thoại, form, bốn chủ đề còn lại và các trang khác chưa dựng.
- Từ chiều 25/12/2026: Tổng quan đã có trong app, đủ điện thoại, máy tính và năm chủ đề; thẻ khác đứng đầu hoặc tắt thẻ Chi tiêu thì phần đầu còn ngày giờ và tiêu đề.
- Chi tiêu và khung hộp thoại đã có trong app cùng ngày, đủ điện thoại và máy tính. [Chi tiết](../features/expenses.md#giao-diện-mới--25122026)
- Phần đầu xanh dựa vào thẻ Chi tiêu đứng đầu. Khi người dùng xếp thẻ khác lên trước hoặc tắt thẻ này thì phải có cách hiện khác.
- So sánh cho biết còn đủ, không cho biết người dùng thấy dễ hơn. Điều đó cần người dùng thật.
- Chưa thử iPhone thật, Safari hay trình đọc màn hình.
