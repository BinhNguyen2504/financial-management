# Bàn giao tiến độ

Tệp này để phiên Claude tiếp theo, trên máy hay trên cloud, làm tiếp được mà không cần cuộc trò chuyện cũ. Kho đang công khai: **không ghi** số tiền thật, email, khóa, tên dự án Supabase hay trích đoạn trò chuyện riêng tư.

Cập nhật: 26/12/2026 (giờ Việt Nam).

## Việc đang làm: clip giới thiệu, trên máy của chủ dự án

Ngày 26/12/2026 chủ dự án quay lại máy để hoàn thiện clip. [Kịch bản và cách dựng](marketing/clip-gioi-thieu.md). Từ lần chụp 23/12/2026, mọi trang trong app đã đổi giao diện, nên **ảnh trong clip là giao diện cũ và phải chụp lại**. Đối chiếu mã (chưa chạy thử `capture`):

- **Cảnh 6, Quỹ an toàn: chắc chắn hỏng.** `capture.mjs` tìm dòng "Quỹ khẩn cấp đủ trang trải"; trang này nay ghi "Nếu tạm mất thu nhập, bạn đủ sống" với số tháng lớn trong `.fund-health`.
- **Cảnh 8, Báo cáo: chắc chắn hỏng, và lời cần xem lại.** Trước là một câu chứa thu, chi và còn lại. Nay đầu trang chỉ nêu số chênh lệch; thu và chi nằm trong phần "Vì sao ra số này?". Lời đọc "Cuối tháng, một câu tóm tắt…", chữ "Một câu, đủ hiểu." và `conclusion-0..2` không còn khớp. Đổi lời thì phải tạo lại giọng.
- **Cảnh 3, 4, 5, 7: tên nút và lớp chính còn đó, vị trí đã khác.** `film.js` đặt máy quay bằng tọa độ cố định, nên chụp xong phải chỉnh lại từng `camera(...)`. Bảng hũ vẫn hiện ở 1280px. Form Vừa chi đã đổi khuôn. Thanh tiến độ Mục tiêu vẫn là `progress`.
- **Cảnh 2 và 9:** logo và câu slogan không đổi.
- **Màu:** clip dùng nền kem và chữ nhấn cam đất; app và trang giới thiệu nay có phần đầu màu xanh. Hỏi chủ dự án có muốn đổi theo không.
- Clip không nhắc tự xóa tài khoản vì nút còn tắt, và không nhắc tính năng chưa có.

Thứ tự làm: `data:preview` → sửa và chạy `capture` → chỉnh `film.js` → `build` → duyệt lời cảnh 8 → `voice` nếu đổi lời → `render`.

## Đang ở đâu

