# Sao lưu và khôi phục toàn tài khoản

Người dùng chủ động thao tác tại **Cài đặt → Sao lưu và khôi phục** (`/settings`). Các module giữ xuất CSV báo cáo; các nút backup riêng đã được gom về Cài đặt. API backup cũ vẫn tương thích nhưng file từng module không phải file khôi phục toàn tài khoản.

### Căn hàng các bước khôi phục — 05/11/2026

Thanh Chọn file → Kiểm tra → Khôi phục bỏ margin riêng của từng mục, dùng `gap` để giữ các số và nhãn cùng hàng; khi thiếu chỗ, từng bước tự xuống hàng. Trước sửa, quy tắc `.panel li + li` đẩy bước 2 và 3 xuống 16px. Override chỉ áp dụng cho thanh bước khôi phục, giữ khoảng cách của danh sách nội dung khác.

Đã rà catalog Cài đặt, FAQ hai landing, bản dịch vi/en, preview minh họa và kiến trúc: phạm vi tính năng, nội dung và dữ liệu minh họa vẫn phù hợp nên giữ nguyên. Chỉ đổi CSS, không đổi luồng chọn file/xem trước/xác nhận hoặc điều kiện tài khoản trống. Bằng chứng local và giới hạn được ghi tại [validation](../07-validation.md).

## Xuất và nhập

- **Tải bản sao lưu** xuất JSON không mật khẩu: toàn bộ 41 bảng Thu nhập/Chi tiêu/Tiết kiệm/Đầu tư/Quỹ an toàn/Mục tiêu, kể cả lịch sử sửa/hủy, lô vàng, định giá, snapshot và kỳ đã chốt. Tiền/lượng giữ dạng chuỗi; Privacy Mode không che số trong file.
- Kèm họ tên, ngày sinh, giới tính. Không kèm mật khẩu, token, email đăng nhập hoặc tùy chọn riêng tư trên thiết bị. File có thể được nhập khi không còn truy cập tài khoản cũ.
- **Nhập bản sao lưu**: chọn file → kiểm tra và xem trước ngày xuất, khoảng thời gian, số bản ghi → tùy chọn hồ sơ (mặc định tắt) → xác nhận. Nhận định dạng `financial-manager-full-backup`, `schemaVersion: 1`, `2` hoặc `3`; xuất mới luôn là V3, V1/V2 được chuẩn hóa với các module chưa có trong phiên bản đó là trống. CSV, SQL và file backup từng module không được tự chuyển đổi.
- Chỉ tài khoản không có bản ghi trong bất kỳ bảng tài chính nào mới được nhập. Xem trang/status không khởi tạo sổ. Không gộp hoặc ghi đè. Số bản ghi xem trước bao gồm cả sổ, lịch sử và dữ liệu kỹ thuật, không đồng nghĩa số giao dịch.
- Tổng quan không còn gọi API kiểm tra tài khoản trống hoặc hiện gợi ý khôi phục. Người dùng mở `/settings#import`; Cài đặt vẫn kiểm tra trạng thái server trước khi cho phép khôi phục. Lỗi mạng/Auth/schema không được coi là tài khoản trống.
- File được giữ tạm trong bộ nhớ trình duyệt trong luồng nhập, không lưu vào localStorage/IndexedDB. Server không lưu file hoặc ghi nội dung tài chính vào log. Người dùng tự lưu file đã tải ở nơi an toàn.

## Tính toàn vẹn và API

| Endpoint                           | Hành vi                                                                        |
| ---------------------------------- | ------------------------------------------------------------------------------ |
| `GET /api/v1/data/status` | Trạng thái trống, số bản ghi, owner, giới hạn byte và `importReady` |
| `GET /api/v1/data/backup`          | Snapshot PostgreSQL repeatable-read nhất quán, tải JSON riêng tư               |
| `POST /api/v1/data/import/preview` | Body là backup; kiểm tra cùng validator với import, trả tóm tắt và `canImport` |
| `POST /api/v1/data/import`         | Body `{requestId,targetOwnerId,backup}`; owner đích phải khớp phiên hiện tại   |

Mọi API xác minh Auth và trả `private, no-store`. POST yêu cầu cùng origin. Table/column allowlist và schema nghiêm ngặt chặn cột owner hoặc bảng lạ. Kiểm tra khóa trùng, quan hệ, dữ liệu JSON lồng, thứ tự revision và replay domain trước ghi. Không thực thi SQL từ file.

