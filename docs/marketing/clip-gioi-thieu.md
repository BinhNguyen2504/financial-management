# Clip giới thiệu Financial Manager

Clip ngang 16:9, 1920×1080, 30 hình/giây, khoảng 76 giây. Kịch bản được duyệt tháng 12/2026. Mã dựng nằm ở `marketing/promo-video/`, tách khỏi ứng dụng: không thêm dependency vào app và không sửa `src/`.

## Kịch bản

| #   | Thời gian | Hình                                                          | Lời đọc                                                                                                            | Chữ lớn                      |
| --- | --------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------- |
| 1   | 0:00–0:08 | 28.500.000 ₫ hiện ra, vơi dần theo bốn khoản chi              | Lương vừa về. Vài tuần sau, bạn tự hỏi: tiền đi đâu hết rồi?                                                       | Tiền đi đâu hết rồi?         |
| 2   | 0:08–0:14 | Các khoản rơi vào hũ, thành logo                              | Đây là Financial Manager. Nơi mỗi đồng tiền đều có một mục đích.                                                   | Mỗi đồng tiền. Một mục đích. |
| 3   | 0:14–0:26 | Chi tiêu: Bỏ tiền vào tất cả · 12.000.000 ₫                   | Đầu tháng, bạn chia tiền vào từng hũ: nhà ở, ăn uống, đi lại, mua sắm, du lịch. Một lần bấm, hũ nào cũng sẵn sàng. | Chia trước, chi sau.         |
| 4   | 0:26–0:36 | Vừa chi 45.000, hũ Ăn uống còn 3.955.000 ₫                    | Vừa ăn trưa xong? Bấm Vừa chi, nhập số tiền. Hũ còn bao nhiêu, bạn thấy ngay.                                      | Vừa chi. Ghi ngay.           |
| 5   | 0:36–0:44 | Tổng quan: còn 3.650.000 ₫, Mua sắm chỉ còn 200.000 ₫         | Trong tháng, mở Tổng quan. Bạn biết mình còn bao nhiêu, và hũ nào sắp hết.                                         | Biết mình còn bao nhiêu.     |
| 6   | 0:44–0:53 | Quỹ khẩn cấp 27/54 triệu, đủ trang trải 3 tháng               | Phần để dành cũng có kế hoạch. Quỹ an toàn cho biết bạn đủ sống được mấy tháng, nếu thu nhập tạm dừng.             | Đủ sống mấy tháng?           |
| 7   | 0:53–1:00 | Mua xe 40/100 triệu                                           | Còn chiếc xe mơ ước? Từng khoản góp đưa bạn đến gần hơn.                                                           | Từng bước, gần hơn.          |
| 8   | 1:00–1:07 | Báo cáo: thu 28.500.000, chi 10.500.000, còn lại 18.000.000 ₫ | Cuối tháng, một câu tóm tắt: thu bao nhiêu, chi bao nhiêu, còn lại bao nhiêu.                                      | Một câu, đủ hiểu.            |
| 9   | 1:07–1:16 | Logo, slogan, tên các phần                                    | Làm chủ tiền bạc. Sống trọn điều bạn muốn. Financial Manager. Đăng ký bằng email, bắt đầu ngay hôm nay.            | Đăng ký và bắt đầu hôm nay   |

Mốc giờ trên là ước lượng; khi có giọng thật, `timeline.mjs` tính lại theo độ dài lời đọc.

## Quy tắc nội dung

- Không nêu địa chỉ web vì có thể đổi.
- Cảnh 3–8 ghi "Số liệu minh họa"; cảnh 3–4 thêm "Ứng dụng ghi chép, không chuyển tiền thật".
- Không nói miễn phí, kết nối ngân hàng, dùng khi mất mạng, tài sản ròng hay số người dùng.
- Số liệu nằm trong `demo-data.mjs`, chỉ ghi vào bản xem thử local. Không dùng tài khoản `review@example.test` hay dữ liệu thật.

## Dựng lại

Cần Node 22.12+, Google Chrome và PostgreSQL local như `npm run test:db`.

```bash
npm run data:preview            # ở thư mục gốc, giữ chạy
cd marketing/promo-video && npm ci
npm run capture                 # chụp app thật
npm run voice                   # cần .env.speech, bỏ qua nếu chưa có khóa
npm run music
npm run build
npm run render -- <thư mục nhận file>
```

Sửa lời, chữ lớn hoặc nhịp ở `script.mjs`; sửa chuyển động ở `film.js`. Đổi lời thì chạy lại từ `voice`. Đổi giao diện app thì chạy lại từ `capture`.

## Giọng đọc

`voice.mjs` dùng Azure AI Speech, giọng `vi-VN-HoaiMyNeural`, và chỉ gửi lời trong `script.mjs`. Tạo `marketing/promo-video/.env.speech` (Git bỏ qua) với `AZURE_SPEECH_KEY` và `AZURE_SPEECH_REGION`.

- **Dùng gói S0 (trả phí).** Theo bản tóm tắt [Product Terms](https://www.microsoft.com/licensing/terms/productoffering/MicrosoftAzure/MCA) và [hỏi đáp Microsoft Q&A](https://learn.microsoft.com/en-us/answers/questions/5805156/please-clarify-the-conflicting-information-regardi), quyền dùng giọng dựng sẵn cho mục đích thương mại chỉ áp dụng cho gói trả phí. Chưa đối chiếu được nguyên văn điều khoản.
- **Công bố giọng AI.** [Quy tắc ứng xử AI của Microsoft](https://learn.microsoft.com/en-us/legal/ai-code-of-conduct) yêu cầu điều này. Bản có giọng hiện "Giọng đọc được tạo bằng AI" ở cảnh cuối; nên ghi thêm trong phần mô tả khi đăng.

## Kiểm tra 23/12/2026

Mới có **bản nháp chưa có giọng**: hai file MP4 1920×1080, 30 hình/giây, 76,167 giây, −16,1 LUFS, đỉnh −1 dBFS. Đã xem khung đầu, giữa, cuối của từng cảnh trong file xuất: số liệu khớp app, không có thông tin cá nhân hay logo ngân hàng. Chưa ai nghe duyệt nhạc; `voice.mjs` chưa chạy với Azure thật.

## Nhạc và công cụ

- Nhạc và tiếng động do `music.mjs` tự tổng hợp, không dùng bản thu của bên khác. Thay nhạc bằng cách ghi đè `video/audio/music.wav` rồi chạy lại `render`.
- HyperFrames (Apache-2.0) chạy trên máy, đã tắt gửi số liệu sử dụng trong `render.mjs`. Skill kèm theo ở `.agents/skills/hyperframes*`.