- **UX đợt 9, phần A:** đã lên `main`. [Chi tiết](features/ux-round-9.md)
- **UX đợt 9, phần B** (khối số chính, hình hũ vơi dần): chủ dự án đã xem Tổng quan, Chi tiêu và form Ghi trên iPhone và đồng ý. Ngày 25/12/2026 làm tiếp Tiết kiệm, Đầu tư, Quỹ và Mục tiêu. [Chi tiết](features/ux-round-9b.md)
- **Nút Ghi mở form ngay trên trang đang xem**, không chuyển sang Chi tiêu; Vừa nhận tiền và Để dành cũng nhập ngay trong form đó (yêu cầu của chủ dự án, 25/12/2026). [Chi tiết](features/ux-round-9.md)
- **Đầu trang trên điện thoại (25/12/2026):** Đầu tư và Quỹ còn một hàng nút; Tiết kiệm đã gọn từ trước. [Chi tiết](features/ux-round-9b.md)
- **Trang Dữ liệu của bạn (25/12/2026):** `/privacy` nói dữ liệu lưu ở đâu, ai xem được, cách xóa; chủ dự án xóa hẳn tài khoản theo [các bước này](operations/delete-account.md). [Chi tiết](features/landing.md)
- **Một bộ cỡ dùng chung (25/12/2026):** bo góc, đệm thẻ, khoảng cách và biểu tượng theo vai trò; Mục tiêu và Báo cáo có hình ở đầu trang. [Quy ước](04-ux-direction.md#một-bộ-cỡ-dùng-chung--25122026)
- **Mũi tên mở/đóng và Báo cáo ở 320px (25/12/2026):** một kiểu mũi tên cho mọi phần mở tại chỗ; ô tháng và năm không còn bị cắt. [Quy ước](04-ux-direction.md#một-bộ-cỡ-dùng-chung--25122026)
- **Clip giới thiệu: còn đang sửa, chỉ làm trên máy của chủ dự án.** Phiên cloud không sửa `marketing/promo-video`. Mã đã gộp vào `main` ([kịch bản](marketing/clip-gioi-thieu.md)); khóa giọng đọc, video và âm thanh đã dựng không có trên GitHub.
- **Cấu hình Claude cho Opus 5.6 (25/12/2026):** `CLAUDE.md` có mục mức kiểm tra; skill `check` và `ui-verify` chạy được cả trên cloud (không có `nvm`) và chỉ kiểm phần bị ảnh hưởng; sáu skill thiết kế không dùng đã ẩn khỏi Claude. Xem [cấu hình cho agent](11-source-maintenance.md).
- **CI và đồng bộ hai nơi:** commit chỉ đổi tài liệu không chạy bộ trình duyệt; bộ này chia sáu phần song song. Xem [cách CI chọn việc](11-source-maintenance.md).
- **Đánh giá UI/UX toàn ứng dụng (25/12/2026):** [bản đánh giá, kế hoạch sáu đợt và đề xuất tính năng](audits/2026-12-25-ux-audit.md) cùng [bản dựng thử](design/ux-2026-12-25/index.html) và [Tổng quan, Chi tiêu, landing với giao diện mới, đặt cạnh bản cũ](design/ux-2026-12-25/other-pages.html) (tải cả thư mục về rồi mở bằng trình duyệt). Bản thử nằm trong `mau-dien-thoai.css` và `.js` ở thư mục đó. Đối tượng nay là mọi người; giữ bản sắc. Chủ dự án đã đồng ý hướng hình ảnh.
- **UX đợt 10** (đợt 1 của kế hoạch đó): lối thoát khi mất mạng, một tên cho một con số, "Vì sao ra số này?" và các lỗi nhỏ. Ba con số bị giấu hoặc mất trong đợt này đã hiện lại. [Chi tiết](features/ux-round-10.md)
- **Tổng quan mới và bộ chọn tháng (25/12/2026):** đã viết mã theo mẫu được duyệt, cho điện thoại và máy tính. Bộ chọn tháng `‹ Tháng 12/2026 ›` dùng ở Chi tiêu, Thu nhập, Tiết kiệm và Báo cáo. [Chi tiết](features/overview.md#giao-diện-mới--25122026), [quy ước](04-ux-direction.md#tổng-quan-mới-và-bộ-chọn-tháng--25122026)
- **Chi tiêu mới và khung hộp thoại chung (25/12/2026):** đã viết mã cho điện thoại và máy tính. Mọi form dùng một khuôn; trên điện thoại là tấm trượt từ mép dưới. Phần đầu trang dùng chung ở `components/page-hero.tsx`. [Chi tiết](features/expenses.md#giao-diện-mới--25122026), [quy ước](04-ux-direction.md#chi-tiêu-mới-và-khung-hộp-thoại--25122026)
- **Thu nhập, Tiết kiệm, Đầu tư mới (25/12/2026):** đã viết mã cho điện thoại và máy tính. Mảnh dùng chung ở `components/page-hero.tsx` và `components/page-parts.tsx`; trang mới dùng lại hai tệp này. [Quy ước](04-ux-direction.md#thu-nhập-tiết-kiệm-đầu-tư-mới--25122026), [bảng so chức năng](audits/2026-12-25-feature-parity.md)
- **Quỹ an toàn, Mục tiêu, Báo cáo, Cài đặt mới (25/12/2026):** đã viết mã cho điện thoại và máy tính; Thông tin cá nhân dùng chung phần đầu trang. [Quy ước](04-ux-direction.md#quỹ-an-toàn-mục-tiêu-báo-cáo-cài-đặt-mới--25122026), [bảng so chức năng](audits/2026-12-25-feature-parity.md)
- **Trang giới thiệu mới (25/12/2026):** cùng chữ, màu và hũ với app; đầu trang có bộ hũ bấm thử bằng số minh họa cố định. [Chi tiết](features/landing.md#trang-giới-thiệu-mới--25122026)
- **Nước trong hũ và hình minh họa (26/12/2026):** nước rõ ở nền tối trên mọi trang; nút Hướng dẫn của Tổng quan trên điện thoại nằm cạnh ngày. [Bộ hình minh họa](audits/2026-12-26-illustrations.md) đã vẽ lại theo mẫu chủ dự án duyệt: ba quỹ và Mục tiêu đổi theo phần trăm, Báo cáo, Đầu tư và các trang trống có hình mới. [Chi tiết](04-ux-direction.md#bộ-hình-minh-họa-mới--26122026)
- **Lời nhắn mỗi ngày một câu (26/12/2026):** chỉ ở Tổng quan, dưới Cần chú ý; có "Câu khác", lưu câu, tự viết câu (chỉ giữ trên trình duyệt), câu riêng cho đầu tháng, vừa góp quỹ và hũ vượt mức; tắt được trong Cài đặt; kho 200 câu viết lại. [Chi tiết](features/quotes.md#mỗi-ngày-một-câu--26122026)
- **Trang giới thiệu chỉ nói về những gì đã có (26/12/2026):** yêu cầu lâu dài của chủ dự án, không nhắc tính năng chưa làm ở trang này; đầu trang khi đã đăng nhập bỏ nút "Vào ứng dụng". [Chi tiết](features/landing.md#chỉ-nói-về-những-gì-đã-có--26122026)
- **Tự xóa tài khoản (26/12/2026):** đã có mã, migration và kiểm thử, **đang tắt**; migration đã chạy theo lời chủ dự án, chưa thử xóa trên Supabase thật. [Chi tiết](features/backup.md#tự-xóa-tài-khoản--26122026)

## Đang chờ chủ dự án

- **Xem hình mới trên iPhone:** Quỹ an toàn và Mục tiêu.
- **Xem lời nhắn mỗi ngày trên iPhone** ở Tổng quan, thử "Câu khác", "Lưu", "Của bạn" và công tắc trong Cài đặt.
- **Xem trên iPhone: trang giới thiệu mới** (cả lúc chưa đăng nhập và đã đăng nhập), cùng Quỹ an toàn, Mục tiêu, Báo cáo và Cài đặt mới. Chủ dự án đã đồng ý với các trang trước đó. Quy tắc chủ dự án chốt: **không cần giữ từng chữ**, cân theo mức cần thiết; thông tin quan trọng và mọi chức năng phải còn, cách dùng được đổi nếu tốt hơn. Chủ dự án muốn thay đổi **thấy rõ**.
- **Yêu cầu lâu dài của chủ dự án:** mọi chức năng của bản cũ phải còn nguyên hoặc có cách dùng tốt hơn; không có cách tốt hơn thì giữ đủ. Mỗi trang mới phải đạt [các điều kiện này](audits/2026-12-25-feature-parity.md).
- Xem trên iPhone: Tổng quan, Chi tiêu và Báo cáo với tên số mới; thử tắt mạng rồi bấm Lưu ở form Vừa chi.
- Xem lại các trang trên iPhone sau khi đổi bo góc và khoảng cách.
- Xem cả ba mục của nút Ghi từ một trang bất kỳ trên iPhone.
- **Thử tự xóa tài khoản bằng tài khoản phụ** ([bước 3](operations/account-deletion-rollout.md#bước-3-thử-bằng-một-tài-khoản-phụ)), rồi mở cho mọi người. Ngày 26/12/2026 chủ dự án báo đã chạy migration `202612260001` trên Supabase; chưa gửi kết quả tệp kiểm tra. Nút vẫn tắt cho tới khi đặt `ACCOUNT_DELETION`.
- Đọc `/privacy` và cho biết: có muốn ghi địa chỉ liên hệ công khai để người dùng yêu cầu xóa tài khoản không; database có đúng đặt ở Singapore không.
- Xác nhận trên iPhone: ở Ghi → Để dành, ô Ngày giao dịch không còn làm form cuộn ngang (sửa 25/12/2026; trên cloud không có Safari để thử). [Chi tiết](features/ux-round-9.md)

## Việc tiếp theo

Mọi trang đã đổi giao diện. Làm tiếp phần còn lại của [kế hoạch](audits/2026-12-25-ux-audit.md#kế-hoạch), đợt 2 đến 6. Đã đề xuất, **chờ chủ dự án đồng ý**: viết bản thiết kế Khép tháng trước (kèm ví dụ số trước và sau), rồi tới phần người mới và trang Tích lũy. Hai quyết định của chủ dự án ngày 25/12/2026:

- Hũ không ghi gì khi hết tháng tính là "chưa rõ" cho tới khi người dùng trả lời (đợt 6). Hiện app vẫn tính là đã chi hết.
- Mở lại **tự xóa tài khoản**, làm trước khi mời người lạ. [Bản thiết kế](design/tu-xoa-tai-khoan-2026-12-26.md) đã duyệt (xóa ngay); mã và migration đã viết, nút đang tắt. Khi mở cho mọi người, rà lại Hướng dẫn, danh mục và trang giới thiệu.

Ngày 25/12/2026 chủ dự án xem danh sách phần chưa làm trong kế hoạch và thấy **không cần thiết**: trang Tài khoản, trang Thu & chi, nhập CSV, khoản định kỳ, nhập khi mất mạng, thông báo đẩy, giá trực tuyến, app Flutter. Không tự đề xuất lại; chỉ làm khi chủ dự án yêu cầu.

Hai trang Tài khoản và Thu & chi ("Sắp có") đã gỡ khỏi app theo quyết định của chủ dự án ngày 26/12/2026. [Chi tiết](04-ux-direction.md#gỡ-hai-trang-sắp-có--26122026)

## Nhánh đang mở

Không có. Mọi việc đã ở `main`.

## Cách làm việc đã thống nhất

- Đẩy thẳng lên `main`, không chia nhánh, không PR, không force-push (chủ dự án quyết định 24/12/2026). Trước khi đẩy mã: chạy skill `check` một lần và các spec liên quan. Việc dở dang đẩy lên nhánh `wip`, không lên `main` vì `main` được triển khai ngay.
- Bộ kiểm thử trình duyệt đầy đủ chạy trong CI, không chạy trên máy của chủ dự án.
- Theo dõi lượt CI trên `main` sau khi đẩy mã; lượt đó từng bắt được một ca lúc qua lúc hỏng.
- Migration Supabase do chủ dự án tự chạy. Lịch sử migration trên cloud trống, không dùng `supabase db push`.
- Kết quả CI đọc được qua `https://api.github.com/repos/<owner>/<repo>/commits/<sha>/check-runs` khi kho còn công khai.

## Chỉ có trên máy, không lên GitHub

`.env.local`, `Notion/`, `imports/`, `backups/` (dữ liệu riêng tư), `artifacts/` (tệp tạm, tạo lại được), và lịch sử trò chuyện của Claude. Phiên cloud không có các mục này. Việc cần tới chúng phải làm trên máy.

Trên cloud, phiên chạy bằng root nên `initdb` từ chối: `data:preview`, `test:db` và `test:e2e` phải chạy bằng người dùng thường (`ubuntu`) trên một bản sao của kho.
