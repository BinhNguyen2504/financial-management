# Kiến trúc và công nghệ

**Hiện trạng 17/10/2026:** web Next.js có landing công khai, Auth email, API v1 cho Thu nhập/Chi tiêu/Tiết kiệm và migrations PostgreSQL/RLS. Các mô tả P0 và endpoint dự kiến bên dưới là nền định hướng lịch sử, không phải danh sách chức năng đang thiếu của ba module đã triển khai.

## Trang công khai và kiểm soát truy cập

- Root layout giữ font, token, user provider và PWA. Route group `(public)` chứa `/`, `/login` và `/privacy` (từ 25/12/2026); `(app)` giữ URL hiện có với sidebar, Privacy Mode và metadata noindex.
- Mỗi page ứng dụng await `pageAccess()` trước khi render. `pageSession()` xác minh qua Supabase `getUser`, chỉ cache trong một lượt render; không dựa vào cookie claim hoặc layout để cấp quyền.
- Proxy refresh cookie cho trang và API, đặt private/no-store. Chỉ request API có Authorization mới bỏ qua refresh cookie; API tự xác minh Bearer và owner/RLS.
- Phiên thiếu/hết hạn chuyển `/login?next=...`; whitelist route dùng chung với catalog, mặc định `/overview`. Auth gián đoạn hiện retry, không coi là logout. `/` luôn công khai.
- Trang `/` vẫn công khai nhưng proxy refresh cookie và đặt `private, no-store`; root layout dùng `pageSession()` xác minh user, chia sẻ kết quả qua React cache trong cùng request với page guards/public layout. `UserProvider` khởi tạo bằng user đã xác minh, không chứa access/refresh token và không gọi lại getUser ngay sau hydration khi đã có user. `LandingAudience`, `PublicShell`, CTA và menu dùng cùng trạng thái từ HTML đầu tiên. Lỗi Auth không redirect/chặn nội dung `/`; provider vẫn cho thử lại phía trình duyệt. Ảnh Open Graph, robots và sitemap không refresh Auth. Đây là phân loại trình bày; mỗi workspace/API vẫn xác minh quyền độc lập. `marketing-shell` chỉ áp cho khách ở `/`, không đổi preferences hoặc giao diện login.
- Landing preview là client component với dữ liệu mẫu cố định; không import workspace hoặc gọi API tài chính. Tài khoản công khai dùng user provider/menu hiện có, tách khỏi dữ liệu preview.
- Metadata chia sẻ có ảnh Open Graph sinh bằng Next ImageResponse. App và login noindex; service worker chỉ cache offline.html, PWA mở /overview sau xác thực.
- Catalog là nguồn module/status dùng chung; tài liệu và preview được rà soát cùng thay đổi theo AGENTS.md. Xem [đặc tả landing](features/landing.md).

**Module Chi tiêu đã có source:** Supabase SSR/Auth, API v1, Zod, Postgres.js và transaction/RLS; native form/dialog, biểu đồ HTML/SVG, Vitest/Playwright. Connection server dùng role expense_api và JWT claims theo owner đã xác minh. Chi tiết triển khai và khác biệt so với các công nghệ còn dự kiến bên dưới nằm ở [đặc tả Chi tiêu](features/expenses.md). Mức xác minh cloud theo từng module được ghi riêng trong [validation](07-validation.md); migration Tiết kiệm chưa áp dụng trên cloud.

## Quyết định chính

Dùng một codebase web và backend theo module, tránh tách microservice ở quy mô cá nhân. Tách nghiệp vụ tài chính khỏi framework; cung cấp HTTP API có phiên bản để PWA và iOS dùng chung. Stack bên dưới phân biệt công nghệ đã dùng trong source và những lựa chọn chỉ bổ sung khi cần.

```mermaid
flowchart TD
  Web[Web PWA - điện thoại và desktop] --> API[Next.js Route Handlers - API v1]
  IOS[Flutter iOS - Dart - giai đoạn sau] -.-> API
  Web --> Auth[Supabase Auth]
  IOS -.-> Auth
  API --> App[Application services - kiểm quyền và điều phối]
  App --> Domain[Domain - tính toán thuần TypeScript]
  App --> Repo[Repository - dùng danh tính người dùng]
  Repo --> DB[(PostgreSQL - RLS và ràng buộc)]
  Job[Job định kỳ có idempotency] -.-> App
  DB --> Report[Truy vấn báo cáo và snapshot định giá]
  Report --> API
```

## Stack theo nhu cầu

| Lớp | Công nghệ | Lý do chọn | Trạng thái |
| --- | --- | --- | --- |
| Runtime | Node 22 LTS, npm + lockfile | Có runtime phù hợp sẵn trên máy; kiểm tra nhất quán local/CI/cloud | Đã dùng local |
| Web và API | Next.js App Router + React + TypeScript strict | Routing, rendering và HTTP API trong cùng source; dễ triển khai và tách service về sau | Đã triển khai landing, Auth và ba module |
| Styling | Tailwind CSS 4 + CSS semantic tokens | Giao diện responsive, theme và tái sử dụng style | Đã cài; shell dùng CSS tokens |
| Components | shadcn/ui, bổ sung khi có dialog/form/table thực tế | Sở hữu source component và chuẩn hóa hành vi truy cập | Chưa cài |
| Icon | Lucide React | Cùng một bộ SVG có nhãn đi kèm | Đã dùng |
| Forms | Native form/dialog + Zod | Schema kiểm tra client/server; chưa cần React Hook Form | Đã dùng |
| Biểu đồ/bảng | HTML/SVG và bảng có accessibility | Tương tác bàn phím, bảng thay thế, ít dependency | Đã dùng; Recharts/TanStack chưa cần |
| Số học | BigInt; số lượng vàng có scale cố định | Tránh mất chính xác từ float; API dùng decimal string | Đã triển khai |
| Database | PostgreSQL, Postgres.js và SQL migrations | Transaction, RLS và role expense_api | Source/local đã có; cloud theo module |
| Auth | Supabase Auth + `@supabase/ssr` cho web | Mã email 8 số, cookie refresh, page/API verification | Đã triển khai |
| Client dữ liệu | HTTP API v1 cho tài chính; Supabase SDK cho Auth | Server xác minh owner và áp RLS | Đã dùng |
| PWA | Manifest của Next.js + service worker giới hạn phạm vi | Bắt đầu nhẹ, offline fallback; hàng đợi offline bổ sung sau | Nền PWA đã dựng |
| Kiểm thử | Vitest, DB integration/RLS, Playwright | Kiểm công thức, transaction, quyền và tác vụ nhiều thiết bị | Unit, DB integration/RLS và browser local đã có |
| Deploy | Vercel + Supabase managed | Hạn chế việc tự vận hành server; preview riêng với production | Mới là kế hoạch |

