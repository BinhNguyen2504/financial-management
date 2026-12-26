# Hướng deploy và vận hành

Đây là kế hoạch cho cloud riêng có đăng nhập. **Chưa tạo project, upload source, cấu hình DNS hoặc deploy.** Bộ khung không có Auth nên chưa phù hợp để đưa dữ liệu tài chính thật lên mạng.

## Phương án chính

Next.js trên Vercel; PostgreSQL + Auth trên Supabase. Chọn vùng DB/compute gần nơi sử dụng nếu nhà cung cấp hỗ trợ; kiểm tra region và quota tại thời điểm tạo. Repository private; mọi trang/API tài chính kiểm session và ownership. Không đồng nhất repository private với ứng dụng đã được bảo vệ: URL app vẫn cần Auth, DB vẫn cần RLS.

Vercel có các môi trường development, preview và production; tách cấu hình tương ứng theo [tài liệu environments](https://vercel.com/docs/deployments/environments). Với dự án này, preview dùng dữ liệu giả và DB riêng, không trỏ vào tài chính production.

| Môi trường | Dữ liệu | Backend | Mục đích |
| --- | --- | --- | --- |
| Local P0 | Không có dữ liệu tài chính | Không cần Supabase | Phân tích và review bộ khung |
| Local P1+ | Dữ liệu giả | Supabase local hoặc project development | Phát triển nghiệp vụ và kiểm thử |
| Preview/staging | Dữ liệu giả cố định | Project staging riêng | Review tính năng trên desktop/iPhone; test Auth/RLS |
| Production | Dữ liệu thật sau migration | Project production riêng | Sử dụng cá nhân, có backup và theo dõi lỗi |

Ở quy mô một người, có thể dùng một DB development cho local+staging để giảm tài nguyên; production luôn tách riêng. Không cấp preview token production cho mọi branch. Preview cũng cần access protection nếu chứa thông tin riêng.

## Trình tự đưa lên cloud

1. Hoàn thành đặc tả P1 và triển khai Auth, schema, migration, RLS/grants cùng kiểm thử. Tắt đăng ký công khai hoặc giới hạn danh tính được phép theo phương án login đã chọn.
2. Tạo repository private và project Supabase staging/production. Chọn login email/Google; cấu hình redirect URL, callback, domain và giới hạn signup. Secret do người dùng cấu hình trong secret manager của môi trường.
3. Đưa migrations lên staging; tạo tài khoản/test data giả. Kiểm tra người chưa đăng nhập và người dùng khác không đọc/ghi được dữ liệu; kiểm foreign key cùng owner và RPC/Storage nếu dùng.
4. Kết nối source với Vercel; runtime Node 22, build `npm run build`; thêm biến môi trường đúng scope. Bản vá runtime/framework phải được rà lại trước production.
5. Chạy CI, DB integration, browser test; kiểm trên điện thoại với HTTPS. Thử thêm giao dịch, chuyển tiền, retry và dùng thiết bị thứ hai.
6. Xác nhận backup và thử restore ở môi trường tách biệt; chạy dry-run migration từ CSV đã đối soát.
7. Trước khi chuyển production, có bản release cụ thể, thay đổi DB và kết quả kiểm tra để người dùng review. Triển khai app, apply migration tương thích, kiểm login/API/database trên URL thật.
8. Dùng song song với Notion trong kỳ đối soát được chọn; chỉ coi chuyển đổi hoàn thành khi số liệu và tác vụ thực tế đã khớp.

Deploy thành công cần URL thực và thao tác đọc/ghi với DB thật. Build local hoặc browser test mock không chứng minh backend online hoạt động.

## Biến môi trường

P0 có `.env.example` nhưng không dùng secret. P1 bổ sung cấu hình có kiểm tra:

- `NEXT_PUBLIC_SUPABASE_URL` và publishable key: có thể công khai, không thay thế kiểm quyền; RLS/grants vẫn bắt buộc.
- Database password, Supabase secret/service-role và secret job: chỉ server/CI có nhu cầu, không có tiền tố `NEXT_PUBLIC_`, không ghi vào source/log.
- Token từ session được xác minh phía server; không tin cookie/JWT chỉ vì parse thành công.
- CI frontend chỉ typecheck/build không cần secret production. Migration job và backup job có quyền tách riêng.

API tài chính không cache công khai hoặc qua service worker. Khi thêm Auth cần kiểm tra lại server rendering/cache để tránh trả dữ liệu một người cho người khác.

## SEO trang giới thiệu — 27/10/2026

Chưa có domain chính thức thì giữ `SEO_INDEXABLE=false` (mặc định). Landing vẫn đọc được nhưng có `noindex`; sitemap không có URL. Đây là cấu hình source, chưa chứng minh đã deploy hoặc Google đã lập chỉ mục.

Khi có tên miền chính thức:

1. Đặt `APP_ORIGIN` bằng origin HTTPS công khai, không có tài khoản/mật khẩu, path, query hoặc fragment. Có thể có dấu `/` cuối. Không dùng localhost, IP hoặc domain local/test. Biến này còn được dùng bởi Auth/kiểm tra origin, vì vậy phải khớp tên miền chính mà người dùng truy cập.
2. Đặt `SEO_INDEXABLE=true` chỉ cho production, rồi build/deploy lại. Node phải ở production; trên Vercel chỉ `VERCEL_ENV=production` được index, dù preview có bật cờ. Tự host không cần `VERCEL_ENV`. Cờ true với origin không hợp lệ làm build/request báo lỗi cấu hình.
3. Kiểm URL `/` trả 200 không chờ đăng nhập/Auth; HTML gốc có `index, follow`, canonical tuyệt đối về `/`, `og:url` và JSON-LD `WebSite` đúng domain. URL có tham số theo dõi vẫn canonical về `/`.
4. Kiểm `/robots.txt` và `/sitemap.xml` trả 200; sitemap chỉ chứa URL trang chủ chính thức, robots trỏ đúng sitemap và tài nguyên render không bị chặn. Login/workspace tiếp tục noindex và yêu cầu đăng nhập.
5. Xác minh quyền sở hữu domain trong Google Search Console, gửi `/sitemap.xml`, dùng URL Inspection kiểm HTML và yêu cầu crawl. Theo dõi Page Indexing và hiệu suất tìm kiếm sau triển khai; việc index/thứ hạng phải được xác minh bằng dữ liệu thực.

`npm run test:seo` chạy ba production build cô lập, không sao chép `.env` hay dùng DB/Auth: tắt index, bật index và Vercel preview. `APP_ORIGIN`, metadata/canonical, JSON-LD, robots và sitemap dùng chung điều kiện trong `src/lib/seo.ts`; thay đổi môi trường cần build lại. Domain `financial-manager.example.com` chỉ là fixture kiểm thử, không phải URL triển khai.

## Sao lưu và xuất dữ liệu

Không mặc định free tier có backup/restore đủ dùng. Kiểm tra quyền lợi và retention theo [Supabase backups](https://supabase.com/docs/guides/platform/backups); chọn gói hoặc lịch export phù hợp tại thời điểm triển khai.

Đề xuất mục tiêu ban đầu để người dùng xác nhận: mất tối đa 24 giờ dữ liệu (RPO), phục hồi trong một ngày làm việc (RTO). Trước dùng thật phải thực hiện được, không chỉ ghi trong tài liệu.

- Backup database theo lịch, bản sao mã hóa ở nơi tách tài khoản/provider nếu có thể; quyền tải hạn chế.
- Export toàn bộ dữ liệu người dùng dạng có schema/version phục vụ khôi phục; CSV chỉ phù hợp đối soát, không thay thế full backup có quan hệ.
- Nếu sau này có ảnh hóa đơn/file, backup object storage riêng; backup database không đồng nghĩa đã sao lưu file.
- Thử restore sang DB staging tách biệt, kiểm số dòng, tổng theo tài khoản và giao dịch mẫu. Không thử restore lên production đang chạy.
- Quy tắc lưu giữ gợi ý để chốt: bản hằng ngày 30 ngày và bản theo tháng lâu hơn; tính chi phí/quota thực tế trước khi áp dụng.

## Rollback và theo dõi

Mỗi release ghi commit/build, migration version và kết quả smoke test. Dùng migration bổ sung tương thích trước, chuyển code sau; xóa cột/dữ liệu chỉ ở release riêng khi đã có backup và kiểm tra phụ thuộc.

Rollback app không tự đảo database. Khi có sự cố: dừng tác vụ ghi bị ảnh hưởng nếu cần → xác định phạm vi → rollback code tương thích hoặc forward-fix → đối soát giao dịch. Không restore toàn DB tùy tiện vì sẽ mất phát sinh sau backup.

Log request id, mã lỗi và idempotency conflict; hạn chế số tiền, tên tài khoản, nội dung ghi chú và token. Theo dõi lỗi ghi DB, job bị trùng, giá quá cũ, backup lỗi. Công cụ như Sentry chỉ thêm sau khi cấu hình lọc dữ liệu nhạy cảm; P0 chưa gửi analytics.

## Chi phí và phương án thay thế

Đối chiếu bảng giá chính thức ngày **15/10/2026**. Next.js và PostgreSQL không yêu cầu phí bản quyền sử dụng; phí phát sinh từ dịch vụ vận hành. PostgreSQL đã nằm trong Supabase, không cần trả một gói database PostgreSQL riêng bên cạnh Supabase. Tham khảo [Next.js license](https://github.com/vercel/next.js/blob/canary/license.md) và [PostgreSQL license](https://www.postgresql.org/about/licence/).

| Thành phần | Bắt đầu miễn phí | Khi cần trả phí |
| --- | --- | --- |
| Vercel | Hobby 0 USD/tháng, dành cho cá nhân phi thương mại, có quota | Pro từ 20 USD/tháng cho một developer, cộng usage/add-on khi áp dụng |
| Supabase | Free 0 USD/tháng; 500 MB DB, 1 GB file storage, 5 GB egress; tối đa 2 project active | Pro từ 25 USD/tháng; thêm project từ 10 USD/tháng và có thể thêm usage/add-on |
| Domain | Có thể dùng subdomain mặc định của hosting | Domain riêng tùy nhà đăng ký, không bắt buộc lúc đầu |
| Backup, gửi email, nguồn giá | Tự export hoặc dùng hạn mức phù hợp của dịch vụ đã chọn | Tính theo provider/tính năng; chưa chọn nhà cung cấp bổ sung |

Nguồn: [Vercel pricing](https://vercel.com/pricing), [Supabase pricing](https://supabase.com/pricing). Giá bằng USD, cần kiểm lại thuế, quota và tổng estimate trong dashboard trước khi mua. Free không đồng nghĩa không cần login/RLS hoặc bị buộc công khai dữ liệu.

Đề xuất cho một người dùng: bắt đầu **Vercel Hobby + Supabase Free = 0 USD/tháng** khi nằm trong quota; chưa mua domain/add-on. Supabase Free có thể pause sau một tuần không hoạt động; khi dùng thật cần lịch export/backup và kiểm tra khôi phục. Free không có cùng chính sách daily backup của Pro; xem [Supabase backups](https://supabase.com/docs/guides/platform/backups).

Khi cần thêm khả năng vận hành/backup, cân nhắc Vercel Hobby + Supabase Pro **từ 25 USD/tháng** với một project Micro trong mức bao gồm. Nếu cả Vercel Pro và Supabase Pro thì **từ 45 USD/tháng** cho cấu hình cơ bản một developer/một project; chưa tính thuế, usage vượt mức và tiện ích bổ sung. Nếu staging cũng là project trả phí, cộng compute của staging, không giả định mọi project đều nằm trong 25 USD.

Đăng nhập hiện dùng mã email 8 chữ số (thời hạn mục tiêu 30 phút). Cần áp dụng [mẫu email và cấu hình OTP](features/email-otp.md), kiểm tra gửi email thật trước khi phát hành. Cần tính cấu hình gửi email: [SMTP mặc định của Supabase](https://supabase.com/docs/guides/auth/auth-smtp) có giới hạn người nhận và không dành cho production. Google login có thể giảm nhu cầu gửi email đăng nhập, nhưng vẫn cần cấu hình OAuth và giới hạn tài khoản được phép.

Nếu muốn tự host sau này, [Next.js hỗ trợ self-host](https://nextjs.org/docs/app/guides/self-hosting). Cần vận hành Node, reverse proxy/TLS, Postgres, Auth, cập nhật, backup và giám sát. Không cần đổi mô hình nghiệp vụ/API, nhưng chi phí vận hành và migration hạ tầng vẫn phải tính.

## Cài trên iPhone cá nhân

Flutter được dùng cho app iOS ở giai đoạn sau. Có thể cài để phát triển/thử nghiệm trên iPhone của mình mà không phát hành App Store; vẫn cần signing hợp lệ. Build iOS local cần Mac + Xcode + Flutter, kết nối/trust thiết bị và Developer Mode theo [Flutter iOS setup](https://docs.flutter.dev/platform-integration/ios/setup).

| Phương án | Chi phí Apple | Giới hạn chính |
| --- | --- | --- |
| Web PWA: Safari → Chia sẻ → Thêm vào Màn hình chính | Không cần Developer Program | Là ứng dụng web, không phải bản Flutter native; cần HTTPS để dùng PWA đầy đủ |
| Flutter cài từ Xcode/Flutter bằng Personal Team | Miễn phí | Profile hết hạn sau 7 ngày từ khi cấp; cần ký/build/cài lại để tiếp tục chạy |
| Flutter dùng Developer Program + thiết bị đã đăng ký | 99 USD/năm theo giá niêm yết, có thể khác theo vùng | Có thể cài development/ad hoc mà không công khai App Store; profile/certificate vẫn có hạn, phải quản lý và gia hạn |
| TestFlight | Cần Developer Program | Upload qua App Store Connect; mỗi build dùng tối đa 90 ngày, cần build mới; phù hợp beta |

Nguồn: [Apple Personal Team](https://developer.apple.com/help/account/basics/about-your-developer-account), [Apple membership pricing](https://developer.apple.com/programs/enroll/), [ad hoc provisioning](https://developer.apple.com/help/account/provisioning-profiles/create-an-ad-hoc-provisioning-profile/), [TestFlight](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/), [Apple hướng dẫn web app](https://support.apple.com/en-my/guide/iphone/iph42ab2f3a7/ios).

Khi làm native, kiểm tra chế độ build để dùng độc lập sau khi rút cáp/dừng debugger; không dùng kết quả debug qua máy tính để tuyên bố app đã chạy độc lập. Không gửi chứng chỉ/khoá ký riêng lên repository. Dữ liệu thật vẫn đồng bộ cloud; cài lại bản app không được đồng nghĩa xóa dữ liệu cloud.

Đề xuất hiện tại: dùng PWA cho nhu cầu hằng ngày, làm Flutter sau; thử bằng Personal Team trước khi cân nhắc phí membership. Chưa cài toolchain, mua membership, upload App Store Connect hay triển khai mobile trong giai đoạn này.

## Migration Đầu tư — 18/10/2026

Source `/investments` cần migration mới `202610180001_investments.sql` sau các migration hiện có. Chạy bằng kết nối migration/admin trên staging trước; runtime tiếp tục là `expense_api` với RLS. Sáu bảng mới không sửa dữ liệu module trước. Kiểm chứng cloud riêng: Auth thật, lưu/đọc lại trên hai phiên, mua/bán đối chiếu vốn và tiền ví, RLS hai owner, retry command ID và CSV/JSON. Bản triển khai này chỉ chuẩn bị migration và kiểm chứng local; không tự migrate/seed/reset cloud hoặc deploy.


## Bổ sung backup toàn tài khoản — 18/10/2026

Backup/import toàn tài khoản đã có trong source. Áp dụng migration biên nhận import sau các migration bốn module. `DATA_BACKUP_MAX_BYTES` mặc định 20 MiB; trước phát hành phải kiểm tra hosting/proxy nhận được mức này cộng 1 KiB envelope, hoặc hạ biến cấu hình theo giới hạn hạ tầng. Chưa xác minh truyền file trên cloud hoặc áp dụng migration mới trong lượt này. Xem [vận hành backup](features/backup.md#giới-hạn-và-triển-khai).


### Rà soát tải backup và Cài đặt — 18/10/2026

Thiếu migration `202610180002_data_imports.sql` chỉ khóa khôi phục, không khóa xuất khi đủ 28 bảng tài chính. Status trả `importReady:false`; giao diện báo rõ. Chưa áp dụng migration này trên database đang cấu hình trong lượt sửa lỗi; không tự đổi cấu hình hosting.


## Migration Fund — 19/10/2026

Áp dụng `supabase/migrations/202610190001_funds.sql` sau các migration cũ bằng SQL Editor/admin trước khi đưa source mới lên môi trường dùng thật. Runtime vẫn dùng `expense_api`, không cấp CREATE hoặc service role. Migration chỉ thêm bảng, không nạp dữ liệu. Thiếu bảng Fund, API báo `FUNDS_MIGRATION_REQUIRED`; full backup/status báo schema chưa sẵn sàng thay vì bỏ dữ liệu. Kiểm tra đăng nhập, RLS hai tài khoản, backup V2 và restore vào tài khoản thử nghiệm trống sau deployment.

## Migration logo phân loại — 20/10/2026

Áp dụng tiếp `supabase/migrations/202610190002_label_visuals.sql` một lần bằng SQL Editor/admin để lưu logo/icon phân loại. Khi thiếu riêng migration này, source mới vẫn đọc/lưu dữ liệu Chi tiêu không kèm metadata; lưu metadata trả `LABEL_VISUALS_MIGRATION_REQUIRED`. Đây là tương thích của repository Chi tiêu, không thay thế yêu cầu đủ migration của backup/import hoặc module khác. Không tự áp dụng migration hoặc đổi quyền runtime trong lượt chẩn đoán local này.

## Cấu hình Tổng quan — 29/10/2026

Trước khi dùng lưu bố cục widget, áp dụng migration `supabase/migrations/202610290001_overview_layouts.sql` theo quy trình migration của môi trường. Source không tự chạy migration cloud. Khi bảng chưa có, API bố cục trả `OVERVIEW_SCHEMA_REQUIRED`; Tổng quan vẫn đọc số liệu qua bố cục mặc định và hiển thị trạng thái chưa tải được cấu hình. Cấu hình widget dùng owner/RLS của ứng dụng và nằm ngoài backup tài chính; không cần chuyển dữ liệu tài chính hiện có.

### Giới hạn proxy cho khôi phục sau làm trống — 29/10/2026

Next proxy mặc định chỉ buffer 10 MB, thấp hơn giới hạn backup 20 MiB. `next.config.ts` đặt `experimental.proxyClientMaxBodySize` theo `DATA_BACKUP_MAX_BYTES` cộng 1 KiB envelope, cùng kiểm tra cấu hình hợp lệ. Kiểm thử request JSON hoàn chỉnh lớn hơn 10 MiB xác minh không bị cắt trước route local. Hosting/reverse proxy bên ngoài vẫn phải được kiểm tra độc lập trước phát hành; đây không phải bằng chứng upload/download cùng ngưỡng trên cloud.

### Lỗi `42P01: relation public.data_imports does not exist` khi áp dụng reset — 29/10/2026

Database chưa có bảng biên nhận import. Chạy **toàn bộ** `supabase/migrations/202610180002_data_imports.sql` trước, sau đó chạy **toàn bộ** `supabase/migrations/202610290002_financial_data_reset.sql` mới nhất. Không chỉ chạy câu CREATE TABLE riêng: migration biên nhận còn thiết lập RLS, grants và trigger bảo vệ. Hai migration chuẩn bị schema, không gọi hàm xóa và không xóa dữ liệu tài chính.

File reset hiện kiểm tra `data_imports` ngay đầu trước mọi DDL; nếu thiếu, trả `FINANCIAL_RESET_PREREQUISITE_MISSING` kèm tên migration phải chạy trước. Nếu một lần chạy cũ được thực hiện theo từng statement, kiểm tra đọc trước bằng `select to_regclass('public.data_imports'), to_regclass('public.data_generations'), to_regclass('public.data_resets'), to_regprocedure('public.reset_financial_data(uuid,uuid)');`. Nếu xuất hiện lỗi bảng đã tồn tại, cần kiểm tra trạng thái schema/biên nhận migration; không DROP bảng để chạy lại. Chưa thao tác database cloud trong lần sửa này.

### Lỗi `42501: must be able to SET ROLE financial_data_reset` — 29/10/2026

Migration trước thiếu quyền SET ROLE khi chuyển owner hàm. PostgreSQL 16+ tách ADMIN/SET/INHERIT; trên Supabase, `postgres` không phải superuser và membership ADMIN do bootstrap cấp có thể không cho SET ROLE. Xem [Supabase](https://supabase.com/kb/troubleshooting/cant-revoke-a-role-membership-granted-by-supabase_admin) và [ALTER FUNCTION](https://www.postgresql.org/docs/16/sql-alterfunction.html).

Chạy lại toàn bộ bản mới nhất `supabase/migrations/202610290002_financial_data_reset.sql` bằng kết nối migration/admin. File cấu hình ACL trước khi chuyển owner, cấp SET tạm cho đúng `current_user` nếu cần và thu hồi trong cùng DO block. PostgreSQL 16+ chỉ thay đổi grant do chính migration actor tạo; giữ ADMIN/INHERIT và grant bootstrap hiện có. Bản trước 16 dùng membership tạm tương ứng. Không cấp role reset cho runtime; không cấp superuser/BYPASSRLS, không tắt RLS/trigger và không DROP dữ liệu để sửa lỗi. Nếu đã chạy từng phần thay vì toàn file và gặp bảng đã tồn tại, cần kiểm tra schema trước khi tiếp tục.

### Forward repair cho Auth của role reset — 30/10/2026

Database đã có reset ngày 29/10 cần áp dụng `202610300001_reset_owner_claims.sql` bằng migration/admin. Role reset trên hosted Supabase có thể không truy cập schema Auth dù GRANT chạy không lỗi. Repair thay UID của luồng reset bằng helper đọc JWT context đã được backend xác minh, sửa policy/trigger/hàm theo đúng owner và giữ quyền giới hạn. Không cấp thêm Auth/schema/admin cho runtime; không tự thực hiện reset. Chi tiết và hướng kiểm tra ở [backup](features/backup.md#sửa-quyền-auth-khi-làm-trống--30102026). Source mới phân biệt lỗi quyền đã rollback với mất phản hồi không rõ kết quả. Sau migration đọc kiểm tra quyền/định nghĩa; thử reset chỉ trên tài khoản test hoặc qua thao tác xác nhận của chính người dùng.

## Migration Goals — 30/10/2026

Sau đầy đủ migration hiện có và 202610300001_reset_owner_claims.sql, áp 202610300002_goals.sql bằng kết nối migration/admin. File chỉ thêm cấu trúc và mở rộng reset, không seed hoặc làm trống. Sau áp kiểm RLS, đọc/preview/lưu và backup V3. Thiếu schema báo chưa sẵn sàng; áp cùng phiên bản source V3. Phiên làm việc này không áp cloud/deploy. Xem [Goals](features/goals.md).

## Đo tải dữ liệu — 04/11/2026

Các thay đổi [tối ưu tải](features/performance-2026-11-04.md) không cần migration/package. Khi cần chẩn đoán, bật `FINANCIAL_TIMING=1` ở môi trường được kiểm tra, đọc Server-Timing/X-DB-Statements và log duration/count, sau đó tắt. Đo cold/warm, Auth, connection, SQL và request tổng; xác minh region hosting gần DB trước khi đổi cấu hình. Chưa deploy hoặc xác minh hiệu năng online trong đợt này.

**Vùng chạy function — 22/12/2026.** `vercel.json` đặt `regions: ["sin1"]` để function chạy cùng vùng với Supabase (`ap-southeast-1`). Trước đó project dùng mặc định `iad1` (Washington), khiến mỗi câu SQL đi nửa vòng trái đất. Đổi vùng database thì phải đổi giá trị này; kiểm tra bằng header `x-vercel-id`. Xem [số đo](features/performance-2026-12-22.md).

### Bổ sung schema phân loại trên website — 05/11/2026

[SQL kiểm tra/bổ sung/xác minh](operations/label-visuals-repair.sql) hỗ trợ migration `202610190002_label_visuals.sql` chưa áp hoặc đã áp một phần. Chủ website chạy bằng quyền admin trên đúng project Supabase; DO block nguyên tử, không seed/reset hoặc nâng quyền runtime. Không tự chạy lại migration gốc khi constraint đã tồn tại. [Quy trình và đọc kết quả](features/feedback-2026-11-05.md#cập-nhật-database-website-bằng-sql-editor). Chưa áp cloud hoặc deploy trong đợt sửa này.

Xóa hũ chi tiêu cần `supabase/migrations/202611240001_expense_jar_delete.sql` (thêm cột `deleted boolean not null default false` vào `expense_jars`; chạy bằng kết nối migration/admin, không đổi quyền runtime, không xóa dữ liệu). Thiếu migration: đọc, báo cáo và backup vẫn hoạt động và coi mọi hũ là chưa xóa, lệnh xóa hũ trả `JAR_DELETE_MIGRATION_REQUIRED` (503) mà không đổi dữ liệu, và khôi phục bản sao lưu có hũ đã xóa báo `SCHEMA_NOT_READY`. Hoàn tác: chỉ bỏ cột sau khi đã xử lý các hũ đang `deleted = true`, vì bỏ cột sẽ làm chúng hiện lại cùng dữ liệu cũ. Chưa áp dụng cloud trong lần chỉnh này. Xem [Chi tiêu](features/expenses.md#xóa-hũ-sắp-xếp-lọc-nhiều-tiêu-chí-và-biểu-tượng--24112026).

Đánh dấu "đã bỏ hũ" cần `supabase/migrations/202611250001_expense_funded_mark.sql` (thêm cột nullable `funded boolean` vào `expense_month_inputs`; chạy bằng kết nối migration/admin, không đổi quyền runtime, không xóa dữ liệu). Thiếu migration: đọc, báo cáo và backup vẫn hoạt động và mọi tháng theo quy tắc mặc định (từ 11/2026 hũ chi tháng đang hoạt động hiển thị chưa bỏ hũ), lệnh `setJarFunded` trả `FUNDED_MIGRATION_REQUIRED` (503) mà không đổi dữ liệu, và khôi phục bản sao lưu có dấu đã đánh báo `SCHEMA_NOT_READY`. Hoàn tác: bỏ cột `funded`; các tháng đã đánh dấu quay về quy tắc mặc định nên số "Đã bỏ hũ"/"Thực chi" của các tháng từ 11/2026 sẽ trở về 0 cho đến khi đánh dấu lại, vì vậy nên xuất backup trước. Chưa áp dụng cloud trong lần chỉnh này. Xem [Chi tiêu](features/expenses.md#đánh-dấu-đã-bỏ-hũ-theo-từng-hũ--25112026).

Làm trống theo từng trang cần `supabase/migrations/202611240002_financial_data_reset_modules.sql`, áp **sau** `202610290002`, `202610300001` và `202610300002` bằng kết nối migration/admin (file kiểm tra tiền điều kiện, chạy lại được, giữ ACL role reset như các bản sửa trước). File thêm cột `data_resets.modules`, ràng buộc phạm vi và thay hàm `reset_financial_data` (giữ nguyên khóa, fingerprint, generation, đối soát trống). Thiếu migration: làm trống cả tài khoản vẫn hoạt động, chọn một số trang báo `RESET_MODULES_NOT_READY`. Hoàn tác: áp lại định nghĩa hàm trong `202610300002_goals.sql`, rồi bỏ ràng buộc `data_resets_modules_known` và cột `modules` khi không còn thao tác reset đang chờ. Chưa áp dụng cloud trong lần chỉnh này. Xem [backup](features/backup.md#làm-trống-theo-từng-trang--24112026).

Tự xóa tài khoản cần `supabase/migrations/202612260001_account_deletion.sql`, áp **sau** mọi tệp trước đó bằng kết nối migration/admin, và biến môi trường `ACCOUNT_DELETION` (trống: tắt; danh sách email; `all`). File chỉ thêm hai hàm, hai policy và vài quyền, không đổi dòng dữ liệu, chạy lại được. Thiếu migration hoặc thiếu biến: nút không hiện, API trả `ACCOUNT_DELETION_NOT_READY` (503). Hoàn tác: bỏ biến môi trường, rồi bỏ hai hàm nếu muốn. Chủ dự án báo đã áp trên cloud ngày 26/12/2026; chưa thử xóa thật. Xem [các bước bật](operations/account-deletion-rollout.md).

## Liên kết Quỹ – Tiết kiệm — 26/11/2026

Không cần migration hay cấu hình mới. Hoàn tác source: ngừng mọi nơi giữ liên kết trước; source cũ không hiểu `savings`/`linkHistory` (nơi giữ liên kết hiện số 0, bản sao lưu có liên kết, kể cả đã ngừng, không được source cũ chấp nhận), nên giữ source mới nếu cần xuất hoặc khôi phục dữ liệu đó. Chưa deploy hoặc kiểm chứng trên cloud trong đợt này.
