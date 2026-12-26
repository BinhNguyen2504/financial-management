# Landing và xác thực truy cập

## Chỉ nói về những gì đã có — 26/12/2026

Theo yêu cầu của chủ dự án, trang giới thiệu (khách và người đã đăng nhập) không nhắc tính năng chưa làm.

- Đầu trang khi đã đăng nhập bỏ nút "Vào ứng dụng"; nút này vẫn là nút chính của khối mở đầu và lời mời cuối trang, cuối trang có thêm "Mở không gian của bạn".
- Mục "Có gì hôm nay, và điều gì ở phía trước" và câu "Ứng dụng đã hoàn thiện chưa?" được thay bằng câu hỏi "Tôi có thể sử dụng những gì hôm nay?", dùng chung cho hai bản. Danh sách lấy từ catalog; catalog chỉ còn module dùng được sau khi [gỡ hai trang "Sắp có"](../04-ux-direction.md#gỡ-hai-trang-sắp-có--26122026).
- Bỏ nhãn "Sản phẩm đang phát triển" ở bản khách và chữ "Đang phát triển" trên ảnh chia sẻ. Liên kết đầu trang và cuối trang là "Hỏi đáp" (`#hoi-dap`) cho cả hai bản.
- **Vẫn giữ** các điều người dùng cần biết trước khi nhập dữ liệu: ứng dụng không lấy dữ liệu ngân hàng và không chuyển tiền, cần có mạng để lưu, dữ liệu nằm ở đâu và ai xem được. Trang `/privacy` không đổi, kể cả cách xóa tài khoản.

Mục này thay các câu cũ bên dưới nói rằng trang giới thiệu hiện trạng thái đang phát triển.

## Trang giới thiệu mới — 25/12/2026

Mục này thay phần mô tả nhận diện, thứ tự nội dung và bố cục bản xem thử ở các mục cũ bên dưới. Ranh giới truy cập không đổi.

**Vì sao đổi.** [Bản đánh giá](../audits/2026-12-25-ux-audit.md) ghi trang giới thiệu và app như hai sản phẩm: khác chữ, khác màu, hình minh họa không giống giao diện thật.

**Khách.** Dùng chung chữ, màu và hình hũ với app, luôn là chủ đề Khu vườn nền sáng, không theo tùy chọn đã lưu. Thứ tự: tiêu đề "Biết ngay tháng này còn tiêu được bao nhiêu." cùng bộ hũ bấm thử → ba lợi ích → bản xem thử → bảy phần của app → câu chuyện và ba bước → tám câu hỏi → lời mời cuối. Câu cũ "Làm chủ tiền bạc. Sống trọn điều bạn muốn." thành dòng khẩu hiệu dưới tiêu đề. Ghi chú về quyền riêng tư nằm cạnh nút đăng ký và dẫn tới `/privacy`.

**Người đã đăng nhập.** Cùng bố cục, theo chủ đề và chế độ sáng/tối đã chọn, giữ hình minh họa ở phần câu chuyện và trạng thái từng phần.

**Bộ hũ bấm thử** (`try-jars.tsx`). Bốn hũ mẫu, ba khoản chi mẫu. Bấm một khoản thì nước trong hũ hạ và số còn lại đổi. Hũ không xuống dưới 0 mà báo không đủ. "Làm lại" đưa về ban đầu. Chỉ chạy trên trang, không lưu, không gọi API.

**Số minh họa** nằm một chỗ trong `sample.ts` và khớp nhau giữa bộ hũ, bản xem thử và biểu đồ; `tests/landing-sample.test.ts` kiểm điều này.

**Bản xem thử.** Vẫn tám mục, che số tiền, tháng cố định và nút Mở tới từng sổ. Mỗi mục mở đầu bằng khối xanh với số chính như app thật; tổng quan gộp bốn sổ vào một thẻ.

**Ảnh chia sẻ** (`opengraph-image.tsx`) đổi theo tiêu đề và màu mới.

**Đã bỏ:** ba thẻ trang trí nghiêng, thanh phần trăm quỹ (nay là sáu hũ tháng) và các câu nhắc lặp ý.

## Cập nhật Đầu tư — 02/11/2026

Preview Đầu tư dùng cố định một danh mục Cổ phiếu: vốn 7 triệu, tài sản 8 triệu và tiền chờ 3 triệu; tổng 11 triệu, lãi phần đang giữ 1 triệu. Ví nằm trong cùng danh mục, không trình bày như tài sản đầu tư ngang hàng. Catalog/copy phản ánh ví riêng từng danh mục và lãi/lỗ phần còn giữ. Không fetch tài chính hoặc dùng dữ liệu tài khoản. Các mục có ngày trước đây giữ làm lịch sử.


Cập nhật 27/10/2026. Landing Tiếng Việt/English ở `/`, chia thành bản marketing cho khách và bản theo chủ đề sau đăng nhập; tên Financial Manager, hướng sản phẩm tinh tế và câu chuyện công cụ từ nhu cầu thật.

## Nội dung và trạng thái

Khách: hero “Làm chủ tiền bạc. Sống trọn điều bạn muốn.” → lợi ích → preview tương tác → năm module → câu chuyện/thói quen → trạng thái sản phẩm/FAQ → CTA. Nhận diện riêng: nền ngà, chữ đen, cam đồng, font hệ thống, thẻ tài chính CSS tĩnh; không theo theme hoặc chế độ sáng/tối của trình duyệt. Thành viên: giữ nguyên hero “Một nơi rõ ràng hơn”, bố cục, Nunito, màu/minh họa theo theme đã chọn và sáng/tối/theo hệ thống. Cả hai dùng Lucide, điều hướng bàn phím và reduced motion. Không bịa người dùng, lời chứng thực, tiểu sử hay hứa hẹn lợi ích đầu tư.

`src/features/catalog.ts` giữ tên, mô tả và trạng thái module: `implemented`, `partial`, `planned`. Thu nhập/Chi tiêu/Tiết kiệm/Đầu tư/Quỹ an toàn có triển khai; Tổng quan và Thiết lập có một phần. Trạng thái này nói về source, không chứng minh đã triển khai cloud. Không quảng bá tài sản ròng toàn hệ thống, kết nối ngân hàng hoặc ghi dữ liệu offline như chức năng hiện có.

## Preview

Rà soát 26/10/2026: copy Chi tiêu nhắc rõ hũ chi tháng, tích lũy và ghi sử dụng tích lũy. Preview tiếp tục minh họa gọn số còn lại bằng dữ liệu cố định; không mô phỏng các nút sửa/dùng tiền của bảng thật và không đọc API tài chính. Catalog ghi nhận các icon thao tác căn giữa; không thay đổi trạng thái triển khai.

Năm tab Thu nhập, Chi tiêu, Tiết kiệm, Đầu tư và Quỹ an toàn, mở đầu Chi tiêu. Có nhãn Dữ liệu minh họa, tháng cố định 06/2026 và số liệu cố định. Không gọi API tài chính, dùng workspace thật, đọc tài khoản hoặc ghi dữ liệu. Chuyển tab bằng click/mũi tên/Home/End; nút che tiền chỉ tác động preview, không lưu localStorage, giữ hình dạng biểu đồ. Giá trị bị che được loại khỏi nội dung hiển thị và accessibility tree.

Đổi giao diện sản phẩm thì rà soát preview cùng thay đổi. Đây là mô phỏng gọn, không phải sandbox thực thi đầy đủ nghiệp vụ. Nội dung và preview mặc định render phía server; chuyển tab/form cần JavaScript.

## Luồng truy cập

| Trạng thái | Hành vi |
| --- | --- |
| Khách ở `/` | Xem marketing/preview trung tính, nút Đăng nhập; CTA đến /login?next=%2Foverview |
| Đã đăng nhập ở `/` | Xem landing hiện có theo theme đã chọn, có menu avatar/hồ sơ/đăng xuất và Vào ứng dụng |
| Mở trang ứng dụng khi chưa đăng nhập | Redirect /login?next=<đường dẫn ứng dụng đã encode> trước khi render workspace |
| Đăng nhập thành công | Về next trong whitelist; mặc định /overview |
| Đã đăng nhập mở /login | Redirect đến next hợp lệ, mặc định /overview |
| Auth thiếu cấu hình | Trang login giải thích chưa kết nối; không mở ứng dụng |
| Auth tạm gián đoạn | Trang bị bảo vệ/login hiện retry, landing vẫn đọc được; không tự coi là logout |
| Đăng xuất | Về /; nếu Auth đã xóa phiên local thì rời ứng dụng kể cả remote revoke báo lỗi |

Whitelist dùng đường dẫn chính xác của catalog và /profile; từ chối URL ngoài, query/hash, route lạ, login/callback và vòng lặp. Proxy refresh cookie, mỗi page xác minh getUser trước render, API tiếp tục xác minh owner/RLS độc lập. Bearer không cấp quyền mở trang HTML. Page guard không được thay bằng layout/client check.

Từ 27/10/2026, root layout dùng `pageSession()` xác minh phiên phía server rồi truyền user (không có access/refresh token) vào `UserProvider`. Shell, nội dung, CTA và tài khoản vì vậy khớp ngay trong HTML đầu tiên, cả khi JavaScript chậm hoặc bị tắt; user đã xác minh không gọi lại getUser ngay khi hydrate. Public layout dùng cùng kết quả request-scoped để liên kết noscript đến hồ sơ cho thành viên hoặc đăng nhập cho khách. Proxy refresh cookie của `/` trước render và đặt `private, no-store` để HTML thành viên không được cache dùng chung. `/` vẫn công khai: nếu xác minh lỗi hoặc Auth thiếu cấu hình, trả nội dung công khai và cho thử lại tài khoản phía client; không áp pageAccess/redirect lên trang chủ. Nếu provider đang giữ user khi refresh lỗi, vẫn giữ bản thành viên. Ảnh Open Graph, `/robots.txt` và `/sitemap.xml` tiếp tục không gọi Auth trong proxy. Public/app layout tách route group, giữ nguyên URL. App và login noindex. `APP_ORIGIN` đặt origin triển khai cho URL chia sẻ Open Graph; khi để trống, metadata dùng localhost:3000. PWA start_url /overview, chỉ cache offline.html, không cache dữ liệu tài khoản. Không đổi API tài chính hoặc database.

## Duy trì và nghiệm thu

Theo AGENTS.md, mỗi thay đổi sản phẩm cần rà soát catalog, landing, preview, README và docs liên quan. Đây là bước phát triển cùng source, không có CMS hoặc tác vụ nền cập nhật nội dung.

Kiểm tra đăng nhập OTP/callback, whitelist, mọi route ứng dụng, profile/logout, Auth gián đoạn/hết phiên, preview độc lập API, desktop/mobile/WebKit, dark mode, reduced motion, zoom và no-JavaScript. Kết quả thực tế và giới hạn ghi tại [validation](../07-validation.md); Auth double/PostgreSQL local không thay bằng chứng cloud hoặc thiết bị thật.

## Bổ sung Đầu tư — 18/10/2026

Catalog/landing giới thiệu thêm Đầu tư đã triển khai trong source: tổng danh mục, tiền chờ và lãi/lỗ; không hứa từng mã, giá trực tuyến, DCA hoặc liên kết toàn bộ tài sản. Preview thêm tab Đầu tư với tài sản minh họa 72 triệu = cổ phiếu 65 triệu + tiền chờ 7 triệu, ngày định giá 30/06/2026. Dữ liệu là hằng số, không fetch API tài chính hoặc đọc tài khoản. Privacy Mode của preview tiếp tục độc lập. Bàn phím End chuyển đến tab cuối Đầu tư.


## Bổ sung backup toàn tài khoản — 18/10/2026

Đã rà soát copy và preview minh họa: bổ sung FAQ về chuyển dữ liệu từ backup sang tài khoản mới và ghi chú Cài đặt trong preview. Không thêm nút export/import lên landing; preview tiếp tục dùng dữ liệu cố định, không gọi API tài khoản.


## Rà soát loading — 18/10/2026

Avatar public dùng vòng xoay chung khi xác minh hồ sơ; landing vẫn đọc được ngay. Catalog, copy và preview đã đối chiếu: không đổi trạng thái module hoặc số liệu minh họa; preview chuyển tab bằng dữ liệu hằng số, không tạo request hay trạng thái tải giả. Loading mới của workspace không đọc dữ liệu tài khoản vào preview.


### Rà soát tải backup và Cài đặt — 18/10/2026

Rà soát copy/preview cùng sửa Cài đặt: FAQ nhắc liên kết lưu trực tiếp, preview giữ ghi chú thao tác ở Cài đặt. Không có trigger tải/nhập hoặc API tài khoản trong preview.


Ngày 18/10/2026 rà soát cùng thay đổi dialog: catalog bổ sung khả năng đọc chi tiết/lịch sử; copy landing và preview nhấn mạnh số liệu chính, nhãn bảng và ngày định giá. Preview vẫn chỉ minh họa cố định, chuyển tab/che tiền; không mô phỏng đầy đủ dialog và không gọi API tài chính.


### Rà soát cập nhật ngầm — 19/10/2026

Đã đối chiếu catalog, copy landing và preview với thay đổi quay lại ứng dụng: khả năng tài chính, trạng thái module và số liệu minh họa không đổi. Không quảng bá đồng bộ tức thời; Tổng quan/Chi tiêu/Thu nhập kiểm tra khi quay lại theo độ mới của dữ liệu. Preview vẫn chuyển tab bằng hằng số và không đăng ký cơ chế foreground hoặc gọi API tài khoản. README, kiến trúc, hướng UX và đặc tả phản hồi/Thu nhập/Chi tiêu cập nhật cùng source.


## Preview Quỹ an toàn — 19/10/2026

Preview có thêm tab Quỹ an toàn với bộ số liệu cố định: living expense 9 triệu, Emergency 27/54 triệu, Rainy Day 6,75/9 triệu, Sinking 9/18 triệu, tổng dự phòng 42,75 triệu. Cây Emergency ở 50%; hỗ trợ ẩn tiền và điều hướng tab bằng phím. Không đọc account API.

## Đồng bộ giao diện — 19/10/2026

Landing/login dùng cùng lựa chọn theme trên trình duyệt. Preview vẫn cố định, phân biệt nhãn thu cố định/phát sinh và giới thiệu nhắc khoản thiếu; không truy cập API tài chính. Footer giới thiệu hỗ trợ web/thiết bị di động và copyright Bình Nguyễn. Catalog cập nhật mô tả Thu nhập/Cài đặt và nhãn planned.

## Giới thiệu Help — 20/10/2026

FAQ giải thích cách dùng Hướng dẫn và giữ bản nháp khi tra cứu. Preview có phụ lục thu gọn riêng cho từng tab, nội dung cố định và nhãn minh họa rút gọn; không dùng HelpProvider của workspace, không đọc dữ liệu tài khoản hoặc API tài chính. Catalog thêm mô tả khả năng hướng dẫn dùng chung, giữ nguyên trạng thái module.


### Trình bày Help — 20/10/2026

FAQ/catalog mô tả vị trí mới cạnh tiêu đề; phụ lục preview nói rõ mục lục đánh số và nhấn ý chính. Preview vẫn dùng nội dung cố định, không đọc tài khoản.

## Chủ đề — 21/10/2026

Landing theo chủ đề của thành viên và login kế thừa chủ đề đã chọn trong Cài đặt trên trình duyệt. Minh họa câu chuyện, lời dẫn, icon trang trí và cảnh Quỹ trong preview đổi giữa Khu vườn/Dòng nước/Kim ngân/Lửa ấm/Đất lành. Preview vẫn dùng số liệu cố định, không gọi API tài chính hoặc lấy dữ liệu tài khoản. Logo, favicon và Open Graph giữ nhận diện thương hiệu. Không thêm bộ chọn chủ đề công khai riêng.

## Biểu tượng phương thức trong preview — 21/10/2026

Preview Chi tiêu thêm biểu tượng Timo/HSBC cỡ gọn cạnh tên phương thức, dùng cùng `LabelName` và asset local với ứng dụng. Tên và số tiền vẫn là hằng số minh họa, không dùng catalog phân loại của tài khoản hay gọi API tài chính. Copy module nhấn mạnh phương thức dễ nhận biết; preview chỉ minh họa một phần bảng, không giả lập tùy chỉnh cột đầy đủ.

## Giới thiệu quy chuẩn phản hồi — 21/10/2026

Copy landing và chú thích Help trong preview nêu rõ ứng dụng báo lỗi nhập tại trường và chỉ xác nhận lưu khi nhận phản hồi. Preview giữ số liệu minh họa cố định, không giả lập gửi form hoặc đọc dữ liệu tài khoản.


## Phân loại trang chủ — 22/10/2026

`page.tsx` ghép hai server component `MarketingLanding` và `ThemedLanding` qua `LandingAudience`. `PublicShell` dùng cùng `useUser` và chỉ áp class `marketing-shell` cho khách tại `/`, không áp cho `/login`. Đây là phân loại trình bày nội dung công khai; không thay thế bất kỳ kiểm tra quyền phía server nào.

`marketing.css` đặt token ngay trên shell, `color-scheme: light`, không sửa `fm-theme`, `fm-visual-theme` hoặc thuộc tính html. Preview `appearance="marketing"` dùng cùng số liệu/tab/ẩn tiền, thay hình/theme text bằng icon module và vòng tiến độ Emergency 50%. Thẻ hero lấy số cố định khớp preview: kế hoạch 12 triệu, còn trong hũ 4,65 triệu, thu nhập 28,5 triệu, tiết kiệm 85 triệu. Không đọc hoặc tổng hợp tài sản tài khoản. Hình hũ trong phần giới thiệu mang tính trang trí, không phải báo cáo tài chính.

Catalog bổ sung `publicHomeSummary`, giữ nguyên trạng thái triển khai module. FAQ dùng catalog để phân biệt hiện có/một phần/đang phát triển. Đăng xuất trở về marketing; tùy chọn giao diện vẫn được giữ để lần đăng nhập sau tiếp tục dùng.

Metadata và ảnh Open Graph công khai dùng cùng thông điệp/cam đồng của trang marketing; logo ứng dụng và favicon giữ nguyên.

## Logo và phạm vi ngôn ngữ — 22/10/2026

> Giới hạn ngôn ngữ bên dưới là ghi nhận lịch sử; xem cập nhật toàn bộ trang chủ ngày 27/10/2026 cuối tài liệu.

Trang công khai, preview và login tiếp tục bằng tiếng Việt; FAQ giải thích Anh/Việt trong app và Cài đặt. Preview có chú thích phạm vi ngôn ngữ, số liệu vẫn cố định và không đọc API tài chính. Logo header/mobile/preview, favicon và icon PWA đồng bộ biểu tượng hũ/đồng xu màu than–ngà, độc lập màu theme. Xem [đặc tả](localization.md).

## Bố cục và cuộn — 23/10/2026

Preview mobile dùng thanh tính năng một hàng cuộn ngang, chọn bằng bàn phím không làm nhảy trang. Preview desktop giữ điều hướng dọc. FAQ mô tả tab/bảng trên mobile; số liệu minh họa vẫn cố định, không có yêu cầu API tài chính. Xem [ma trận rà soát](layout-scroll-2026-10-23.md).


## Đối chiếu nút menu desktop — 26/10/2026

Catalog có mô tả vị trí nút thu gọn/mở rộng ở mép phải thanh điều hướng, ngang hàng logo. FAQ của cả hai landing và ghi chú preview dùng chung mô tả này; preview vẫn chỉ chuyển tab và ẩn/hiện số liệu hằng số, không thêm nút thu gọn giả hoặc gọi API tài chính. Không đổi trạng thái triển khai các module. README, hướng UX và đặc tả phản hồi giao diện được cập nhật cùng source.

## Minh họa tích lũy và đầu tư — 26/10/2026

Preview thành viên hiển thị cùng cảnh SVG của trang Tiết kiệm hoặc Đầu tư ở phần tiêu đề, có năm biến thể và hỗ trợ sáng/tối. Preview khách vẫn dùng nhận diện marketing sáng riêng. Copy nghiệp vụ, số tiền, nhãn và dữ liệu cố định được rà soát, giữ đúng phạm vi hiện có; hình không biểu thị tiến độ hoặc cam kết sinh lời. Không thêm truy vấn tài khoản/API tài chính. Xem [bộ mười cảnh](themes.md#minh-họa-tiết-kiệm-và-đầu-tư--26102026).

## Tỷ lệ hình trong preview thành viên — 26/10/2026

Cả năm tab Thu nhập/Chi tiêu/Tiết kiệm/Đầu tư/Quỹ an toàn có hình cùng ngữ cảnh với tiêu đề trang thật. Khung tối đa 160px theo tỷ lệ giao diện thu nhỏ; tiêu đề Quỹ là cảnh bảo vệ tĩnh, biểu đồ Quỹ vẫn minh họa tiến độ cố định 50%. Copy nghiệp vụ/số liệu được rà soát, không đổi phạm vi sản phẩm. Preview khách giữ nhận diện marketing sáng, không thêm hình theo theme hoặc request tài chính.

## Cập nhật đăng nhập — 27/10/2026

Hai bản FAQ dùng mã 8 chữ số qua email, một lần trong 30 phút; biểu mẫu có Gửi lại mã sau 60 giây và Đổi email. Giữ callback cho link cũ, whitelist và page guard. Biểu mẫu theo ngôn ngữ đã lưu, khung công khai vẫn tiếng Việt. Preview đã rà soát: không có mô phỏng đăng nhập, giữ dữ liệu minh họa cố định và không đọc API/tài khoản. Xem [cấu hình và nghiệm thu OTP](email-otp.md); source không tự đổi cấu hình Supabase.

## SEO trang giới thiệu — 27/10/2026

Tiêu đề tìm kiếm là “Quản lý tài chính cá nhân | Financial Manager”; mô tả dùng `publicProductSummary` trong catalog. Hero giữ slogan, lời dẫn nêu rõ công dụng và phần tính năng có tiêu đề thu chi/tiết kiệm/đầu tư. Nhận diện, theme thành viên, CTA và preview giữ hành vi hiện có; đã rà soát năm tab, số liệu/nhãn cố định và không gọi API tài chính.

`src/lib/seo.ts` thống nhất origin, metadata và JSON-LD `WebSite`. Origin HTTPS công khai hợp lệ tạo canonical `/`, `og:url` và JSON-LD tiếng Việt; không dùng localhost làm canonical hoặc dữ liệu có cấu trúc. Open Graph và Twitter Card dùng ảnh 1200 × 630 hiện có. Trang chưa có bản landing tiếng Anh nên không thêm hreflang.

Mặc định `SEO_INDEXABLE=false`, HTML có `noindex, nofollow`, sitemap rỗng và robots không quảng bá sitemap. Chỉ bật index khi cờ bằng `true`, Node production, `APP_ORIGIN` hợp lệ và Vercel (nếu có) ở production. Preview/development luôn noindex; bật cờ với origin sai báo lỗi cấu hình. Cần build lại sau đổi cấu hình vì nội dung SEO và hai metadata route được prerender/cache.

Proxy bỏ qua Auth cho `/robots.txt` và `/sitemap.xml`, tương tự `/` và ảnh Open Graph. Robots cho phép đọc HTML/CSS/JS để bot thấy nội dung và noindex; chặn `/api/` và `/auth/`. Sitemap khi bật chỉ có trang `/`; login/workspace không đưa vào sitemap và giữ noindex cùng page guard phía server. Không dùng robots như kiểm soát quyền truy cập.

Kiểm bằng `npm run test:seo`: production build riêng cho mặc định tắt index, production bật index và Vercel preview bật cờ nhưng vẫn noindex; HTML gốc với user agent thường/Googlebot/Twitterbot, no-JavaScript, ảnh chia sẻ, responsive và truy cập riêng tư. Bằng chứng thực chạy và giới hạn ghi ở [validation](../07-validation.md). Xem [bật SEO khi có domain](../05-deployment.md#seo-trang-giới-thiệu--27102026).

### Điều chỉnh mã 8 số và ô nhập — 27/10/2026

Theo email thực tế người dùng cung cấp, source dùng 8 số, có 8 ô vuông tự chuyển focus và tự xác nhận khi nhập đủ/dán/tự điền đủ mã. FAQ/copy/catalog đã đổi sang 8 số. Preview tiếp tục dùng số liệu tài chính cố định, không thêm luồng xác thực hoặc truy cập tài khoản. Bằng chứng mã email 8 số là ảnh do người dùng cung cấp, chưa phải nghiệm thu đăng nhập cloud của agent.


## Sửa nháy trạng thái đăng nhập — 27/10/2026

Thay luồng marketing trước rồi mới chuyển thành viên bằng khởi tạo phiên đã xác minh từ server. Kiểm HTML với JavaScript bị tắt và trì hoãn bundle để quan sát trước/sau hydration; shell phải luôn là member khi phiên hợp lệ, giữ Water/Dark và menu tài khoản. Rà catalog, hai landing và preview: nội dung/trạng thái module vẫn phù hợp; không thay số liệu minh họa hoặc đọc API tài chính để phân loại người xem. Kết quả và giới hạn tại [validation](../07-validation.md).

## Cuộn trong trang — 27/10/2026

Các liên kết tới Trải nghiệm và các mục cùng trang cuộn mượt theo CSS dùng chung trên cả landing khách và thành viên; giảm chuyển động giữ cuộn tức thời. Đã rà catalog, copy hai landing và preview: khả năng, trạng thái module và nội dung giới thiệu vẫn phù hợp, không cần sửa số liệu/copy hoặc thêm dữ liệu tài khoản. Preview tiếp tục dùng dữ liệu minh họa cố định.


## Ngôn ngữ toàn bộ trang chủ — 27/10/2026

Mục này thay thế các giới hạn tiếng Việt trong ghi chú lịch sử phía trên. Header có bộ chọn Tiếng Việt/English cạnh đăng nhập/tài khoản trên desktop và mobile; ở màn hình hẹp, nhóm thao tác xuống dòng để giữ nhãn và vùng bấm. Toast xác nhận nằm phía dưới để không che bộ chọn và tài khoản. Lựa chọn áp dụng ngay cho hai landing, navigation/footer, CTA, FAQ, preview, accessibility và nội dung theo theme. VND giữ nguyên; số minh họa chuyển vi-VN/en-GB, giữ tab và trạng thái che tiền. Preview luôn dùng dữ liệu cố định, không đọc API tài chính.

Layout công khai dùng một LocaleProvider chung cho trang chủ và login, cùng khóa cookie/localStorage `fm-locale` với Cài đặt. Cookie phục vụ HTML SSR; `lang` và title cập nhật khi đổi trực tiếp. Metadata, mô tả và JSON-LD theo cookie, canonical vẫn `/`; không thêm URL ngôn ngữ/hreflang. Ảnh chia sẻ hiện có vẫn bằng tiếng Việt. Quyền truy cập app tiếp tục do server kiểm tra, `/` luôn công khai.

Kiểm chứng cuối 28/10/2026: 128/128 ca browser trong một lượt sạch, 222 unit tests, typecheck và production build đạt; SEO 30/30. Xem [kết quả và giới hạn môi trường](../07-validation.md#đổi-ngôn-ngữ-toàn-bộ-trang-chủ--28102026).

### Đồng bộ phản hồi Chi tiêu — 28/10/2026

Rà landing copy, catalog và preview cùng đợt sửa Chi tiêu: cập nhật scope phân loại/logo PNG, xem trước theo tháng và lọc hũ đã ngừng; subtitle Chi tiêu của preview phản ánh phân loại/bộ lọc trong app. Preview tiếp tục dùng dữ liệu cố định và không đọc API tài khoản. Shared LabelName dùng logo PNG và khoảng cách mới; không giả lập lưu hoặc tốc độ cập nhật cloud trong bản xem thử.


### Rà soát thành phần chung — 28/10/2026

Đợt tinh chỉnh scrollbar/chú thích bắt buộc/toast đã rà catalog, nội dung landing và preview. Không có khả năng nghiệp vụ mới nên các tên, summary và trạng thái hiện có vẫn phù hợp. Toast dùng chung cho đổi ngôn ngữ hoặc lỗi tài khoản trên trang công khai nhận giao diện mới; đăng nhập dùng chú thích bắt buộc gọn. Preview tiếp tục cố định, không thêm lệnh lưu hoặc truy cập API tài chính.


## Đối chiếu bộ chọn kỳ — 28/10/2026

Thu nhập chuyển sang chọn trực tiếp năm/tháng như Chi tiêu, bỏ nút tháng trước/sau. Đã rà catalog, copy landing và `product-preview.tsx`: preview chỉ hiển thị kỳ minh họa cố định 06/2026, không có nút chuyển tháng nên không cần thêm bộ chọn hoặc sửa số liệu. Mô tả và trạng thái module tiếp tục đúng; không đổi nội dung quảng bá cho tinh chỉnh điều khiển này. README, hướng UX và đặc tả Thu nhập cập nhật cùng source.

### Nhất quán toàn ứng dụng — 28/10/2026

Đã đối chiếu nội dung, cỡ chữ, dialog/menu và bộ chọn kỳ với [quy tắc dùng chung](usability-consistency-2026-10-28.md). Giữ quy tắc nghiệp vụ, lịch sử và giới hạn chức năng; kết quả kiểm chứng ghi riêng theo môi trường.


## Responsive và nội dung phổ thông — 29/10/2026

Thay thế ghi nhận lịch sử về header mobile xuống hàng: giờ dùng logo/tên, VI/EN và tài khoản cùng hàng ở cỡ chữ thường. Preview ≤600px là khung điện thoại cố định, cuộn nội bộ; giữ đủ năm mục, che tiền độc lập và dữ liệu hằng số. FAQ hai bản đóng tất cả ban đầu, mở nhiều câu; bản thành viên có section h2 riêng. Bỏ giải thích kỹ thuật khỏi copy xem thử. Xem [quy tắc và kiểm chứng](responsive-disclosures-2026-10-29.md).

## Preview Tổng quan — 29/10/2026

Thêm tab Tổng quan mặc định với 6 widget minh họa: Cần chú ý và năm module hiện có. Các số tiền dùng lại mẫu của từng tab, không cộng thành tài sản ròng. Copy nêu 10 widget và tùy chỉnh theo tài khoản. Preview vẫn chỉ dùng dữ liệu cố định, không gọi API tài chính; giữ slogan, nhận diện và ranh giới public/auth.

## Đối chiếu thao tác Quỹ an toàn — 02/11/2026

Catalog bổ sung mô tả cột tiền và nút sửa/hủy gọn. Nội dung Help của preview vi/en giải thích biểu tượng bút/thùng rác trong sổ giao dịch thật và việc giữ lịch sử. Preview tiếp tục minh họa số dư ba quỹ với số liệu cố định hiện có; không thêm nút ghi/sửa/hủy giả hoặc đọc API tài chính tài khoản. Xem [đặc tả Quỹ](funds.md).

## Đối chiếu nhóm thao tác — 02/11/2026

Đã rà header, CTA, preview, FAQ và bản thành viên cùng thay đổi [bố cục toàn ứng dụng](action-layout-2026-11-02.md). Hai FAQ bổ sung Mục tiêu vào tính năng hiện có; Help preview Mục tiêu giải thích xem trước → quay lại chỉnh → xác nhận trong ứng dụng thật, đồng bộ vi/en. Giữ nguyên số liệu minh họa, ranh giới public/auth và không thêm thao tác lưu giả hoặc đọc API tài chính tài khoản.

## Đối chiếu bộ lọc và select — 02/11/2026

Catalog Đầu tư và Help preview vi/en mô tả lọc theo ngày, danh mục/ví, loại và tùy chọn hiện giao dịch đã hủy trong ứng dụng. Đã rà hai landing; thay đổi dùng nguồn catalog/preview chung, không thêm tuyên bố triển khai. Bộ chọn ngôn ngữ giữ chiều cao gọn 44px và một chevron riêng. Dữ liệu preview tiếp tục cố định, không đọc API tài chính hoặc tạo bộ lọc tài khoản giả. Xem [quy tắc control](select-controls-2026-11-02.md).

## Đồng bộ trạng thái khôi phục — 04/11/2026

Catalog Cài đặt và FAQ hai landing vi/en phản ánh trạng thái từng mục cùng chi tiết dữ liệu tùy mở. Đã rà preview: không có giao diện Cài đặt/khôi phục, nên giữ minh họa hiện tại và dữ liệu cố định, không thêm thao tác giả hay gọi API tài chính. Không thay ranh giới public/Auth hoặc tuyên bố triển khai. Xem [thay đổi Cài đặt](settings-restore-layout-2026-11-04.md).


## Nội dung cho người dùng phổ thông — 04/11/2026

Đã rà soát cách gọi, hướng dẫn bắt đầu/đọc số liệu và khả năng tìm thao tác theo [bảng đối chiếu nội dung và tác vụ](friendly-content-2026-11-04.md). Giữ nguyên nghiệp vụ và dữ liệu; kết quả kiểm chứng mới ghi riêng trong nhật ký validation.

## Bố cục minh họa sát ứng dụng — 04/11/2026

Preview khách và thành viên dùng tên module thật làm tiêu đề. Thứ tự là câu nhắn → tiêu đề → hướng dẫn thu gọn → kỳ cố định (ở từng sổ) → số liệu. Tổng quan không đặt bộ chọn kỳ chung vì các thẻ phản ánh các phạm vi thời gian khác nhau, giống workspace thật. Năm thẻ tách tiêu đề, nhãn số chính, giá trị và chú thích; nền/border theo theme, hai cột desktop và một cột điện thoại. Nút Mở trên thẻ chuyển sang tab minh họa tương ứng và đưa focus về tab đó.

Cột trái chỉ còn thương hiệu, tên nhóm, menu và một câu ngắn theo theme; bỏ các đoạn hướng dẫn sao lưu, menu, bộ lọc và ngôn ngữ vốn làm sidebar dài hơn nội dung. Nút che tiền nằm trong thanh trên, giữ khả năng truy cập khi cuộn khung điện thoại. Giữ tám tab, dữ liệu hằng số và che tiền riêng; không mô phỏng lưu/tùy chỉnh tài khoản. Đây vẫn là minh họa rút gọn, không phải bản sao đầy đủ mọi màn hình. Đã rà catalog: tên, scope và trạng thái module hiện có không thay đổi; cập nhật copy hai landing, bản dịch và README cùng đợt.

Hoàn tất 05/11/2026: thứ tự tab lấy chung từ `navigationModules` (Chi tiêu trước Thu nhập); tên truy cập nút gồm cả hành động và sổ, ví dụ “Mở Thu nhập” / “Open Income”. Kiểm chứng trên production snapshot riêng, xem [nhật ký validation](../07-validation.md).


## Đồng bộ Mục tiêu — 05/11/2026

Preview Mục tiêu làm rõ nhóm Kế hoạch góp; hướng dẫn minh họa nêu sắp xếp ưu tiên trong danh sách và biểu tượng sửa/hủy giao dịch. Giữ ví dụ cố định đích 100 triệu, đã chuẩn bị 40 triệu, thiếu 60 triệu, dự định 5 triệu/tháng trong 12 tháng. Preview không gọi API tài chính, không đọc dữ liệu tài khoản; thao tác ghi chỉ có trong ứng dụng. Xem [bố cục Mục tiêu](goals-layout-2026-11-05.md).

## Mô tả preview Quỹ an toàn — 26/11/2026

Mô tả cố định của preview Quỹ thêm ý có thể gắn tiền mặt hoặc tiền gửi của Tiết kiệm vào một quỹ và cảnh báo trước khi lưu giao dịch làm quỹ giảm (vi/en). Số liệu minh họa không đổi; preview không giả lập thao tác liên kết và không đọc API tài chính.

## Preview theo Tổng quan mới — 18/12/2026

Preview Tổng quan có sáu thẻ minh họa cố định theo thứ tự mới: Chi tiêu (Còn trong các hũ chi tháng này 4.650.000 ₫, Đã chi 7.350.000 ₫), Thu nhập, Mục tiêu (40/100 triệu), Tiết kiệm, Đầu tư, Quỹ an toàn. Mô tả preview Chi tiêu và Quỹ nói về Vừa chi và chọn số tháng; số liệu vẫn cố định, không đọc API.

## Chữ minh họa tối thiểu 11px — 18/12/2026

Giữ nhận diện landing; chỉ nâng các chữ trong hình minh họa đang nhỏ hơn 11px lên 11px. Dữ liệu preview vẫn cố định.

## Hình hũ trong tab Chi tiêu — 23/12/2026

Tab Chi tiêu của bản xem trước vẽ hai hũ minh họa bằng hình hũ có mực như ứng dụng, thay thanh mức dùng. Mực khớp số cố định (đã dùng 65% và 56%); bấm ẩn số tiền thì mực cũng ẩn. Các tab khác giữ nguyên.

## Trang Dữ liệu của bạn (`/privacy`) — 25/12/2026

Trang công khai, đọc được trước khi đăng nhập, bằng tiếng Việt và tiếng Anh: ứng dụng lưu gì, nằm ở đâu, ai xem được, cách xóa. Mở từ cuối trang công khai, trang đăng nhập, phần hỏi đáp của hai bản landing và Cài đặt; Hướng dẫn Cài đặt có mục Xóa hẳn tài khoản. Trang không đọc API tài chính, đặt `noindex` và không nằm trong sitemap.

Mọi câu phải đúng với bản đang chạy. Khi đổi một trong các điều sau thì sửa trang và ngày cập nhật trong cùng thay đổi:

- nhà cung cấp hoặc vùng máy chủ (Supabase, Vercel, `sin1` trong `vercel.json`);
- thông tin mới được thu thập, công cụ đo lường, dịch vụ bên ngoài, dữ liệu mới giữ trên thiết bị;
- cách xóa. Trang nói theo tình trạng thật: khi `ACCOUNT_DELETION=all` thì chỉ cách tự xóa trong Cài đặt, còn lại ghi chưa có nút và mời nhắn người vận hành. Hiện nút [đang tắt](backup.md#tự-xóa-tài-khoản--26122026); chủ dự án xóa theo [hướng dẫn](../operations/delete-account.md).

Trang nói thẳng rằng người vận hành về kỹ thuật xem được dữ liệu. Không đổi câu này thành lời hứa mạnh hơn nếu chưa có mã hóa đầu cuối. Trang chưa có địa chỉ liên hệ công khai; chủ dự án quyết định có thêm hay không.

## Tên số trong preview — 25/12/2026

Preview Chi tiêu và Tổng quan ghi **Còn tiêu được**, preview Báo cáo ghi **Thu trừ chi**, theo [tên mới trong app](ux-round-10.md#mỗi-tên-một-con-số). Số minh họa không đổi, không đọc API.