Khóa phiên bản thực tế trong `package-lock.json`. Dùng TypeScript 5.9 cho bộ khung hiện tại; không tự động chuyển major theo npm latest. Các dependency chưa cần thiết được để ở trạng thái dự kiến.

## Ranh giới source khi mở rộng

Refactor 28/10/2026 giữ kiến trúc phân lớp và mọi HTTP/schema hiện có. Năm editor tách config, dựng action, hook điều phối, trường nhập và preview; workspace tách hook dữ liệu khỏi JSX. Validation/Clock/ngày/tiền dùng primitive trung lập; CSV có bản dịch nằm ở `i18n/report-exports`. Tiết kiệm/Đầu tư tách model, replay và command nhưng giữ entrypoint engine. Fingerprint command giữ thuật toán cũ; fingerprint backup độc lập. HTTP transport và thiết lập transaction/RLS dùng chung qua adapter của từng module, giữ thông báo, lỗi, kiểm migration và thứ tự khóa. Native dialog nằm ở components, alias ExpenseModal vẫn tương thích. Các phần của stylesheet experience được import theo thứ tự cascade cũ.

Lint, kiểm tra import/cycle/client-server và định dạng là một phần của `npm run check` trong local/CI. Hướng dẫn trách nhiệm từng lớp, cấu trúc editor, ngoại lệ vòng đời và checklist thêm module nằm trong [bảo trì source](11-source-maintenance.md). Bằng chứng local theo đợt nằm trong [validation](07-validation.md); refactor không áp migration, đổi dữ liệu hoặc xác minh deployment.

Tiết kiệm có `ledger-tables.tsx` (27/10/2026) dùng chung bảng giao dịch tháng và giao dịch nguồn báo cáo; workspace truyền giao dịch đã lọc cùng effects tương ứng. Bảng danh mục tra rule theo tháng đang xem, tên danh mục giao dịch tra theo ngày giao dịch. `ColumnTable` giữ cấu hình cột riêng trên trình duyệt, CSS container query chọn bố cục theo vùng nội dung. Không thêm request, thay đổi domain/schema hay quyền truy cập cho thay đổi bố cục này.

Ngày 05/11/2026, `savings/history.tsx` nhận audit của toàn bộ sổ từ workspace và trình bày thành dòng thời gian qua `AnimatedDetails` dùng disclosure native. Thời gian tiếp tục dùng formatter giờ Việt Nam; lý do lấy nguyên nội dung đã ghi. Không đọc thêm API, không thay domain/persistence hoặc bộ lọc giao dịch.

Spacing workspace (04/11/2026) được giới hạn trong `.app-shell` tại `styles/experience/workspace-spacing.css`, nhập sau `workspace-comfort.css`. `FilterOptions` sở hữu khoảng cách ngoài; các trang grid sở hữu gap thay vì cộng lề từ heading/hướng dẫn. Quy tắc nhãn/số thống kê và ẩn trigger mobile có độ ưu tiên đủ để giữ nguyên sau khi stylesheet module được tải. Không thay component state, API hay dữ liệu preview. Xem [phạm vi và kiểm chứng](features/workspace-spacing-2026-11-04.md).

- `src/app`: route web và `/api/v1`, chỉ chuyển request/response, không chứa công thức tài chính trong JSX.
- `src/features/<feature>`: component, form và view model của mỗi module.
- `src/domain`: kiểu và hàm thuần phía TypeScript; không import React/Next/Supabase/browser. Flutter sử dụng kết quả qua API, không import TypeScript trực tiếp.
- `src/application`: use case như `recordExpense`, `transferFunds`, `executeTrade`, kiểm quyền, idempotency và transaction boundary.
- `src/server`: session, repository và adapter DB; chỉ server được import.
- `supabase/migrations`: SQL có phiên bản, RLS, constraints và RPC nguyên tử.
- `tests`: bổ sung theo nghiệp vụ; dữ liệu giả, không dùng tài chính thật.

Trang `[module]` giữ bản đồ phạm vi cho module chưa triển khai; vẫn yêu cầu đăng nhập. Thu nhập, Chi tiêu và Tiết kiệm có route, domain, API và migrations riêng; quy tắc module còn lại tiếp tục được làm rõ theo đặc tả.

## Ghi dữ liệu và API cho iOS

Đề xuất `/api/v1/accounts`, `/transactions`, `/budgets`, `/trades`, `/valuations` và `/imports`. Đây là các hợp đồng mở rộng dự kiến. Hiện đã có `/api/v1/income`, `/api/v1/expenses`, `/api/v1/savings`, `/api/v1/investments`, `/api/v1/funds`, `/api/v1/goals` và `/api/v1/reports`; các module có preview/commands, báo cáo tùy module. Viết OpenAPI/schema request-response trước khi app iOS dùng API.

Web dùng session cookie được xác minh phía server; native về sau dùng bearer access token đã kiểm chứng issuer/audience/expiry. Không tin `owner_id` từ request. Mọi use case lấy chủ sở hữu từ danh tính đã xác thực, kiểm quan hệ tài khoản/tài sản thuộc cùng chủ.

Lệnh thay đổi tiền có idempotency key, payload fingerprint và version. Gửi lại cùng key/cùng payload trả lại kết quả cũ; cùng key/khác payload báo xung đột. Ghi nhiều bảng phải đi qua **một DB transaction/RPC**; không gọi nhiều request Supabase độc lập rồi hy vọng tất cả cùng thành công. Không dùng service-role key cho request tài chính thông thường.

React Server Components có thể đọc trực tiếp qua application service khi đã kiểm quyền. Server Actions nếu dùng chỉ là adapter mỏng; các nghiệp vụ cần cho iOS luôn có API HTTP tương ứng. Không để iOS phụ thuộc giao thức Server Actions của web.

## Đồng bộ

P1: server là nguồn dữ liệu chuẩn; sau lệnh thành công thì refetch. Thiết bị khác cập nhật khi mở lại trang và refresh. Tổng quan/Chi tiêu/Thu nhập cập nhật ngầm khi quay lại foreground nếu lần tải thành công đã qua 60 giây; có mạng trở lại hoặc đổi ngày Asia/Ho_Chi_Minh được kiểm tra sớm hơn, với khoảng cách tối thiểu 5 giây giữa các lần tải tự động. Các sự kiện focus/visibilitychange/online dùng chung bộ điều phối riêng cho mỗi view, không tải trùng khi còn request. Lưu, thử lại, đổi năm Thu nhập và timer qua ngày vẫn đọc server ngay; nếu cần cập nhật tức thời, thêm Realtime có lọc quyền. Không coi việc bật Realtime là đã giải quyết xung đột.

