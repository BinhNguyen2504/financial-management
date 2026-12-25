# UX đợt 10: tin được con số và lần lưu — 25/12/2026

Đợt 1 của [kế hoạch sau bản đánh giá](../audits/2026-12-25-ux-audit.md#kế-hoạch). Không đổi dữ liệu, API, sao lưu hay CSV của từng sổ; không có migration.

## Mất mạng khi lưu

Trước đây form bị khóa hoàn toàn khi mất mạng, còn lời giải thích nằm khuất dưới hàng nút. Nay app phân biệt hai trường hợp:

| Trường hợp                               | App làm gì                                                                                                                                                                          |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Máy đang mất mạng                        | Không gửi gì. Ngay trên hàng nút hiện "Chưa có mạng nên chưa lưu được. Nội dung vẫn còn ở đây." Mọi ô và nút Hủy vẫn dùng được. Có mạng lại thì lời báo tự mất, bấm Lưu như thường. |
| Đã gửi nhưng không nhận được câu trả lời | Các ô giữ nguyên như đã gửi. Bấm nút lưu lần nữa sẽ gửi lại đúng lệnh cũ nên không bị ghi hai lần. Nút Hủy đổi thành **Kiểm tra sau** và luôn đóng được form.                       |
| Đã đóng form khi chưa rõ kết quả         | Một dải nhỏ "1 khoản chưa chắc đã lưu · **Kiểm tra lại**" đi theo người dùng qua các trang. Kiểm tra xong, app gọi tên từng khoản đã lưu và chưa lưu.                                |

- Áp dụng cho Vừa chi, hũ, phân loại, bỏ tiền vào hũ, Thu nhập, Tiết kiệm, Đầu tư, Quỹ an toàn và Mục tiêu. Hồ sơ chỉ có phần báo mất mạng. Khôi phục và làm trống dữ liệu giữ cách riêng vì là thao tác thay toàn bộ sổ.
- Nếu trong lúc chờ có thay đổi khác được lưu trước, lệnh cũ không còn khớp phiên bản: app báo khoản đó chưa được lưu và cần ghi lại, không ghi đè.
- Hai khoản cùng gửi từ một phiên bản sổ thì chỉ khoản đầu còn lưu được; app nêu tên và số tiền của từng khoản để không ghi lại nhầm khoản đã lưu.
- Nếu một phần dữ liệu đã được làm trống sau khi gửi, máy chủ không cho biết khoản cũ đã lưu hay chưa. App nói "Không kiểm tra được" và nhắc xem trong sổ, không khuyên ghi lại. Hết phiên đăng nhập cũng xử lý như vậy.
- Dải nhắc chỉ nằm trong bộ nhớ của trang: tải lại hoặc đóng app thì mất, và không hiện cho người đăng nhập khác. Đây **không phải** nhập liệu khi mất mạng; không có gì được xếp hàng để gửi sau.
- Mã dùng chung: `src/lib/save-outcome.ts` (đọc lỗi), `src/components/unconfirmed-save.tsx` (lời báo và dải nhắc), tham số `notice` của `Modal`.

## Mỗi tên một con số

| Tên                    | Nghĩa                                   | Ở đâu                | Tên cũ                                           |
| ---------------------- | --------------------------------------- | -------------------- | ------------------------------------------------ |
| **Còn tiêu được**      | Tiền còn trong các hũ chi tháng này     | Tổng quan, Chi tiêu  | Còn trong các hũ chi tháng này; Còn trong mọi hũ |
| **Đang để dành**       | Tiền còn trong các hũ tích lũy          | Chi tiêu, ô riêng    | Gộp trong Còn trong mọi hũ                       |
| **Thu trừ chi**        | Tiền thu trừ tiền chi theo sổ của cả kỳ | Báo cáo, CSV báo cáo | Chênh lệch theo sổ; Còn lại                      |
| **Còn lại cuối tháng** | Như Còn tiêu được, cho tháng đã qua     | Chi tiêu             | Còn trong mọi hũ                                 |
| **Đã chi**             | Tiền đã chi từ các hũ chi tháng         | Tổng quan, Chi tiêu  | Đã chi tới hôm nay                               |

- Tổng quan và Chi tiêu dùng chung một hàm, `src/domain/expenses/month-figures.ts`, nên không thể lệch nhau. `tests/month-figures.test.ts` kiểm các số cùng tên, phép cộng từng dòng, và phần Báo cáo tính khác.
- Tổng quan nay không tính hũ đã ngừng, giống Chi tiêu. Khi chỉ còn hũ tích lũy, cả hai trang cùng hiện Đang để dành.
- Ở Chi tiêu, Đã chi và Mức tháng chỉ tính hũ chi tháng; tiền dùng từ hũ tích lũy ghi dưới Đang để dành. Ô **Đã bỏ vào** ghi riêng phần của hũ tích lũy ở dòng nhỏ bên dưới, nên khớp với dòng cùng tên trong phần giải thích. **Cần bỏ thêm vào hũ** vẫn tính mọi hũ, khớp nút Bỏ tiền vào tất cả.

## Vì sao ra số này?

Dưới số chính của Tổng quan, Chi tiêu và câu kết luận của Báo cáo có dòng **Vì sao ra số này?**. Mở ra thấy từng dòng cộng trừ, kết quả, và phần không nằm trong số đó (tiền để dành, hũ chưa ghi khoản chi, hũ cố định). Các số và lời nhắc đang hiện sẵn thì vẫn hiện sẵn; phần này chỉ thêm phép tính. Tháng tương lai không có phần này vì đó là kế hoạch, chưa phải phép cộng của những gì đã ghi. Thu nhập, Tiết kiệm, Đầu tư và Quỹ chưa có.

## Sửa nhỏ

- Ô đang chọn trong form dùng màu chính của chủ đề, không còn viền nâu đỏ trông như lỗi.
- Gõ số không đọc được trong Vừa chi thì hình hũ và số còn lại trở về trước khi chi, không giữ kết quả cũ.
- Thông báo nói đúng việc vừa làm: "Đã ghi 45.000 ₫ vào Ăn uống."
- Mục tiêu có mức góp dự kiến thấp hơn mức cần thì ghi rõ thiếu bao nhiêu mỗi tháng.
- Ngày cập nhật giá ở Tiết kiệm viết theo dạng ngày Việt Nam; "Bộ lọc" không còn số 0; hũ nước, internet, điện thoại đoán đúng biểu tượng; liên kết "Sắp có" trong Cài đặt cao 44px.
- Phóng chữ 200%: ô tháng và năm tự xuống dòng, nhãn thanh dưới không bị cắt.

Phần mức 3 để lại đợt sau: "Thao tác khác" thành menu, nút "nghìn" và "triệu".

## Kiểm chứng

Ngày 25/12/2026, trên cloud (Node 22, Linux, PostgreSQL tạm, Auth double):

- Lint, architecture (**393 source files / 0 violations**), format, typecheck, **613/613 unit** và build qua.
- Browser (Chromium máy tính và mô phỏng iPhone 13), ba nhóm: **566 ca qua, 10 bỏ qua, không ca nào hỏng**. Ca mới `lost-connection` gồm mất mạng trước khi gửi, mất câu trả lời, hai khoản cùng chờ, dữ liệu đã làm trống một phần và tháng tương lai.
- Rà soát độc lập phần lưu và phép tính tìm ra bốn lỗi trước khi lên `main`: app có thể khuyên ghi lại một khoản đã lưu khi có hai khoản cùng chờ, hoặc sau khi làm trống một phần dữ liệu; phép tính của tháng tương lai không cộng đúng; Tổng quan lệch Chi tiêu khi chỉ còn hũ tích lũy. Đã sửa cả bốn; hai ca đầu và tháng tương lai có ca trình duyệt, ca còn lại có unit test.
- Đã xem bằng mắt Tổng quan, Chi tiêu, Báo cáo và Mục tiêu ở điện thoại, máy tính, 320px, 820px, nền tối và chữ 200%.
- Giới hạn: chưa thử iPhone thật, Safari, Firefox hay trình đọc màn hình; chưa xem bằng mắt tiếng Anh, chế độ che tiền và bốn chủ đề còn lại. Hết phiên đăng nhập trong lúc kiểm tra lại chưa có ca trình duyệt. `test:db` không chạy vì SQL và máy chủ không đổi.

## Sửa lại sau khi so với bản cũ — 25/12/2026

Chủ dự án yêu cầu không làm mất gì của bản cũ. So từng đường bấm giữa bản trước đợt 10 và bản sau tìm ra ba chỗ đợt 10 làm kém đi. Cả ba đã sửa:

| Chỗ | Đợt 10 đã làm | Nay |
| --- | --- | --- |
| Chi tiêu, tháng tương lai | **Mất** số Dự kiến bỏ vào | Hiện lại trong hàng số |
| Chi tiêu, Đã bỏ vào | Phải mở "Vì sao ra số này?" | Hiện lại trong hàng số, kèm phần của hũ tích lũy |
| Tổng quan, Tiền đã có trong hũ và lời nhắc "không phải số dư tài khoản" | Phải mở "Vì sao ra số này?" | Hiện lại trên thẻ |

Ngoài ba chỗ này, các khác biệt còn lại là đổi tên (bảng "Mỗi tên một con số") hoặc phần thêm mới. Từ 1.200 đến 1.439 px, sáu số xếp thành số chính bên trái và hai hàng bên phải để số tiền không bị ngắt đôi.

**Kiểm chứng ngày 25/12/2026**, trên cloud (Node 22, Linux, PostgreSQL tạm, dữ liệu mẫu, Chromium):

- So đường bấm giữa bản trước đợt 10 và bản đã sửa: khoảng 680 trạng thái trên điện thoại và 650 trên máy tính cho mỗi bản, gồm cả hộp thoại. Không mất nút, liên kết hay ô nhập nào. Trên máy tính, vài mục ở Tiết kiệm được mở kiểm trực tiếp vì hai lượt chọn dòng khác nhau.
- Lint, architecture (393 source files / 0 violations), format, typecheck, 613/613 unit và build qua.
- Browser: 14 spec liên quan, 162 ca qua, 6 bỏ qua, 2 hỏng do câu kiểm tra mới viết sai. Sau khi sửa câu đó và cách xếp sáu số, chạy lại `daily-use`, `lost-connection` và `layout-guard`: 45 qua, 1 bỏ qua, không ca nào hỏng.
- Giới hạn: chưa thử iPhone thật, Safari hay trình đọc màn hình. Công cụ so mở vài dòng đại diện trong mỗi danh sách, không mở mọi dòng.
