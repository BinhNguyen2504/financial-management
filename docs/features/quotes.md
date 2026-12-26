# Một chút bình yên — 02/11/2026

## Mỗi ngày một câu — 26/12/2026

Phần này là cách hoạt động hiện nay và thay cho "Khi nào đổi câu", "Hiển thị" và "Cấu trúc" bên dưới; các phần đó giữ lại làm lịch sử.

- **Mỗi ngày một câu**, đổi sau nửa đêm giờ Việt Nam. Chuyển trang, tải lại, đổi ngôn ngữ hay chủ đề đều giữ câu. Ngày quyết định câu, nên mọi thiết bị thấy cùng một câu cho tới khi bấm "Câu khác".
- **"Câu khác"** chuyển sang câu tiếp theo. Số lần bấm nhớ ở `localStorage` (`fm-daily-note-skips`), nên hôm sau không lặp lại câu đã bỏ qua. Hết 200 câu mới quay lại câu đầu; hai ngày liền nhau không cùng nhóm nội dung.
- **Chỉ có ở Tổng quan**, ngay dưới Cần chú ý. Bật thẻ "Một chút bình yên" trong Tùy chỉnh Tổng quan để tự xếp chỗ. Nếu không có thẻ Cần chú ý, chưa có hũ nào hoặc bố cục chưa tải được thì câu nằm cuối trang. Các trang khác không còn lời nhắn.
- **Tắt hẳn** ở Cài đặt, mục Ngôn ngữ và giao diện (`fm-daily-note`). Lựa chọn nhớ trên trình duyệt, ngoài tài khoản và bản sao lưu. Trình duyệt chặn bộ nhớ thì vẫn dùng được trong lần mở đó.
- **Kho 200 câu viết lại:** 100 câu về tiền, thói quen và mục tiêu, nhiều câu kèm một việc nhỏ làm được ngay; 100 câu về bình yên, kiên nhẫn, chăm sóc bản thân, lòng biết ơn và niềm vui. Bỏ các câu dễ gây hiểu lầm khi người đọc đang thiếu tiền. Không quá 20 câu mở đầu bằng cùng một chữ.
- **Mã:** `features/quotes/daily.ts` chọn câu (hàm thuần), `components/daily-note.tsx` giữ nút và công tắc. Không còn provider theo trang.
- Bản xem thử ở trang giới thiệu có một câu cố định, chỉ ở mục Tổng quan, không có nút.

### Câu đúng lúc

Ba dịp có câu riêng, dòng nhỏ phía trên câu nói rõ vì sao. Bấm "Câu khác" là trở về câu của ngày.

| Dịp | Khi nào | Lấy từ đâu |
| --- | --- | --- |
| Vừa góp vào quỹ | Cả ngày sau khi thêm tiền vào một quỹ ở trang Quỹ an toàn | Trình duyệt chỉ nhớ ngày góp, không nhớ số tiền hay tên quỹ |
| Đầu tháng | Ngày 1 đến 3 | Ngày giờ Việt Nam |
| Khi một hũ vượt mức | Cách một ngày một lần | Tổng quan đã tải số hũ vượt mức; không gọi API riêng |

Thứ tự ưu tiên theo bảng. Câu không nêu số tiền, không trách, mỗi câu nhiều nhất một việc nhỏ. Việc này thay cho quy định cũ "không đọc dữ liệu tài chính để chọn câu": nay chỉ dùng đúng một dấu hiệu "có hũ vượt mức", xử lý ngay trên máy. Mã ở `features/quotes/moments.ts`.

### Câu bạn lưu và câu bạn viết

- **Lưu** giữ câu đang hiện; bấm lại để bỏ. **Của bạn** mở danh sách, viết câu mới (tối đa 140 ký tự, 50 câu) và bỏ câu, có Hoàn tác. Đóng khi đang viết dở thì mở lại vẫn còn chữ, cho tới khi rời Tổng quan.
- Cứ ba lượt có một lượt là câu đã lưu hoặc tự viết, nên câu mình thích trở lại thường hơn.
- **Chỉ giữ trên trình duyệt đang dùng**, tách theo tài khoản (`fm-notes:<tài khoản>`). Không đồng bộ sang máy khác, không nằm trong bản sao lưu, không mất khi đăng xuất. Trang "Dữ liệu của bạn" đã nói điều này. Mã ở `features/quotes/kept.ts`.