Export và status yêu cầu đủ schema tài chính của sáu module. Chỉ import yêu cầu thêm migration `202610180002_data_imports.sql`; thiếu bảng biên nhận không được chặn tải backup. Status trả `importReady: false` và giao diện giải thích ngay trong thẻ khôi phục; preview trả `canImport: false` và import trả `IMPORT_NOT_READY`. Không âm thầm bỏ module chưa có migration. Kết nối runtime vẫn là `expense_api`, `SET LOCAL ROLE authenticated` và JWT claims theo tài khoản đã xác minh; không cần service role.

Import lấy advisory locks theo thứ tự Chi tiêu → Thu nhập → Tiết kiệm → Đầu tư → Quỹ an toàn → Mục tiêu, dùng cùng khóa với thao tác ghi thường. Kiểm tra lại tài khoản trống sau khi lấy khóa, INSERT theo quan hệ, đọc đối soát toàn bộ bảng trước commit. Không tắt trigger hoặc sửa chính sách RLS. Bất kỳ lỗi nào rollback cả dữ liệu và biên nhận.

`data_imports` lưu biên nhận kỹ thuật theo owner/requestId, dấu vân tay SHA-256 của nội dung và kết quả trong cùng transaction. Retry đúng yêu cầu trả kết quả cũ kể cả tài khoản đã có dữ liệu sau import; cùng requestId với nội dung khác trả 409. Biên nhận không đưa vào backup tài chính. SHA-256 phục vụ idempotency, không chứng minh tính xác thực của file.

Hồ sơ lưu riêng trong Supabase Auth nên cập nhật sau commit tài chính. Nếu bước hồ sơ lỗi, dữ liệu tài chính vẫn đã khôi phục; giao diện báo riêng và cho retry hồ sơ mà không nhập lại. Email/tài khoản đăng nhập không được thay từ file. Hồ sơ chưa đầy đủ có thể cập nhật trong Thông tin cá nhân.

## Giới hạn và triển khai

`DATA_BACKUP_MAX_BYTES` mặc định **20971520 byte (20 MiB)**, dùng chung cho export và import. Request import cho phép thêm tối đa 1 KiB cho envelope. Server giới hạn stream request trước JSON.parse, kể cả khi không có Content-Length; client kiểm tra kích thước file trước đọc.

**Điều kiện phát hành:** hosting/reverse proxy phải nhận được kích thước đã cấu hình cộng envelope và trả được file tương ứng. Nếu hạ tầng giới hạn thấp hơn, đặt biến này thấp hơn giới hạn thực, kiểm tra request/download sát ngưỡng trên môi trường đó. Cấu hình hiện tại chưa phải bằng chứng truyền file 20 MiB trên cloud; không tự triển khai hoặc thay cấu hình cloud trong thay đổi này. Khi vượt giới hạn, export báo lỗi thay vì phát file không thể import bằng cấu hình hiện tại.

Backup chỉ đến thời điểm xuất; không tự động chạy nền. Tính năng hiện chưa hỗ trợ mã hóa, nhập một phần, gộp hoặc thay thế tài khoản đã có dữ liệu.

## Kiểm chứng

Kiểm thử tự động dùng PostgreSQL cô lập và Auth double local; không dùng tài khoản hoặc ghi/reset cloud. Kết quả theo ngày ở [validation](../07-validation.md). Browser mobile là giả lập, không thay thế iPhone thật.


## Sửa lỗi tải và rà soát Cài đặt — 18/10/2026

Đã tái hiện lỗi: phụ thuộc `data_imports` của luồng import bị dùng chung cho cả status/export. Khi chỉ thiếu migration này, status cũ trả 503 và UI vô hiệu hóa nút tải; thông báo lại nằm dưới vùng nhập file. Đã thêm regression PostgreSQL với bảng biên nhận tạm vắng mặt: export vẫn đủ 28 bảng, import từ chối an toàn và không ghi dữ liệu.

Giao diện hiện dùng hai thẻ Sao lưu/Khôi phục cạnh nhau trên desktop và xếp dọc trên mobile. Nút chọn file tiếng Việt, preview theo bước và hướng dẫn cài PWA thu gọn. Lỗi xuất/nhập và trạng thái chờ hiển thị tại đúng thao tác. Khi file đã tạo, URL blob được giữ đến khi thay file/rời trang; liên kết **Lưu file JSON** cho phép thao tác lưu trực tiếp nếu trình duyệt không bắt đầu tải tự động. Không thông báo đã lưu file khi chưa thể kiểm chứng thao tác lưu của trình duyệt.