P5: bản nháp/offline command có UUID, trạng thái chờ/đã gửi/thất bại, retry có idempotency; version ngăn ghi đè sửa đổi trên thiết bị khác. Xung đột phải cho người dùng chọn hoặc sửa lại, không âm thầm last-write-wins với tiền. Xóa cache dữ liệu riêng khi đăng xuất; xử lý cả khi token hết hạn, thiết bị offline hoặc người dùng đổi tài khoản.

## Hướng app iOS

Theo định hướng bổ sung ngày 15/10/2026: **dùng Flutter/Dart cho app iOS cá nhân**, không đặt mục tiêu phát hành App Store. Flutter là client riêng, dùng cùng HTTP API, Supabase Auth và database với web. Supabase có [SDK Flutter/Dart chính thức](https://supabase.com/docs/reference/dart/introduction).

Điểm cần điều chỉnh so với đề xuất React Native ban đầu: Flutter không dùng lại trực tiếp React components, TypeScript domain hoặc TypeScript API client. Phép tính tài chính và kiểm quyền được thực hiện tập trung trên backend; web/Flutter gọi API và hiển thị kết quả. Dart có model, form và client riêng; tiền/số lượng tiếp tục truyền bằng decimal string, không chuyển tiền sang double để tính.

Hợp đồng dùng chung là OpenAPI/JSON Schema và các kịch bản đầu vào/kết quả mong muốn; có thể sinh Dart client và TypeScript client từ cùng đặc tả. Kiểm tra đầu vào trên client giúp nhập liệu, nhưng server luôn xác thực và tính lại. Offline queue có triển khai riêng cho từng nền tảng, dùng chung quy tắc idempotency/version.

Khi bắt đầu native mới cân nhắc cấu trúc `apps/web`, `apps/mobile` (Flutter), `packages/api-contract`, và phần domain backend. Flutter dùng pub và Flutter toolchain riêng; không giả định npm build sẽ build luôn app iOS. Hiện giữ một app web gọn, chưa cài Flutter/Xcode hoặc tạo app mobile.

Để cài trực tiếp lên iPhone, cần Mac + Xcode, signing và thiết bị thật theo [Flutter iOS setup](https://docs.flutter.dev/platform-integration/ios/setup). Personal Team miễn phí cần ký/cài lại khi provisioning profile hết hạn sau 7 ngày; Developer Program trả phí hỗ trợ thêm cách phân phối. Các phương án và giới hạn được ghi trong [Deploy — cài trên iPhone](05-deployment.md#cài-trên-iphone-cá-nhân).

## Lựa chọn khác

| Phương án | Khi phù hợp | Đánh đổi |
| --- | --- | --- |
| Vite/React + API backend riêng | Đã có backend hoặc cần hai vòng release độc lập | Cần vận hành và cấu hình thêm một dịch vụ |
| Next.js + Postgres tự host | Người dùng ưu tiên quản trị hạ tầng | Tự lo TLS, cập nhật, Auth, backup, monitoring |
| IndexedDB/local-only | Chỉ một máy, ưu tiên dữ liệu không rời thiết bị | Không phù hợp lựa chọn cloud/đồng bộ đã xác nhận |

## Tài liệu kỹ thuật đã đối chiếu

- [Next.js installation](https://nextjs.org/docs/app/getting-started/installation): App Router, TypeScript và yêu cầu runtime.
- [Next.js PWA](https://nextjs.org/docs/app/guides/progressive-web-apps): manifest và service worker; đây là nền cho PWA trong source.
- [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/nextjs): cấu hình client/server cho session web khi triển khai Auth.
- [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security): kiểm soát truy cập trong PostgreSQL, cần kết hợp grants/policies và kiểm thử.
- [PostgreSQL numeric types](https://www.postgresql.org/docs/current/datatype-numeric.html): dùng kiểu số chính xác cho tiền/số lượng theo schema.
- [shadcn/ui với Next.js](https://ui.shadcn.com/docs/installation/next): hướng tích hợp component khi bắt đầu form/dialog.

## Đầu tư — 18/10/2026

Đầu tư có domain/application/repository/API/UI riêng, theo tổng danh mục VND. Từ 02/11/2026, mỗi ví có parentCategoryId thuộc một danh mục; tạo danh mục và ví mặc định nguyên tử. Projection portfolios cộng ví vào tổng từng danh mục, còn raw positions dùng cho tổng module và tương thích liên kết Mục tiêu cũ. Từ 05/11/2026, nguồn Mục tiêu mới dùng một portfolio gồm tài sản và toàn bộ ví thuộc danh mục; xem đặc tả Goals về scope và phần chia tương thích. Lãi/lỗ UI chỉ tính tài sản còn giữ. Dùng lại cơ chế Auth, RLS, preview, advisory lock, version và idempotency của các module hiện có; không dùng engine vàng/sổ tiền gửi cho danh mục tổng tiền. Mua/bán là một command cập nhật vốn, định giá và ví trong cùng transaction. Sáu bảng mới giữ metadata có ngày, revisions giao dịch/định giá, audit và command; không có tháng chốt. Trang await kiểm tra truy cập server. Chi tiết [Đầu tư](features/investments.md).

Không tự nối số dư với các module khác hoặc tạo báo cáo tài sản ròng toàn ứng dụng. Migration cloud và kiểm chứng thiết bị thật là bước riêng.


## Bổ sung backup toàn tài khoản — 18/10/2026

API `/api/v1/data` và repository riêng đọc snapshot nhất quán, dùng runtime RLS hiện có. Import khóa bốn module theo thứ tự cố định, kiểm tra tài khoản trống sau khóa, ghi và đối soát trong một transaction kèm biên nhận idempotency. Hồ sơ Auth cập nhật riêng sau commit; xem [backup](features/backup.md).


### Rà soát tải backup và Cài đặt — 18/10/2026

Tách readiness của dữ liệu tài chính khỏi readiness của biên nhận import: export/status không đòi `data_imports`, status thêm `importReady`; chỉ import đòi migration biên nhận. Không giảm kiểm tra đầy đủ 28 bảng hoặc RLS. Xem đặc tả backup.


## Quỹ an toàn — 19/10/2026

Fund dùng domain/application/repository/API riêng tại `/api/v1/funds`; page chờ `pageAccess`. Command version/idempotency, RLS owner, lịch sử append-only. Đọc nguồn Chi tiêu trong cùng transaction và khóa Expenses → Fund. Từ 26/11/2026 Fund đọc thêm sổ Tiết kiệm để tính nơi giữ liên kết (`domain/funds/savings-sources.ts`), còn lệnh Tiết kiệm đọc sổ Fund để cảnh báo (`domain/funds/savings-impact.ts`) và khóa Savings → Fund; không module nào ghi vào sổ của module kia. GET không khởi tạo dữ liệu. Client refetch khi foreground bằng helper hiện tại; không lưu tài chính trên thiết bị.

Tinh chỉnh 30/10/2026: `features/funds/history.tsx` trình bày audit chung, snapshot cấu hình và giao dịch trước/sau; `details.tsx` tái sử dụng cùng lịch sử/nơi giữ cho cả ba quỹ. Ledger dùng container query theo chiều rộng thực để căn cột trong trang và dialog. Cấu hình nguồn có fieldset hũ riêng, giữ logic áp dụng snapshot/xem trước hiện có; không đổi API, schema hay biên truy cập. Catalog và Help preview vi/en làm rõ nguồn đã xác nhận, dữ liệu preview tiếp tục cố định.

## Thành phần trải nghiệm dùng chung — 19/10/2026

Theme được áp dụng bằng script cố định trước first paint và đồng bộ qua storage/media events; HTML suppressHydrationWarning chỉ giới hạn ở thuộc tính root được script quản lý. Sidebar và cột bảng dùng storage chỉ cho UI preferences, không lưu bản nháp hay số tiền. Tooltip dùng chung giữ key điểm được chọn, format từ dữ liệu hiện hành để tránh lộ tiền sau toggle. Metadata logo dùng cột nullable riêng với RLS/command/version hiện có; xem [quy chuẩn](features/interface-feedback-2026-10-19.md).

## Tương thích schema logo Chi tiêu — 20/10/2026

Repository Chi tiêu đọc `brand_key`/`icon_key` bằng `to_jsonb` của hàng để cột metadata còn thiếu trở thành null. Khi lưu có phân loại, kiểm tra đủ hai cột qua `information_schema.columns` trong cùng transaction: schema cũ lưu các trường cũ; yêu cầu metadata khác null trả `LABEL_VISUALS_MIGRATION_REQUIRED` trước mọi ghi. Không nuốt lỗi SQL khác, không tự migrate, không đổi RLS/version/idempotency. Adapter dùng chung cho nguồn Fund hưởng cùng khả năng đọc tương thích; backup/import vẫn có yêu cầu schema riêng.

Bổ sung 29/10/2026: repository backup cũng đọc hai cột tùy chọn qua `to_jsonb`, giữ snapshot repeatable-read/read-only và đầy đủ 35 bảng của V2. Import kiểm tra từng cột trong transaction sau khóa/kiểm tra đích trống; bỏ cột còn thiếu chỉ khi giá trị của tất cả nhãn là null. Metadata khác null trên cột chưa tồn tại bị từ chối bằng `SCHEMA_NOT_READY` trước mọi INSERT; đối soát read-back và biên nhận vẫn giữ nguyên. Không tự chạy DDL hoặc mở rộng fallback sang trường nghiệp vụ.

## Help theo trang — 20/10/2026

`src/features/help/` quản lý nội dung TypeScript, registry và controller `openHelp(pageId, sectionId?)`. Registry lấy tên/trạng thái từ catalog, thêm Hồ sơ; controller nằm bên trong SessionBoundary. Nội dung tải bằng dynamic import khi mở, có trạng thái tải/lỗi/thử lại, không gọi API tài chính. Route đổi hoặc session boundary gỡ nội dung sẽ đóng Help. Không thêm API, schema, migration hoặc lưu trạng thái Help vào storage.

Help dùng biến thể `help` của dialog chung, giữ cùng stack/inert, khóa cuộn và phục hồi focus khi mở trên form/dialog con. Trang private vẫn tự await pageAccess; public preview chỉ dùng nội dung minh họa cố định độc lập. Xem [đặc tả Help](features/help.md).


### Tinh chỉnh trình đọc Help — 20/10/2026

`HelpPageTitle` gắn nút theo pathname cạnh h1 của từng workspace và trang planned; không phụ thuộc tải dữ liệu nghiệp vụ. `HelpText` chỉ xử lý dấu nhấn biên tập thành React strong, giữ escape mặc định. Biến thể Help của ExpenseModal trì hoãn unmount khi đóng đến animationend hoặc timeout 300ms, dọn timer khi đổi route/unmount; các dialog khác giữ hành vi hiện có.

## Chủ đề độc lập với chế độ hiển thị — 21/10/2026

Danh sách `visualThemeKeys` dùng chung cho bộ chọn, kiểm tra giá trị và script trước paint; cấu hình `visualThemes` định nghĩa `VisualTheme = forest | water | gold | fire | earth`, màu thanh trình duyệt và lời dẫn. `fm-visual-theme` điều khiển `data-visual-theme`; `fm-theme` vẫn giữ light/dark/system để tương thích. PreferenceSync đọc snapshot hiện tại khi hydrate, script parser áp dụng lựa chọn trước lần vẽ đầu. CSS chọn các nhánh SVG/text cùng markup server/client, không remount workspace hay gọi API. Metadata theme-color do React quản lý; system mode dùng media theo color-scheme.

Tùy chọn lưu theo origin trình duyệt, dùng storage event để cập nhật các tab và sự kiện nội bộ cho cùng tab. Storage bị chặn thì giữ trong bộ nhớ phiên của tab. Không thêm cookie, API, migration hay dữ liệu vào backup. Offline HTML độc lập đọc cùng hai khóa; service worker v6 chỉ cache trang này, không cache tài khoản/API. Manifest và biểu tượng cài đặt giữ nhận diện thương hiệu cố định. Xem [themes](features/themes.md).

## Popover chọn cột — 21/10/2026

`ColumnPicker` dùng Popover API (`popover="auto"`, invoker `popoverTarget`) để giữ DOM trong đúng dialog/section mà vẫn nằm trên top layer, tránh clipping bởi overflow của bảng. Tọa độ fixed được tính theo nút mở, giới hạn viewport và cập nhật khi scroll/resize; danh sách bên trong có vùng cuộn riêng. Không portal sang body ngoài dialog đang modal. Trạng thái cột vẫn dùng `usePreference`; `ColumnTable.showColumnPicker=false` cho phép đặt nút bên ngoài bảng mà giữ cùng cơ chế lọc header/body/footer. Escape được xử lý ở popover để không lan sang dialog cha.

## Locale trong app — 22/10/2026

Layout app đọc cookie `fm-locale` bằng async `cookies()` và cung cấp cho `LocaleProvider`; từng page vẫn await kiểm tra quyền server. UI là `AppShell` client và các workspace giữ state qua context. Từ điển TypeScript tách module, có namespace; Help tiếng Anh tải khi mở. Formatter/parser nhận locale, giữ tiền nguyên/số lượng dạng chuẩn. API lỗi thêm metadata dịch tương thích; CSV nhận `locale`, JSON/backup không đổi. Không thêm bảng hoặc migration. Xem [ngôn ngữ và logo](features/localization.md).

## Vùng cuộn bảng và thanh tab — 23/10/2026

`ColumnTable` sở hữu `.column-table-scroll` nằm cạnh toolbar, nhận `scrollClassName` và `scrollLabel`; fallback nhãn lấy từ caption hoặc chuỗi Bảng dữ liệu đã dịch. Props của table và khóa `tableId` vẫn giữ nguyên. Các khung module chỉ giữ trình bày, không tạo thêm scroller. `ScrollTabs` giữ semantics của div/nav, dùng MutationObserver/ResizeObserver để đưa mục được chọn vào vùng nhìn thấy bằng cuộn ngang nội bộ, ưu tiên nút đang focus khi điều hướng bàn phím và cập nhật theo kích thước các nhãn sau đổi ngôn ngữ. Không sửa API tài chính hay schema. Xem [quy chuẩn UI](features/ui-feedback.md).

### Đăng nhập email OTP — 27/10/2026

Luồng email → mã 8 số → verifyOtp tạo phiên, mục tiêu thời hạn 1.800 giây; Supabase thực thi thời hạn/rate limit, UI chờ gửi lại 60 giây. Callback PKCE giữ cho link cũ. Không đổi API tài chính/schema/chính sách đăng ký; server page guard và RLS giữ nguyên. Template cloud phải dùng Token cho cả login và signup hiện có. Xem [đặc tả OTP](features/email-otp.md); cấu hình cloud và email thật cần nghiệm thu riêng.

### SEO công khai — 27/10/2026

`src/lib/seo.ts` đọc cấu hình server và dùng tóm tắt sản phẩm từ catalog để tạo metadata/JSON-LD cho trang chủ. Root layout mặc định noindex; riêng `/` có thể override khi `SEO_INDEXABLE=true`, origin HTTPS công khai hợp lệ và môi trường production phù hợp. Không dùng request Host để suy ra canonical; không ảnh hưởng `publicOrigin`/same-origin của Auth/API. Canonical chỉ thuộc homepage, không kế thừa sang login hoặc workspace.

Robots/sitemap là metadata route tĩnh của Next.js, dùng cùng điều kiện index với HTML và cần build lại sau đổi môi trường. Proxy trả qua hai endpoint trước bước refresh Auth. Sitemap chỉ liệt kê `/`; robots không chặn HTML/tài nguyên render để crawler đọc noindex. Server page guard và RLS vẫn chịu trách nhiệm bảo vệ tài khoản. Xem [đặc tả landing](features/landing.md#seo-trang-giới-thiệu--27102026).

UI OTP dùng 8 input có nhãn truy cập riêng, giữ từng vị trí khi xóa/sửa. Thao tác hoàn thành truyền trực tiếp chuỗi mã mới cho verifyOtp để tránh state React chưa cập nhật; khóa request đồng bộ chặn xác nhận trùng khi auto-submit/Enter/paste trùng nhau. Không xác nhận bằng effect theo state để tránh vòng lặp sau lỗi.


## Ngôn ngữ trang công khai — 27/10/2026

Layout công khai đọc `serverLocaleState()`, bọc một `LocaleProvider` và `ToastProvider` quanh `PublicChrome`; trang login dùng provider này thay cho provider riêng. Hai landing và preview là client components được SSR theo cookie, đổi ngôn ngữ bằng context và giữ state. Root HTML đọc locale server; provider cập nhật document lang/title phía client. SEO helpers nhận locale tùy chọn, mặc định vi, giữ canonical và indexing gate. Không đổi API, schema hoặc kiểm tra quyền server.

## Ghi dữ liệu thay đổi — 28/10/2026

Năm repository Chi tiêu, Thu nhập, Tiết kiệm, Đầu tư và Quỹ lưu snapshot độc lập sau `read()` trong transaction. `changedRecords` so sánh theo khóa ổn định và nội dung để chỉ upsert dòng mới/đã sửa; không giữ snapshot giữa request hoặc giữa owner. Các vòng ghi revision/giá/chốt/configuration cũ được bỏ qua, vẫn giữ toàn bộ dữ liệu khi tính nghiệp vụ. Chi tiêu chỉ kiểm migration metadata khi thực sự ghi phân loại; chỉ đối soát xóa phân loại khi danh sách bị bỏ mục. Khóa owner, version, RLS, rollback và idempotency giữ nguyên. GET vẫn đọc sổ đầy đủ; không có cache tài chính dùng chung. Xem [rà soát](features/expense-feedback-2026-10-28.md).


## Thành phần phản hồi dùng chung — 28/10/2026

`RequiredFieldsNote` tập trung chú thích bắt buộc và bản dịch cho đăng nhập, hồ sơ cùng năm editor. `ToastProvider` giữ success/error/warning và vị trí trong dialog đang hoạt động; `ToastViewport` có vùng riêng giữa header và body của native dialog; trình bày icon, tiêu đề, nội dung và trạng thái đọc để tạm dừng timeout thành công. CSS dùng token theme hiện có, không thêm thư viện hoặc thay đổi API/quy tắc ghi dữ liệu.


## Emoji Chi tiêu và danh sách phân loại — 28/10/2026

`isJarEmoji` dùng Unicode RGI để kiểm tra một emoji đơn hoặc ghép, loại văn bản/nhiều emoji và modifier đứng riêng. `jarEmojiSchema` dùng chung cho command và backup rules/snapshot; `JarEmoji` là chuỗi được kiểm tra ở ranh giới, bộ gợi ý không còn là enum giới hạn dữ liệu. Metadata tiếp tục lưu JSONB theo tháng, không thay tính tiền và không cần migration. `DialogList.renderItem` thêm cách trình bày danh sách gọn, tái dùng tìm kiếm/phân trang và giữ nguyên đường render bảng mặc định. Logo thương hiệu mở rộng vẫn là asset tĩnh cùng provenance, không gọi ngân hàng.

## Thành phần trải nghiệm dùng chung — 28/10/2026

MonthYearSelect sở hữu trình bày kỳ YYYY-MM, MobileNavigation sở hữu đóng menu, Modal sở hữu dialog stack và vùng hiển thị. Typography dùng token rem theo vai trò; lỗi hạ tầng được chuyển thành nội dung phổ thông ở client, giữ hợp đồng HTTP. Xem [quy tắc và phạm vi](features/usability-consistency-2026-10-28.md).


## Responsive và nội dung phổ thông — 29/10/2026

`AnimatedDetails` là client primitive dùng DOM native, chỉ bổ sung chuyển động; không thay ranh giới server/Auth hoặc API. Preview mobile dùng CSS responsive và trạng thái minh họa hiện có. Xem [quy tắc và kiểm chứng](features/responsive-disclosures-2026-10-29.md).

## Tổng quan đa module — 29/10/2026

Feature Tổng quan riêng thay route sử dụng ExpenseOverview. GET `/api/v1/overview` dùng application readers/domain summaries, chỉ trả DTO các nguồn cần dùng, lỗi nguồn độc lập, private/no-store. GET/PUT `/api/v1/overview/layout` dùng `overview_layouts`, FORCE RLS, khóa owner và revision để tránh ghi đè. Config display nằm ngoài backup tài chính và account emptiness. Giữ pageAccess và Auth/origin hiện có. Đọc nguồn độc lập, không cam kết snapshot toàn ứng dụng. Xem [đặc tả](features/overview.md).

### Đọc Tổng quan gọn — 29/10/2026

GET `/api/v1/overview` trả bố cục tài khoản cùng DTO số liệu. Không có tham số widget thì dùng bố cục đã lưu; tham số widget chỉ thay phạm vi dữ liệu khi xem thử. Adapter projection riêng dùng SELECT JSON theo nguồn, owner transaction/RLS, không đọc audit/command hoặc lấy bản sao cho ghi. Chi tiêu chỉ dựng tháng cần xem, Quỹ chia sẻ projection cấu hình hũ; Tiết kiệm tránh replay hai lần cho cùng ngày. API và UI dùng chung resolver nguồn đang hiển thị. Giữ các reader dùng cho lệnh, backup và màn hình module. Không thêm migration, cache dùng chung hoặc snapshot liên module. [Đặc tả](features/overview.md).

### Financial reset — 29/10/2026

Luồng reset là thao tác riêng có snapshot backup và xác nhận; SQL function thuộc role NOLOGIN giới hạn DELETE/RLS theo owner, giữ nguyên trigger bảo vệ ngoài reset. Transaction khóa đủ 5 module, fingerprint snapshot chống xóa dữ liệu chưa backup, đối soát trống và receipt idempotency. `data_generations` ngăn request trước reset ghi lại dữ liệu: metadata view và header HTTP ngoài schema/domain command, kiểm tra trong repository sau khóa và trước lookup command. Import receipts thêm generation; JSON backup V1/V2 không đổi. Xem [backup](features/backup.md) cho API, migration và giới hạn.

### Owner context của reset — 30/10/2026

Role definer của reset không cần quyền Auth schema. `financial_request_owner()` lấy UUID từ JWT context đã được server xác minh trong session expense_api; policy và trigger của riêng reset dùng cùng helper. Đây là thay thế cho `auth.uid()` dưới custom role trên hosted Supabase, không nới quyền hoặc bỏ RLS. Migration forward `202610300001_reset_owner_claims.sql` cập nhật hàm theo owner và bảo toàn grant bootstrap/actor. SQLSTATE 42501 trong transaction reset được xác định đã rollback; lỗi transport vẫn có kết quả chưa rõ và retry theo receipt.

## Goals — 30/10/2026

Bổ sung domain → application → repository → workspace. Đọc nguồn server trong transaction, khóa Expenses → Savings → Investments → Funds → Goals. Kiểm phiên bản Goals, nguồn liên quan và data generation; GET không ghi. API theo Auth/Origin/no-store chung. V3 backup/restore/reset bao gồm sáu bảng Goals; V1/V2 giữ wire shape gốc. Xem [Goals](features/goals.md).

## Nhóm thao tác dùng chung — 02/11/2026

`Modal` sở hữu `.dialog-footer-actions`; `footer: ReactNode` giữ nguyên, caller truyền nút/fragment. CSS token 8/12/16/24px dùng chung với trạng thái trống/lỗi qua `action-layout.css`; cột icon Quỹ 96px giữ 8px. Footer xử lý focus chuột bằng `focusPointerControl`, mobile xuống dòng theo thứ tự DOM; body vẫn cuộn độc lập. Không đổi API/schema. Xem [quy tắc và phạm vi](features/action-layout-2026-11-02.md).

Help giới hạn nút giải thích theo chiều rộng vùng chứa. Header mobile có thể xuống hàng khi chữ lớn; popover tài khoản neo vào header và giới hạn chiều cao theo viewport. Kiểm thử hình học bao gồm cả nội dung nhãn, vùng bấm và menu mở.

## Select dùng chung — 02/11/2026

`styles/experience/form-controls.css`, nhập cuối trong `experience.css`, sở hữu appearance, box sizing, font, khe mũi tên và chiều cao tối thiểu cho select một lựa chọn trong app/dialog. Độ ưu tiên đủ cao để background/font shorthand của route không ghi đè sau client navigation. Select Năm/Tháng dùng biến `--select-padding-inline-end` cho kích thước gọn; bộ chọn ngôn ngữ public giữ chevron riêng. Multiple/listbox không nhận reset; forced colors trả về appearance native. Không thêm component JS hoặc thay hợp đồng API. Xem [quy tắc control](features/select-controls-2026-11-02.md).


## Báo cáo chung — 02/11/2026

`/reports` có server pageAccess và API private/no-store. Report domain dựng chỉ số, bảng và nguồn đối chiếu từ các bộ tính hiện có; application chỉ phụ thuộc domain và giao diện repository. Repository PostgreSQL dùng một transaction `REPEATABLE READ READ ONLY`, set owner/RLS và savepoint từng module; không lấy audit/command, không khóa ghi hoặc khởi tạo sổ. Chỉ đọc module cần cho tab, dùng lại nguồn đã đọc cho Mục tiêu. Không có migration mới.

`GET /api/v1/reports` nhận tab, period=month|quarter|year, year, month (quý lấy từ tháng). Trả kỳ/asOf, kỳ trước đầy đủ, generatedAt, phiên bản nguồn/generation, trạng thái module, warnings, metrics và tables. `GET /api/v1/reports/details` nhận thêm metric, versions và page; 20 dòng/trang, trả 409 REPORT_CHANGED nếu nguồn đổi. Không nhận owner từ client. Client bỏ phản hồi cũ khi đổi kỳ/tài khoản; CSV dùng chính response đang hiển thị. Không lưu số liệu trên trình duyệt. Xem [đặc tả](features/reports.md).

Từ 28/11/2026, tab Tổng hợp có thêm `Report.overview` (tài sản đã ghi nhận và bốn chỉ số sức khỏe). `domain/reports/build.ts` trả snapshot đầu/cuối kỳ của từng sổ để `domain/reports/health.ts` tính mà không replay lại sổ tài sản; Thu nhập và Chi tiêu được đọc thêm theo cửa sổ tháng đã kết thúc. Đây là phép cộng chỉ đọc duy nhất giữa các sổ, loại đúng phần Quỹ liên kết từ Tiết kiệm; không phải tài sản ròng, không ghi dữ liệu, không đổi repository hoặc schema.

## Hệ thống quote theo điều hướng — 02/11/2026

Từ 26/12/2026, QuoteProvider và lượt đọc theo tab đã bỏ. `features/quotes/daily.ts` chọn câu từ ngày giờ Việt Nam và số lần bấm "Câu khác"; `components/daily-note.tsx` đọc lựa chọn hiển thị và các câu đã lưu hoặc tự viết trong localStorage. `moments.ts` chọn câu đúng lúc từ ngày và dấu hiệu có hũ vượt mức mà Tổng quan đã tải. Đoạn dưới mô tả bản trước.

QuoteProvider trong AppShell quản lý một controller mỗi document bằng useSyncExternalStore. Catalog tĩnh gồm 200 cặp vi/en; effect pathname chọn một câu, effect lặp không làm tiến thêm. SSR và hydration đầu đều có snapshot null. SessionStorage chỉ lưu ID/phiên bản/lượt xáo trộn; lỗi storage dùng bộ nhớ, bfcache khôi phục đọc lại tiến độ của tab. Không API, database, cache tài chính hoặc thay guard pageAccess. Card trình bày tách khỏi controller để preview công khai dùng copy cố định mà không đọc browser storage hay API. Tổng quan quyết định vị trí theo layout đang xem, giữ nguyên widget peace và cấu hình tài khoản. Xem [quote](features/quotes.md).

### Font quote được tải kèm — 04/11/2026

QuoteCard khai báo Noto Serif qua next/font/google, chỉ weight 400/italic, preload latin và vietnamese. CSS variable nằm trên blockquote; font tải cùng static assets, không gửi request đến Google từ trình duyệt. Không phụ thuộc font serif của hệ điều hành. Giữ Nunito cho giao diện và fallback; font-synthesis none, letter-spacing normal và line-height 1.65.

## Bố cục trạng thái khôi phục — 04/11/2026

`SettingsWorkspace` nhóm tiêu đề/Help bằng flex wrap, khối tiêu đề/mô tả dùng gap 16px. `RestoreStatus` trình bày `DataStatus.blockers` theo module, dùng native details cho mục có dữ liệu và trạng thái tĩnh cho mục trống; không thay hợp đồng API. Giữ `empty`, `importReady`, `resetReady` độc lập và luồng backup/reset hiện có. Xem [chi tiết](features/settings-restore-layout-2026-11-04.md).

## Trạng thái xem và bảo vệ nháp — 04/11/2026

Thành phần `useViewState` đọc store phiên theo owner/phân hệ/trường bằng `useSyncExternalStore`, có fallback bộ nhớ khi storage bị chặn. Chỉ giữ lựa chọn xem, không lưu số tiền hoặc editor; workspace có key theo user để tách dữ liệu khi đổi tài khoản. Reports ưu tiên URL tường minh. `useDiscardChanges` giữ snapshot biểu mẫu và kiểm tra thêm số nhập sai trong DOM; confirmation dùng Modal stack hiện có. Các cơ chế này độc lập API/schema và layout Tổng quan. Xem [đặc tả](features/workspace-comfort-2026-11-04.md).

## Luồng đọc và phản hồi sau ghi — 04/11/2026

Repository tách mode đọc snapshot khỏi command có khóa; projection SQL giữ nguyên hợp đồng sổ. API lưu có tùy chọn `return=view`, view/generation nằm ngoài receipt và fingerprint. Cookie API tự xác thực/refresh tại handler, proxy tiếp tục phục vụ trang. Drill-down giữ vector version đầy đủ, chỉ đọc ledger cần cho metric khi nguồn sẵn sàng. Timing request opt-in không chứa dữ liệu tài chính. Xem [chi tiết tương thích và tính nhất quán](features/performance-2026-11-04.md).


## Nội dung và hướng dẫn tại chỗ — 04/11/2026

Các trang có phần mở rộng giải thích cách bắt đầu và đọc số liệu; Tổng quan nêu rõ việc tiếp theo, tên quỹ và nguồn thu dùng ngôn ngữ gần gũi. Xem [hợp đồng nội dung và đối chiếu tác vụ](features/friendly-content-2026-11-04.md). Không đổi API, schema, dữ liệu hoặc cách tính tiền.


## Nội dung hộp thoại Mục tiêu — 05/11/2026

Goals tái sử dụng DialogTabs (tab/scroll/state), DialogNote và DialogPreview. DialogList có tùy chọn filterDisclosure mặc định false: chỉ caller bật mới có bộ lọc phụ thu gọn trên mobile; desktop vẫn hiện bộ lọc theo hàng. DialogChanges nhận subjectLabel tùy chọn, mặc định Hũ; Goals truyền Mục tiêu. GoalPriority chỉ tạo nháp GoalAction.reorder, vẫn qua preview và commands hiện có; không bổ sung bảng hoặc route. Xem [đặc tả bố cục](features/goals-layout-2026-11-05.md).

## Phản hồi lưu phân loại — 05/11/2026

`LABEL_VISUALS_MIGRATION_REQUIRED` vẫn là HTTP 503 nhưng repository từ chối trước mọi ghi. Expense editor nhận diện code này để mở lại chỉnh sửa/đóng qua xác nhận bỏ nháp, thay vì coi toàn bộ 5xx là kết quả lưu chưa rõ. Các lỗi mất phản hồi thực sự giữ command ID để retry idempotent. Không đổi route, schema API hoặc quyền runtime. Xem [chi tiết và SQL cho website](features/feedback-2026-11-05.md).

## Trình bày Ví tiền chờ — 05/11/2026

`src/features/investments/wallet-actions.tsx` giữ trạng thái tooltip và phần thao tác phụ trong từng ví; `details.tsx` đặt nút tạo ví ở tiêu đề. Các nút tiếp tục phát `EditorMode` hiện có tới editor, không thay domain, HTTP, schema, Auth hoặc RLS. Catalog/landing/preview được rà, giữ phạm vi module và dữ liệu minh họa cố định.

### Làm trống theo từng trang — 24/11/2026

Phạm vi reset là `ResetModule` (tiền tố bảng backup) trong `domain/backup/reset-modules.ts`, thuần TypeScript và dùng chung giữa giao diện, route và repository. Server giải quyết phụ thuộc (Mục tiêu theo Tiết kiệm/Đầu tư/Quỹ), lưu phạm vi trong `data_resets.modules` ở bước chuẩn bị và hàm SQL chỉ xóa theo giá trị đã lưu; khóa advisory vẫn lấy đủ và theo thứ tự cũ. Fingerprint/generation/idempotency không đổi. Xem [backup](features/backup.md#làm-trống-theo-từng-trang--24112026).

## Tooltip dùng chung — 26/11/2026

`components/tooltip.tsx` gắn một `TooltipLayer` ở root layout, lắng nghe theo thuộc tính `data-tooltip` (không bọc thêm phần tử), render `role="tooltip"` dạng popover trong dialog hoặc vỏ công khai gần nhất và quản lý `aria-describedby`; hàm vị trí thuần nằm ở `tooltip-position.ts`. Thay trạng thái tooltip riêng trước đây của `investments/wallet-actions.tsx`; file đó chỉ còn giữ phần thao tác phụ.

`features/investments/transaction-selection.ts` (thuần, chỉ dùng domain) quyết định danh mục/ví của editor khi đổi loại giao dịch; `portfolioId` là trạng thái form, không nằm trong command. `activity-style.ts` ánh xạ loại giao dịch sang icon/tông của nhật ký. Không đổi domain, HTTP, schema, Auth hoặc RLS.

## Lệnh gộp cho lần nhập đầu — 17/12/2026

Hai lệnh hiện có nhận thêm trường tùy chọn, không thêm endpoint hay migration: `createJar.newMethodId` tạo phương thức cùng hũ, `createCategory.amount` ghi số thực nhận của tháng bắt đầu cùng nguồn thu. Mỗi lệnh vẫn là một transaction, một version, một audit và giữ nguyên quy tắc idempotency. `isBalancePending` nằm ở domain để Chi tiêu và Tổng quan dùng chung; hàm này chỉ phục vụ hiển thị, không tham gia `materialize`, báo cáo hoặc sao lưu.

## Đợt 2 cho người mới — 18/12/2026

- Lệnh Chi tiêu mới `quickSpend` (domain `expenses/quick-spend.ts`) ghi số còn lại tháng hiện tại, có thể kèm đánh dấu đã bỏ tiền và tiền bổ sung trong cùng version/audit; không thêm bảng hay migration.
- `funds/schema.ts` cho phép hệ số `"0"` với `rainy_day`/`sinking` (quỹ chưa dùng); Quỹ khẩn cấp vẫn > 0.
- `overview/layout.ts` thêm widget `goals`; `summary.ts` có `left`, `watch` và `goalSummary`. `server/overview-data-repository.ts` đọc sổ Mục tiêu khi cần và dùng chung sổ Đầu tư/Quỹ trong một request. Bố cục đã lưu không bị viết lại.
- Lưu ngay: editor Chi tiêu, Tiết kiệm, Đầu tư, Mục tiêu và Quỹ có cờ `direct` (thuần client, cùng endpoint lệnh). Tiết kiệm quay về xem trước khi server trả `FUND_IMPACT_CONFIRMATION_REQUIRED`.
- `components/bottom-navigation.tsx` và `use-add-request.ts` (đọc `?add=spend|income|deposit` một lần rồi xóa khỏi URL); không chạm `pageAccess`.
- Từ 25/12/2026, `features/expenses/use-record-form.tsx` tải form và sổ Chi tiêu khi bấm Ghi rồi mở `record-dialog.tsx` trên trang hiện tại. Lưu xong phát `announceDataChange`; các trang dùng `useForegroundRefresh` đọc lại từ server; Tiết kiệm nghe riêng bằng `subscribeToDataChange`. `RecordForms` tải `income/record-income.tsx` hoặc `savings/record-deposit.tsx` khi chọn mục đó, dùng cùng editor và lệnh với trang của chúng.

## Đợt 3 cho người mới — 18/12/2026

- `createCategory.opening` (tùy chọn) ở Tiết kiệm (`{ id, amount }`, chỉ khoản tiền mặt, ghi `openingCash` ngày 1 của tháng bắt đầu) và Đầu tư (`{ id, cost, value }`, chỉ khoản đầu tư, ghi `openingInvestment` tại ngày bắt đầu). Cùng một lệnh, một version, một audit, idempotency như cũ; giao dịch mở đầu nằm trong `revisions` như giao dịch ghi riêng nên replay, báo cáo, cảnh báo Quỹ và sao lưu không đổi. Không thêm endpoint, bảng hay migration. Tiền lệ: `createCategory.amount` của Thu nhập, `createJar.newMethodId`.
- Thành phần dùng chung mới trong `components/`: `profit-loss.tsx` (Lãi/Lỗ/Hòa vốn có dấu, mũi tên và màu) và `use-measured-width.ts` (đo bề rộng để vẽ SVG đúng kích thước, `tickEvery` chọn nhãn tháng). `i18n/format.ts` thêm `formatMonthTick`; bảng báo cáo chỉ đổi cách hiển thị ngày/tháng, CSV giữ nguyên.
- `components/modal.tsx`: hộp thoại form tự đặt focus (ô nhập đầu tiên khi có chuột và màn hình > 700px, tiêu đề khi chạm); `initialFocusRef` vẫn được ưu tiên. `components/toast.tsx` gắn thông báo với hộp thoại đang mở: lỗi của form tắt khi form đóng, mở hộp thoại khác tắt thông báo cũ. Lỗi nhập liệu (zod hoặc `fieldErrors` từ server) không còn bật thông báo nổi.
- Điều hướng không còn nhóm "Đang phát triển"; `settings/workspace.tsx` liệt kê module `planned` dưới "Sắp có". Trang `/transactions`, `/accounts` vẫn tồn tại và vẫn `await pageAccess`.
- Từ 26/12/2026 không còn module `planned`: gỡ route `[module]`, `planned-workspace.tsx`, mục "Sắp có" và giá trị `planned` của `ModuleStatus`. Mỗi module trong catalog có route riêng.
- `features/help/page-guide.tsx` nhận `hasData`; `help/registry.ts` thêm `implemented` để bảng Hướng dẫn bỏ dòng trạng thái của trang đã có.

## Tự xóa tài khoản — 26/12/2026

`domain/account/deletion.ts` giữ luật thuần (ai được mở, mã email còn mới hay không); `server/account-repository.ts` gọi `delete_account()`; route `POST /api/v1/account/delete` là nơi duy nhất ghép hai phần. `authenticatedClaims` đọc token một lần, để Auth xác nhận **đúng token đó**, rồi mới dùng `amr` trong token. Hàm SQL ngoài thuộc role chạy migration vì chỉ role đó được xóa `auth.users` trên Supabase; phần xóa dữ liệu thuộc `financial_data_reset`, nên trigger lịch sử không phải tắt. Không thêm khóa quản trị nào vào app. Xem [thiết kế](design/tu-xoa-tai-khoan-2026-12-26.md) và [cách bật](operations/account-deletion-rollout.md).