Mỗi trang trong không gian ứng dụng có một lời nhắn. Kho gồm **200 câu tự viết**, chia đều tám nhóm: bình yên, thói quen, tiền bạc, kiên nhẫn, mục tiêu, chăm sóc bản thân, lòng biết ơn và niềm vui. Mỗi câu có bản Việt/Anh, mỗi bản **1–35 từ**, đếm bằng khoảng trắng. Không gán tác giả, không dùng emoji, không đưa lời hứa tài chính.

## Khi nào đổi câu

- Vào ứng dụng, reload và chuyển pathname: lấy một câu mới. Back/Forward qua trang cũng đổi câu; document trở lại từ bfcache tiếp tục tiến độ mới nhất của tab.
- Xáo trộn 200 câu, dùng hết một lượt mới lặp; câu đầu lượt tiếp theo khác câu cuối lượt trước. Không đổi theo ngày hoặc lịch hẹn.
- Đổi theme, ngôn ngữ, query/hash, bộ lọc, mở dialog, tải lại số liệu hay quay lại tab: giữ nguyên ID. Đổi ngôn ngữ chỉ hiển thị bản dịch tương ứng.
- Lượt đọc dùng `sessionStorage` riêng từng tab (`fm-quote-sequence`), ngoài tài khoản và backup tài chính. Chỉ lưu phiên bản kho, ID vừa đọc và danh sách ID còn lại. Khi kho đổi phiên bản hoặc dữ liệu lưu hỏng, tạo lượt mới; giữ tránh câu liền trước nếu ID còn hợp lệ.
- Storage bị chặn thì tiếp tục bằng bộ nhớ trong document; không bảo đảm nhớ lượt qua reload lúc đó. Đóng tab kết thúc lượt lưu. Các tab không đồng bộ câu.

## Hiển thị

Từ 25/12/2026, lời nhắn ở Tổng quan đứng **cuối trang trên mọi màn hình**; ngày, âm lịch và giờ chuyển lên đầu trang Tổng quan, không còn nằm trong lời nhắn. Các đoạn dưới giữ lại lịch sử.

Dải quote nằm trước nội dung chính. Riêng Tổng quan (trên điện thoại ≤700px, từ 20/12/2026, lời nhắn hiển thị sau các thẻ; chỉ đổi thứ tự hiển thị), widget `peace` đã bật trong bố cục đang xem sẽ chứa câu đó; nếu widget tắt thì hiện đầu trang. Không sửa schema, mặc định, thứ tự hay bố cục tài khoản để đặt quote. Xem thử/Hủy chỉ chuyển vị trí, không lấy câu mới. Chờ biết bố cục trước khi hiện; lỗi đọc cấu hình hiện quote ở đầu trang, thử lại thành công có thể đưa về widget mà vẫn giữ câu.

Chữ Noto Serif nghiêng có vai trò riêng, tải kèm ứng dụng qua next/font với bộ latin/vietnamese và bản italic 400 thật. Khoảng chữ tự nhiên, line-height 1.65 để dấu tiếng Việt có khoảng thở; không tổng hợp chữ nghiêng. Dấu ngoặc kép SVG trang trí và nền tint phẳng theo theme. Màu chữ dùng token; không có emoji, gradient, ticker, timer hoặc animation tự chạy. Text xuống dòng đầy đủ, không cắt chữ. Nhãn của dải được lược trong widget vì header đã có cùng tên. SSR/client đầu dùng cùng khung chờ; chọn câu sau mount, không random trong render. Không tự nhận focus hoặc dùng live region.