Export không phụ thuộc request status thành công; lỗi Auth hoặc dữ liệu khi xuất vẫn phải báo ngay trong thẻ sao lưu. File phản hồi không hợp lệ (ví dụ trang HTML của proxy) không được đưa cho người dùng như một bản backup.


### Căn đều bố cục — 18/10/2026

Thẻ Sao lưu và Khôi phục cùng hàng được stretch theo nội dung cao nhất, giữ cùng mép trên/dưới ở trạng thái ban đầu, sau tạo file và xem trước import. Mobile vẫn xếp dọc, không ép bằng chiều cao hoặc chồng nội dung. Catalog, README, landing copy và preview đã rà soát; phạm vi và mô tả tính năng không đổi nên không cần sửa copy.


## Backup V2 và Fund — 19/10/2026

V2 bổ sung sổ/quỹ, nơi giữ, cấu hình nguồn và mục tiêu, phiên bản giao dịch, audit và command của Fund. Validate dựng lại toàn bộ lịch sử Fund để kiểm chứng số dư/cấu hình, kiểm tra cột tham chiếu cùng dữ liệu JSON. Phát hiện tài khoản trống và restore bao gồm Fund; khóa restore theo thứ tự Expenses → Income → Savings → Investments → Fund. Các lệnh Fund giữ khóa Expenses trước Fund để đọc nguồn nhất quán.

Cần migration Fund trước khi dùng source mới; thiếu schema không âm thầm bỏ quỹ khỏi backup. Không nhận V1 chứa bảng Fund hoặc phiên bản lạ. File V1 gốc vẫn khôi phục vào tài khoản trống, Fund chưa thiết lập. Nội dung lịch sử xác minh ngày 18/10 ở trên giữ nguyên phạm vi bốn module tại thời điểm đó.

## Metadata trình bày — 19/10/2026

Phân loại Chi tiêu có `brand_key`/`icon_key` nullable sau migration `202610190002_label_visuals.sql`. Backup cũ không có hai field vẫn được chấp nhận với null; backup mới lưu và phục hồi chúng. Tùy chọn theme/sidebar/cột trên trình duyệt không nằm trong backup tài chính.

### Tương thích schema thiếu logo/icon — 29/10/2026

Export đọc hai field tùy chọn qua JSON của hàng để schema cũ thiếu cả hai hoặc từng cột vẫn tạo đủ bản sao lưu V2 gồm 35 bảng; field không tồn tại được ghi null. Cột đã có vẫn xuất nguyên giá trị. Không bỏ qua bảng, trường nghiệp vụ bắt buộc hoặc các lỗi SQL khác.

Restore kiểm tra các cột logo/icon có thật trong transaction runtime/RLS. Chỉ bỏ cột chưa tồn tại khỏi INSERT khi toàn bộ nhãn trong file có giá trị null ở cột đó. Nếu có giá trị khác null, trả `SCHEMA_NOT_READY` trước mọi INSERT, giữ đích trống và không tạo biên nhận. Cột tồn tại và metadata được đối soát như các trường khác; vẫn yêu cầu tài khoản đích trống và migration biên nhận import.

Đã rà soát catalog, README, landing copy, preview cố định và hướng UX: phạm vi chức năng, thao tác và dữ liệu minh họa hiện tại vẫn phù hợp. Thay đổi này sửa tương thích repository, không đổi UI hoặc JSON V1/V2. Kiểm chứng và giới hạn môi trường ghi tại [validation](../07-validation.md).

## Help theo ngữ cảnh — 20/10/2026

Help tại Cài đặt hướng dẫn file JSON toàn tài khoản, khôi phục vào tài khoản trống, hồ sơ tùy chọn và file luôn chứa đầy đủ số tiền. Không thêm gộp/ghi đè hoặc nhập từng phần. Xem [Help theo từng trang](help.md).

## Chủ đề — 21/10/2026

Khu vườn/Dòng nước/Kim ngân/Lửa ấm/Đất lành (`fm-visual-theme`) và chế độ Sáng/Tối/Theo hệ thống (`fm-theme`) là tùy chọn trình duyệt. Không xuất hoặc khôi phục chúng qua JSON tài chính; đổi chủ đề khi đang xem trước khôi phục giữ nguyên file và lựa chọn trong phiên.

## Phản hồi khôi phục — 21/10/2026