Trang giới thiệu không tham gia lượt đọc. Bên trong phần xem thử ứng dụng có đúng một câu minh họa cố định, dịch Việt/Anh, không thay khi chuyển tab minh họa hoặc reload. Trang đăng nhập không hiển thị quote. Không đọc API tài chính để chọn nội dung.

## Cấu trúc

`src/features/quotes/` chứa catalog, bộ xáo trộn, controller theo phiên, provider và card trình bày dùng chung. `DailyNote` đọc câu từ provider, còn preview truyền nội dung cố định trực tiếp cho card, không import controller. Controller chỉ khởi tạo browser storage khi nhận sự kiện vào trang, không có state chia sẻ giữa request SSR. Theo dõi pathname bằng API Next.js trong bản đã cài; effect lặp và remount card không tiêu thụ thêm câu.

Thêm/sửa nội dung phải giữ ID ổn định, cập nhật phiên bản catalog và chạy kiểm tra đủ hai ngôn ngữ, trùng câu, emoji và 35 từ. Bằng chứng kiểm tra ghi tại [lịch sử kiểm chứng](../07-validation.md); source status không chứng minh triển khai cloud hoặc thiết bị vật lý.

### Cải thiện thao tác — 04/11/2026

Đối chiếu [thiết kế dùng chung](workspace-comfort-2026-11-04.md): đầu trang gọn, bảo vệ nháp và giữ ngữ cảnh xem theo tài khoản trong phiên. Các lựa chọn nghiệp vụ, dữ liệu và lịch sử hiện có được giữ. Phần khôi phục/làm trống nằm sau lựa chọn giao diện trong Cài đặt; không thay điều kiện restore/reset.

## Vị trí lời nhắn — 18/12/2026

Giữ nguyên câu "Một chút bình yên". Tổng quan vẫn đặt lời nhắn ở đầu trang (hoặc trong thẻ nếu bật); các trang khác đưa lời nhắn xuống cuối nội dung để số liệu chính lên đầu.

## Ngày giờ dương/âm lịch trên Tổng quan — 19/12/2026

Theo yêu cầu chủ dự án, lời nhắn ở Tổng quan (đầu trang hoặc trong thẻ `peace`) có thêm một dòng chữ nhỏ: "Thứ Bảy, 19/12/2026 · Âm lịch 11/11 năm Bính Ngọ · 20:44 giờ Việt Nam" (EN: "Saturday, 19/12/2026 · Lunar 11/11, Bính Ngọ year · 20:44 Vietnam time"). Tháng nhuận ghi "6 nhuận". Đây là ngoại lệ có chủ đích của quy định "không timer" ở trên: chỉ đổi theo phút, không hiện giây, không animation, không live region và dừng khi tab ẩn; câu nói không đổi theo thời gian.

- Âm lịch tính tại chỗ bằng `src/domain/shared/lunar-calendar.ts` (thuật toán Hồ Ngọc Đức, múi giờ UTC+7), không gọi mạng, không thêm thư viện. Ngày và giờ đọc theo `Asia/Ho_Chi_Minh` dù máy đặt múi giờ khác. Kiểm bằng `tests/lunar-calendar.test.ts`: Tết 2023–2027, tháng 2 nhuận 2023, tháng 6 nhuận 2025, Trung thu 2024, ranh giới nửa đêm.
- Dòng ngày dùng `useSyncExternalStore`: SSR và lần render đầu là khung chờ rỗng, có giờ sau khi hydrate, nên không lệch hydration. `<time datetime>` cho ngày và giờ.
- Card hẹp (≤560px, theo container) đưa âm lịch xuống dòng riêng; ở 320–360px ngày, giờ và âm lịch mỗi phần một dòng. Dấu "·" có bề rộng cố định và bị cắt ở mép trái, nên không dòng nào mở đầu bằng dấu này ở mọi bề rộng và ngôn ngữ. Trang khác, landing preview và trang đăng nhập không có dòng ngày.

Từ 25/12/2026, trang Chi tiêu không hiện thẻ lời nhắn vì danh sách hũ cần chỗ. Các trang khác không đổi.