File không hợp lệ báo lỗi ngay gần vùng chọn file và liên kết lỗi với nút chọn. Khôi phục tài chính thành công mới hiện toast thành công; nếu tiếp theo lưu hồ sơ lỗi, báo riêng phần hồ sơ và giữ kết quả tài chính đã ghi. Mất xác nhận hoặc lỗi nhập có thông báo tại Cài đặt, không tự kết luận thành công. Giữ bản xem trước và tùy chọn hồ sơ khi có thể thử lại.

## Ngôn ngữ — 22/10/2026

UI sao lưu/khôi phục hỗ trợ Tiếng Việt/English. JSON V1/V2, tên trường, số tiền, ngày và tên do người dùng nhập giữ dạng chuẩn. Lựa chọn `fm-locale`, cookie cùng tên, theme và tùy chọn cột không vào backup. Tùy chọn hồ sơ không bao gồm ngôn ngữ. Xem [ngôn ngữ](localization.md).

### Nhất quán toàn ứng dụng — 28/10/2026

Đã đối chiếu nội dung, cỡ chữ, dialog/menu và bộ chọn kỳ với [quy tắc dùng chung](usability-consistency-2026-10-28.md). Giữ quy tắc nghiệp vụ, lịch sử và giới hạn chức năng; kết quả kiểm chứng ghi riêng theo môi trường.


## Responsive và nội dung phổ thông — 29/10/2026

Rút gọn thông báo chưa xác nhận khôi phục thành tình trạng và nút thao tác tiếp theo. Giữ bản xem trước và cơ chế retry tránh nhập trùng; mã lỗi/status không đổi. Xem [quy tắc và kiểm chứng](responsive-disclosures-2026-10-29.md).

## Chẩn đoán và làm trống có xác nhận — 29/10/2026

Cài đặt hiển thị trạng thái cả năm phân hệ và chi tiết từng loại bản ghi đang chặn, lấy từ cùng allowlist 35 bảng dùng để kiểm tra tài khoản trống. Số lượng gồm cả sổ, cấu hình, các phiên bản đã hủy, lịch sử và command; không phải số giao dịch hay số tiền. Các năm cũ cũng được tính. Xóa/hủy qua giao diện hoặc số dư 0 không xóa lịch sử, nên không mở khóa import. Hồ sơ, biên nhận kỹ thuật, bố cục Tổng quan và tùy chọn trình duyệt không nằm trong điều kiện trống.

Hai hướng xử lý là đăng nhập tài khoản trống, hoặc thao tác riêng **Làm trống dữ liệu tài chính**. Luồng thứ hai yêu cầu tạo/tải JSON đầy đủ hiện tại, người dùng xác nhận đã lưu và nhập `XÓA TOÀN BỘ`. Trình duyệt không được coi là đã lưu file chỉ vì tạo blob/click download. Hộp thoại có liên kết lưu lại file, thời hạn 15 phút, tài khoản đích và phạm vi toàn bộ năm/sổ/danh mục/cấu hình/giao dịch/lịch sử/kỳ chốt của 5 phân hệ. Không cho xóa nếu không tạo được backup hợp lệ trong giới hạn cấu hình. Hủy không xóa dữ liệu.

`POST /api/v1/data/reset/prepare` nhận `{}` (cả tài khoản) hoặc `{"modules":["income",…]}` (một số trang, xem [Làm trống theo từng trang](#làm-trống-theo-từng-trang--24112026)) và trả JSON backup với header `X-Reset-Operation-Id`, `X-Reset-Expires-At`, `X-Reset-Modules`. Database chỉ giữ mã thao tác, owner, generation, SHA-256 của toàn bộ hàng dữ liệu và hạn dùng; không giữ file. `POST /api/v1/data/reset` nhận `{operationId,requestId,targetOwnerId,backupSaved:true,confirmation:"XÓA TOÀN BỘ"}`. Owner phải khớp Auth. Hàm DB lấy khóa Expenses → Income → Savings → Investments → Funds, kiểm tra snapshot/generation còn khớp và thời hạn, xóa 35 bảng theo quan hệ, đọc kiểm tra trống rồi tăng generation và lưu kết quả cùng transaction. Thay đổi dữ liệu dù số lượng không đổi vẫn từ chối; lỗi rollback toàn bộ. Retry cùng operation/request trả kết quả cũ trước khi xét thời hạn hoặc dữ liệu hiện tại, không xóa dữ liệu vừa tạo/khôi phục. Đổi request cho operation đã hoàn tất bị từ chối. Sau thành công UI đọc trạng thái hiện tại; tài khoản có thể đã có dữ liệu mới từ phiên khác.

Migration `202610290002_financial_data_reset.sql` bổ sung role `financial_data_reset` NOLOGIN/NOINHERIT/NOBYPASSRLS, RLS theo owner và hàm SECURITY DEFINER giới hạn. Role không được cấp cho runtime/authenticated. Hàm chỉ chạy qua session runtime `expense_api`, owner lấy từ JWT đã được server xác minh. Trigger cho phép DELETE lịch sử/kỳ chốt chỉ dưới role này, không nới UPDATE; thao tác thường vẫn bị chặn. Không tắt RLS/trigger, không dùng service role.

Status bổ sung `blockers`, `reasons`, `resetReady`, `dataGeneration`; preview trả status để giải thích `canImport:false`. Lý do tài khoản có dữ liệu và hệ thống chưa sẵn sàng hiển thị độc lập. Kiểm tra lại khi quay về trang và trước khi ghi thực tế. View của 5 phân hệ trả `dataGeneration` ngoài book; preview/commands truyền `X-Data-Generation`. Header thiếu tương đương 0 để tương thích tài khoản chưa reset; sau reset bắt buộc generation mới. Kiểm tra bên trong khóa trước receipt lookup, chặn command/draft cũ kể cả expectedVersion=0. Import truyền `dataGeneration` trong envelope; biên nhận cũ giữ generation, không trả nhầm thành công. Generation và reset metadata không nằm trong JSON V1/V2. Tab khác có thông báo qua BroadcastChannel; server vẫn chặn yêu cầu cũ khi không có kênh trình duyệt.

Reset không đổi tài khoản, hồ sơ Auth, bố cục Tổng quan hay tùy chọn thiết bị; không tự import file hoặc gộp dữ liệu. Thiếu migration hiển thị chưa bật reset và giữ xuất backup. Migration mới cần đủ schema năm module và data_imports. Không triển khai hoặc reset cloud tự động. Landing/catalog/README/Help đã cập nhật; preview tài chính vẫn cố định, không thêm request dữ liệu tài khoản.

### Giới hạn proxy cho khôi phục sau làm trống — 29/10/2026

Next proxy mặc định chỉ buffer 10 MB, thấp hơn giới hạn backup 20 MiB. `next.config.ts` đặt `experimental.proxyClientMaxBodySize` theo `DATA_BACKUP_MAX_BYTES` cộng 1 KiB envelope, cùng kiểm tra cấu hình hợp lệ. Kiểm thử request JSON hoàn chỉnh lớn hơn 10 MiB xác minh không bị cắt trước route local. Hosting/reverse proxy bên ngoài vẫn phải được kiểm tra độc lập trước phát hành; đây không phải bằng chứng upload/download cùng ngưỡng trên cloud.

## Sửa quyền Auth khi làm trống — 30/10/2026

Database Supabase đang cấu hình đã được kiểm tra **chỉ đọc metadata**: PostgreSQL `170011`, hàm reset thuộc role `financial_data_reset` và SECURITY DEFINER; role có quyền thực thi `auth.uid()` nhưng **không có USAGE trên schema auth**. Hàm cũ gọi `auth.uid()` ngay khi khai báo owner, gây lỗi 42501 trước DELETE. Cấp USAGE Auth bằng role postgres trên Supabase không có grant option nên có thể chỉ trả warning và không thay quyền. Xem [hướng dẫn Supabase](https://supabase.com/kb/troubleshooting/permission-errors-when-granting-custom-roles-access-to-the-auth-schema). Không chạy reset hoặc thay schema/data trên database đích trong lượt chẩn đoán này.

Áp dụng **toàn bộ** migration mới `supabase/migrations/202610300001_reset_owner_claims.sql` bằng SQL Editor/admin, sau migration reset ngày 29/10 đã có. Đây là forward repair cho database đang có bảng/hàm reset; không chạy lại CREATE TABLE của migration cũ. File không gọi thao tác xóa. Sau đó tải lại Cài đặt, tạo bản sao lưu mới nếu bước xác nhận đã hết hạn rồi thực hiện thao tác có xác nhận.

Helper `financial_request_owner()` là SECURITY INVOKER/STABLE, search_path rỗng, đọc sub từ `request.jwt.claims` mà server đã xác minh và đặt trong transaction; ngoài session `expense_api` trả null. Helper không đọc schema Auth. Reset/fingerprint/nhánh trigger bảo vệ lịch sử và các policy `reset_owner_access` dùng helper này; policy cho authenticated vẫn giữ Auth hiện có. Giữ nguyên FORCE RLS, owner đích và kiểm tra session runtime. Helper không cấp EXECUTE cho public/anon/service_role, không cấp role authenticated cho role reset và không dùng BYPASSRLS.

Migration sửa hàm definer dưới đúng role chủ sở hữu bằng quyền SET/CREATE tạm và khôi phục membership/schema privilege trước đó. Hỗ trợ chạy lại, giữ nguyên dữ liệu, receipt, fingerprint và request đang chờ. Không đổi JSON backup hoặc command/API payload.

SQLSTATE 42501 trong transaction reset trả `RESET_PERMISSION_REQUIRED` và thông báo: hệ thống chưa đủ quyền xử lý, dữ liệu chưa bị xóa. Transaction đã rollback nên UI cho đóng hộp thoại; không coi lỗi quyền đã xác định là mất xác nhận. Lỗi mạng/phản hồi mất hoặc không xác định vẫn giữ request/operation cho retry đúng yêu cầu.

## V3 và Mục tiêu — 30/10/2026

Xuất V3 gồm 41 bảng. Nhận V1/V2 bằng allowlist riêng, chuẩn hóa Goals thành trống. Không cho thêm bảng V3 vào file tự nhận V1/V2. Restore kiểm nguồn, mirrors/ID/sequence và replay Goals; nhập nguồn trước links. Goals có dữ liệu chặn restore như module khác. Reset sao lưu/fingerprint/xóa cả Goals và tăng generation; command cũ bị chặn. Thiếu migration không xuất backup thiếu dữ liệu. Xem [Goals](goals.md).

## Dialog làm trống hai bước — 04/11/2026

Thanh tiến trình luôn cho biết có hai bước và bước hiện tại. Email đích có khối riêng; phạm vi xóa, số bản ghi và thông tin giữ lại được nhóm rõ. Copy hiện tại bao gồm toàn bộ phân hệ, kể cả Mục tiêu, thay cho câu năm phân hệ cũ. Số bản ghi bao gồm sổ/cấu hình/lịch sử, không phải số giao dịch.

Tạo backup hợp lệ mở bước kiểm tra/xác nhận và chuyển focus tới tiêu đề, không tự mở bàn phím. Liên kết lưu lại JSON, hạn dùng, checkbox đã lưu và ô nhập một dòng có border nằm cùng nhóm. Nút xóa chỉ hiện ở bước 2 và chỉ bật khi người dùng tự đánh dấu đã lưu, nhập đúng cụm xác nhận. Tạo backup mới xóa xác nhận cũ; lỗi server báo hết hạn/dữ liệu thay đổi đưa về bước 1. Mất kết quả mạng giữ operation/request cũ để kiểm tra lại. API, migration và định dạng file giữ nguyên. Xem [đặc tả](settings-reset-dialog-2026-11-04.md).

## Trạng thái từng mục và chi tiết tùy mở — 04/11/2026

Khối tài khoản có dữ liệu hiện tổng số mục có dữ liệu/trống và danh sách thích ứng theo chiều rộng. Mục có dữ liệu mở được để xem số bản ghi/sổ/lịch sử cùng link tới phân hệ; mục trống không mở. Lý do giữ lịch sử được thu gọn riêng; hướng dùng tài khoản khác hoặc sao lưu rồi làm trống vẫn rõ. Hệ thống chưa sẵn sàng được báo độc lập, không cản tải sao lưu. Điều kiện nhập, xác nhận và mọi dữ liệu không đổi. Nút Điều kiện khôi phục cách mô tả 16px. Xem [đặc tả và bằng chứng](settings-restore-layout-2026-11-04.md).

### Cải thiện thao tác — 04/11/2026

Đối chiếu [thiết kế dùng chung](workspace-comfort-2026-11-04.md): đầu trang gọn, bảo vệ nháp và giữ ngữ cảnh xem theo tài khoản trong phiên. Các lựa chọn nghiệp vụ, dữ liệu và lịch sử hiện có được giữ. Phần khôi phục/làm trống nằm sau lựa chọn giao diện trong Cài đặt; không thay điều kiện restore/reset.

### Tối ưu tải dữ liệu — 04/11/2026

Đối chiếu [hợp đồng dùng chung](performance-2026-11-04.md): đọc snapshot/projection, phản hồi view sau commit cho sáu sổ, chi tiết Báo cáo theo metric và foreground chống tải lặp ở Cài đặt. Giữ quy tắc tiền, lịch sử, phiên bản và owner/RLS; không thêm migration hoặc suy ra trạng thái cloud.

## Làm trống theo từng trang — 24/11/2026

Ngoài làm trống cả tài khoản, người dùng chọn **Chỉ một số trang** trong hộp thoại Cài đặt → Làm trống dữ liệu tài chính. Các trang: Chi tiêu, Thu nhập, Tiết kiệm, Đầu tư, Quỹ an toàn, Mục tiêu (cùng tiền tố bảng backup, nguồn sự thật ở `src/domain/backup/reset-modules.ts`).

- **Phụ thuộc**: Mục tiêu liên kết khóa ngoại tới Tiết kiệm, Đầu tư và Quỹ, nên chọn một trong ba trang này sẽ tự thêm Mục tiêu (giao diện báo rõ; server tự bổ sung, không tin danh sách của client). Chọn riêng Mục tiêu, Chi tiêu hoặc Thu nhập thì không kéo thêm trang nào. Chi tiêu và Quỹ không có khóa ngoại: xóa riêng Chi tiêu để lại `jarId` cũ trong lịch sử cấu hình Quỹ (JSONB), Quỹ có thể gặp `EXPENSE_VERSION_CONFLICT` cho tới khi cấu hình lại.
- **API**: `reset/prepare` nhận `modules` (1–6 giá trị, tùy chọn). Phạm vi đã giải quyết được lưu trong `data_resets.modules` ở bước chuẩn bị và hàm SQL chỉ đọc từ đó; `reset` nhận lại `modules` để đối chiếu, khác phạm vi đã chuẩn bị bị từ chối `RESET_SCOPE_CHANGED` (409). Kết quả trả thêm `modules`; `empty` chỉ `true` khi cả tài khoản được xóa.
- **Xác nhận**: cả tài khoản vẫn nhập `XÓA TOÀN BỘ`; một số trang nhập `XÓA DỮ LIỆU` (`INVALID_CONFIRMATION` 422 nếu sai, cụm cả tài khoản không mở khóa phạm vi riêng). Đổi phạm vi trong hộp thoại sẽ hủy bản sao lưu đã chuẩn bị.
- **Sao lưu luôn đầy đủ**: file tải về trước khi xóa gồm toàn bộ tài khoản, kể cả các trang không bị xóa; fingerprint, generation và khóa theo thứ tự cũ, nên dữ liệu thay đổi ở bất kỳ trang nào giữa chừng đều yêu cầu bản sao lưu mới. Generation tăng nên các tab khác phải tải lại.
- **Khôi phục sau xóa một phần**: khôi phục vẫn chỉ vào tài khoản trống hoàn toàn, nên hộp thoại không đưa nút khôi phục sau lần xóa một phần; muốn lấy lại, dùng bản sao lưu để khôi phục sau khi làm trống cả tài khoản (hoặc tài khoản khác).
- **Migration**: `supabase/migrations/202611240002_financial_data_reset_modules.sql` (cột `data_resets.modules`, ràng buộc, thay `reset_financial_data`). Chưa áp dụng thì làm trống cả tài khoản vẫn dùng hàm cũ; chọn một số trang trả `RESET_MODULES_NOT_READY` (503) và `GET /api/v1/data/status` có `resetModulesReady: false`. Chưa áp cloud trong lần chỉnh này.
- **Kiểm chứng**: unit test phạm vi (`tests/reset-modules.test.ts`) và PostgreSQL cô lập (`tests/reset-postgres.test.ts`: xóa một trang, tự thêm Mục tiêu, scope đổi, thiếu migration, SQL từ chối phạm vi không hợp lệ) đã chạy. Spec browser `tests/browser/reset.spec.ts` chạy trên Chromium desktop (production build cô lập, Next.js 16.4.6): các luồng làm trống, kể cả chọn một số trang, qua; riêng test "accepts a complete backup request above the Next proxy default buffer" lỗi `Cannot use import statement outside a module` y hệt trên bản HEAD sạch, không do thay đổi này. Không chứng minh Auth/RLS cloud hay thiết bị thật.

## Dấu "đã bỏ hũ" của Chi tiêu — 25/11/2026

Bảng `expense_month_inputs` có thêm cột `funded` (`true`/`false`/`null`; `null` là quy tắc mặc định). Bản sao lưu cũ không có trường này vẫn được đọc và khôi phục với `funded = null`; dòng snapshot năm đã chốt có thêm `funded` tùy chọn. `schemaVersion` giữ nguyên (V3). Khi đọc từ database chưa có cột, backup xuất `funded = null`; khôi phục bản có dấu đã đánh vào database thiếu cột bị từ chối với `SCHEMA_NOT_READY` và không ghi gì. Xem [Chi tiêu](expenses.md#đánh-dấu-đã-bỏ-hũ-theo-từng-hũ--25112026).

Mỗi phần tử `rules` của `income_categories` có thêm `receiveDay` (1–31) tùy chọn; `incomeCommand.result.changes` có thêm `beforeReceiveDay`/`afterReceiveDay` tùy chọn. Hai trường **không có giá trị mặc định** vì jsonb được lưu và so sánh nguyên văn sau khôi phục; bản sao lưu cũ vẫn được đọc, không cần migration và `schemaVersion` giữ nguyên (V3). Xem [Thu nhập](income.md#ngày-nhận-tiền-hằng-tháng--25112026).

## Liên kết Quỹ – Tiết kiệm — 26/11/2026

Backup giữ V3; dữ liệu nơi giữ của Quỹ có thể thêm `savings` và `linkHistory`. File không có liên kết giữ nguyên định dạng cũ. Source cũ hơn không nhận file có liên kết. Khôi phục không yêu cầu danh mục được gắn còn tồn tại, vì làm trống riêng Tiết kiệm có thể để lại liên kết; phần đó tính 0.

## Xóa hẳn tài khoản — 25/12/2026

Làm trống dữ liệu giữ lại tài khoản, hồ sơ, bố cục Tổng quan và nhật ký nhập/làm trống. Bốn bảng `overview_layouts`, `data_imports`, `data_resets`, `data_generations` vẫn tham chiếu `auth.users`, nên chỉ xóa người dùng trong Supabase sẽ bị từ chối. Chủ dự án dùng [tệp SQL và các bước](../operations/delete-account.md); từ 26/12/2026 có thêm [cách tự xóa trong app](#tự-xóa-tài-khoản--26122026), đang tắt. Bảng mới có `owner_id` phải được thêm vào tệp này.

## Tự xóa tài khoản — 26/12/2026

**Đang tắt.** Mục "Xóa tài khoản" ở cuối Cài đặt chỉ hiện khi đủ hai điều kiện: `ACCOUNT_DELETION` mở cho người đó và migration `202612260001_account_deletion.sql` đã chạy. Theo [thiết kế đã duyệt](../design/tu-xoa-tai-khoan-2026-12-26.md), xóa có hiệu lực ngay. [Các bước bật](../operations/account-deletion-rollout.md).

- **Bước 1:** hộp thoại nói sẽ mất gì và mời tải bản sao lưu (không bắt buộc). **Bước 2:** nhập mã gửi tới email; đúng mã chỉ mở khóa nút đỏ, bấm **Xóa vĩnh viễn** mới xóa. Mã quá 10 phút thì phải gửi mã mới.
- `POST /api/v1/account/delete` kiểm nguồn, người đang đăng nhập và thời điểm nhập mã trong chính token vừa được Auth xác nhận, rồi gọi `delete_account()`. Hàm không nhận tham số, giữ sáu khóa theo thứ tự chung rồi khóa bố cục Tổng quan, xóa 45 bảng và email đăng nhập trong một transaction.
- Mất câu trả lời giữa chừng: app báo "Chưa biết đã xóa xong chưa" và hỏi lại máy chủ. Máy chủ chờ lượt xóa còn đang chạy (tối đa 30 giây) kết thúc rồi mới trả lời. Chỉ báo đã xóa khi dịch vụ đăng nhập nói tài khoản không còn.
- Sau khi xóa: đăng xuất trên máy này, xóa lời nhắn đã lưu và trạng thái trang của người đó trên trình duyệt, các tab khác về trang đăng nhập.
- Đăng ký lại bằng email cũ là một tài khoản mới, trống; nhập lại được bản sao lưu.
- Bảng mới có `owner_id` phải thêm vào **hai** nơi: `delete-account.sql` và một migration mới thay `erase_account_rows()`. Quên thì cả hai từ chối xóa và nêu tên bảng; `tests/account-deletion-postgres.test.ts` cũng báo lỗi.

## Cài đặt theo giao diện mới — 25/12/2026

Trang Cài đặt dùng phần đầu trang chung; bốn lối tắt nằm ngay đầu trang. Sao lưu, khôi phục, danh sách mục đang có dữ liệu, cài lên màn hình chính và làm trống dữ liệu giữ nguyên các bước. Hai thẻ Sao lưu và Khôi phục trên máy tính cao theo nội dung của mình. Xem [quy ước](../04-ux-direction.md#quỹ-an-toàn-mục-tiêu-báo-cáo-cài-đặt-mới--25122026).
