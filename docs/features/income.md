# Thu nhập — đặc tả đã xác nhận 15/10/2026

Module `/income` quản lý độc lập thu nhập thực nhận theo tháng. Không ghi ledger, không thay đổi số dư ngân hàng, không phân bổ vào hũ Chi tiêu. Dữ liệu chỉ được lưu cloud sau khi xác thực; không seed số tiền hoặc tên từ ảnh Notion.

Tinh chỉnh 26/10/2026: liên kết ngoài “Mở Supabase” trong trạng thái chưa cấu hình dùng `.external-link` chung: chữ đậm, màu theo theme, gạch chân luôn hiện và phản hồi hover/focus rõ ràng. Giữ đích mở tab mới.

## Danh mục và số thu

- Danh mục cố định có tên (1–100 ký tự), mô tả tùy chọn (tối đa 1.000 ký tự), tháng bắt đầu. Xuất hiện mỗi tháng, qua các năm đến khi ngừng. Không tự ghi số tiền.
- Một số thực nhận trên mỗi danh mục–tháng, có ghi chú tùy chọn. Lưu mới thay thế giá trị trước, không cộng thêm. Chấp nhận 0; xóa số thu trả về trạng thái chưa nhập.
- Khoản phát sinh có tên, mô tả tùy chọn, tháng, số tiền dương. Mỗi khoản lưu độc lập; không tạo danh mục dùng lại. Có sửa/xóa và giữ audit.
- Tiền VND nguyên, mỗi giá trị tối đa 24 chữ số, không âm. API dùng chuỗi; tính tiền bằng BigInt; PostgreSQL dùng numeric(24,0). Tổng nhiều khoản có thể vượt 24 chữ số, vẫn trả chuỗi chính xác.
- Chỉ ghi thực nhận tháng hiện tại hoặc quá khứ theo Asia/Ho_Chi_Minh. Tháng tương lai chỉ xem danh mục. Cho tạo cấu hình danh mục từ tháng tương lai.

## Hiệu lực và lịch sử

Sửa tên/mô tả từ tháng hiệu lực, giữ tên các tháng trước. Báo cáo nhóm theo ID; ô từng tháng vẫn hiển thị tên cũ nếu khác tên tổng hợp hiện trong kỳ. Không tách danh mục khi đổi tên.

Cập nhật 28/10/2026: Danh mục được xóa khỏi danh sách khi hiện không còn bản ghi số thu ở bất kỳ tháng/năm nào, kể cả sau khi đã xóa hết số thu cũ. Bản ghi 0 đồng vẫn chặn xóa. Audit cũ không chặn xóa danh mục và tiếp tục được giữ; danh mục dùng cờ deleted, không xóa vật lý. Khi còn số thu, dùng Ngừng từ tháng: bỏ dòng trống từ tháng đó, giữ các số thu đã ghi và cho sửa/xóa. Các cấu hình muộn hơn vẫn giữ tên/mô tả lịch sử nhưng bị đánh dấu ngừng để không tự khởi động lại danh mục. Không có tác vụ xóa dây chuyền tiền đã ghi.

Sửa/ngừng danh mục bắt buộc xem trước: phạm vi tháng hiệu lực trở đi, số dòng thay đổi ở các năm có cấu hình/dữ liệu và năm hiện tại; nêu rõ tiếp tục tác động các năm sau. Tổng tiền không đổi. Xóa số thu hoặc khoản phát sinh yêu cầu xác nhận số tiền/tháng. Audit trước/sau và command là lịch sử append-only.

## Báo cáo

- Bộ lọc năm, cả năm/quý/khoảng tháng, cố định/phát sinh, danh mục. Tổng luôn là **Tổng đã ghi nhận**, kèm số danh mục–tháng đã đến ngày nhận còn chưa nhập.
- Dấu `—` là chưa có số thu; `0 ₫` là đã nhập 0. Giá trị thiếu không trở thành 0 và đường xu hướng không nối qua tháng thiếu.
- Bảng hàng danh mục, hàng Thu phát sinh, cột tháng và tổng kỳ; mở chi tiết phát sinh. Tổng quý chỉ bao gồm giao của quý và khoảng đang lọc.
- Biểu đồ cột tháng, đường xu hướng, thanh tỷ trọng danh mục và cố định/phát sinh. Luôn có bảng thay thế và nhãn VND. Tỷ trọng bằng 0 khi tổng thực nhận bằng 0.
- CSV UTF-8 BOM có tổng tháng, dòng danh mục–tháng, từng khoản phát sinh và tổng kỳ theo cùng bộ lọc; ô trống giữ ý nghĩa chưa nhập, escape dấu nháy/xuống dòng và vô hiệu công thức trong trường văn bản.

## API v1

Mọi endpoint xác thực cookie hoặc Bearer; chủ sở hữu chỉ lấy từ Auth đã kiểm chứng. Response có `Cache-Control: private, no-store`. Cookie mutation phải đúng origin. Không cho browser/PostgREST ghi trực tiếp.

| Endpoint                                                     | Hợp đồng                                                           |
| ------------------------------------------------------------ | ------------------------------------------------------------------ |
| `GET /api/v1/income?year=2026`                               | `{book, rows, year, today}`; book null khi chưa có dữ liệu         |
| `GET /api/v1/income/reports?year=2026&from=1&to=12&kind=all` | Báo cáo từ hàm tổng hợp chung; thêm categoryId để lọc danh mục     |
| `GET /api/v1/income/reports?...&format=csv`                  | Xuất CSV đúng bộ lọc                                               |
| `POST /api/v1/income/preview`                                | Kiểm tra command và xem ảnh hưởng, không ghi dữ liệu/version/audit |
| `POST /api/v1/income/commands`                               | Lưu transaction, audit, kết quả chống retry trùng                  |

Command: `{id: UUID, expectedVersion: number, action}`. Các action: createCategory (có `receiveDay` tùy chọn), configureCategory (có `receiveDay` tùy chọn), stopCategory, deleteCategory, setMonthly, clearMonthly, upsertOneOff, deleteOneOff. Schema TypeScript/Zod trong `src/domain/income/schema.ts` là hợp đồng chi tiết. Phiên bản sổ ban đầu bằng 0; command đầu tự tạo sổ, không cần thao tác khởi tạo riêng.

409 VERSION_CONFLICT giữ form và yêu cầu tải dữ liệu mới trước khi thử lại. Retry cùng ID/nội dung trả kết quả cũ; tái dùng ID với nội dung khác trả 409 IDEMPOTENCY_CONFLICT. Lỗi Auth tạm thời hoặc storage trả 503, không giả thành đăng xuất. Không lưu tài chính/form vào localStorage hoặc service worker.

## Migration và nghiệm thu

Áp dụng `202610150001_expenses.sql` trước, rồi `202610150002_income.sql`. Tiếp tục dùng role runtime expense_api; không đổi kết nối admin thành runtime. Migration mới thêm bảng income_* và policy RLS, không sửa dữ liệu Chi tiêu. Xem hướng dẫn cloud chung.

Chạy npm test, npm run test:db, npm run test:e2e, npm run typecheck, npm run build với Node 22. Runner DB/e2e nạp tất cả migration theo thứ tự vào cluster PostgreSQL local riêng. Browser dùng Auth contract double local, không phải xác nhận Supabase production. Chưa bao gồm deploy, dự báo, khóa năm, import hoặc ghi offline.

## Giao diện chi tiết — 18/10/2026

Chi tiết thu phát sinh có tổng kỳ, số khoản, tìm kiếm và 20 dòng/trang. Sửa/xóa qua dialog con quay lại danh sách đã cập nhật, giữ bộ lọc. Xem trước đổi cấu hình hiển thị đầy đủ thay đổi có nhãn Trước/Sau và phân trang, thay cho giới hạn 24 dòng. Xem [quy chuẩn dialog](ui-feedback.md).

## Cập nhật khi quay lại — 19/10/2026

Giữ dữ liệu, bộ lọc và bản nháp khi quay lại tab; cập nhật ngầm nếu lần đọc thành công đã qua 60 giây. Reconnect/đổi ngày Việt Nam kiểm tra sớm hơn, tối thiểu 5 giây giữa các lần tải tự động, không tạo request trùng khi đang tải. Đổi năm bỏ view năm cũ và tải ngay theo năm mới. Lưu và thử lại không bị thời gian chờ này giới hạn. Lỗi mạng giữ view; lỗi 401 xóa view và yêu cầu đăng nhập. Không lưu dữ liệu tài chính vào storage trình duyệt.

## Nhập bổ sung và trạng thái — 19/10/2026

Danh mục chưa nhập, đã ghi 0 và đã ngừng có dấu hiệu riêng. Báo cáo liệt kê tháng/danh mục thiếu và cho nhập ngay từ ô được đánh dấu; không mở nhập cho tháng tương lai hoặc ngoài thời gian hoạt động. Lưu giữ bộ lọc/vị trí báo cáo. Form sửa không đổi dữ liệu vô hiệu nút Lưu/Xem trước. Cột/đường có tooltip hỗ trợ hover, bàn phím và chạm, tuân theo ẩn tiền. Xem [ma trận UI](interface-feedback-2026-10-19.md).

## Help theo ngữ cảnh — 20/10/2026

Giải thích nguồn cố định khác số tiền cố định, thu phát sinh, chưa nhập/0 và lưu thay thế số tháng. Hướng dẫn bám nút Lưu cho tạo/nhập, xem trước cho sửa/ngừng danh mục. Xem [Help theo từng trang](help.md).

## Phản hồi nhập liệu — 21/10/2026

Số tiền thực nhận có dòng đọc VND dưới ô; dấu `*` đặt sát nhãn. Lỗi từ kiểm tra và API xuất hiện tại trường, có focus khi gửi. Toast xác nhận kết quả ghi; mất phản hồi ghi được mô tả là chưa rõ kết quả, giữ nội dung và mã yêu cầu để thử lại.

## Anh/Việt — 22/10/2026

Giao diện, Help và thông báo dùng ngôn ngữ trong Cài đặt; định dạng vi-VN/en-GB, vẫn VND và giờ Việt Nam. Tên/ghi chú và dữ liệu tài chính giữ nguyên. CSV nhận `locale=vi|en` (mặc định vi), dịch tên cột/nhãn hệ thống nhưng giữ số/ngày dạng chuẩn và chống công thức CSV. Không có migration hay đổi cấu trúc backup. Xem [đặc tả ngôn ngữ](localization.md).

## Bố cục và cuộn — 23/10/2026

Bộ chọn kỳ hiển thị mũi tên hai đầu, tab một hàng cuộn ngang khi thiếu chỗ. Bảng có hàng cơ sở 48px; ô chưa nhập giữ vùng chạm 44px và không cộng padding dọc. Nút chọn cột đứng ngoài vùng cuộn ngang. Xem [ma trận rà soát](layout-scroll-2026-10-23.md).

## Tỷ lệ minh họa tiêu đề — 26/10/2026

Giữ cảnh thu hoạch theo năm theme, chuyển sang bố cục tiêu đề chung với khung hình lớn 240–320px trên desktop/tablet, 216px ở hàng riêng trên điện thoại. Chữ có đủ chiều ngang, Help và lời nhắc hàng ngày giữ chức năng hiện có. Xem [chủ đề giao diện](themes.md).

## Chọn năm/tháng trực tiếp — 28/10/2026

_Từ 25/12/2026 thay bằng [bộ chọn tháng chung](../04-ux-direction.md#tổng-quan-mới-và-bộ-chọn-tháng--25122026)._ Bỏ nút tháng trước/sau, giữ hai select Năm và Tháng cùng hàng như Chi tiêu, kể cả ở 320px. Chọn năm trong 2000–2099 tải đúng dữ liệu năm; chọn tháng vẫn giữ tab và bộ lọc báo cáo. Bàn phím Tab đi từ Năm đến Tháng; tháng tương lai tiếp tục chỉ xem, chưa ghi thực nhận. Quy tắc này thay thế phần mũi tên trong mục bố cục 23/10, không đổi dữ liệu hay API.

## Tổ chức source — 28/10/2026

Editor và workspace Thu nhập tách điều phối state khỏi hiển thị; dựng action và xuất CSV có bản dịch nằm ở phần riêng. Giữ bộ chọn kỳ, bản nháp, dữ liệu chính xác và hành vi reload hiện có. Không đổi HTTP/schema hoặc áp migration cloud. Xem [hướng dẫn bảo trì](../11-source-maintenance.md) và [bằng chứng kiểm tra](../07-validation.md).

### Nhất quán toàn ứng dụng — 28/10/2026

Đã đối chiếu nội dung, cỡ chữ, dialog/menu và bộ chọn kỳ với [quy tắc dùng chung](usability-consistency-2026-10-28.md). Giữ quy tắc nghiệp vụ, lịch sử và giới hạn chức năng; kết quả kiểm chứng ghi riêng theo môi trường.

## Quy tắc xóa và tag — 28/10/2026

Điều kiện Xóa/Ngừng kiểm tra toàn bộ sổ, không giới hạn năm đang xem. Sau khi xóa số thu cuối cùng, thao tác chuyển sang Xóa; danh mục đã ngừng hoặc chưa bắt đầu cũng xóa được khi không còn số thu. Server kiểm tra lại trong transaction và giữ version conflict/idempotency. Xem [đặc tả thay đổi và tag dùng chung](income-tags-2026-10-28.md).

## Responsive và nội dung phổ thông — 29/10/2026

Nhóm khoản thu thiếu mở/đóng bằng thành phần chung, giữ trạng thái mở mặc định khi chỉ có một tháng. Thông báo chưa xác nhận lưu được rút gọn, cơ chế giữ bản nháp và tránh trùng giữ nguyên. Xem [quy tắc và kiểm chứng](responsive-disclosures-2026-10-29.md).

### Cải thiện thao tác — 04/11/2026

Đối chiếu [thiết kế dùng chung](workspace-comfort-2026-11-04.md): đầu trang gọn, bảo vệ nháp và giữ ngữ cảnh xem theo tài khoản trong phiên. Các lựa chọn nghiệp vụ, dữ liệu và lịch sử hiện có được giữ. Phần khôi phục/làm trống nằm sau lựa chọn giao diện trong Cài đặt; không thay điều kiện restore/reset.

### Tối ưu tải dữ liệu — 04/11/2026

Đối chiếu [hợp đồng dùng chung](performance-2026-11-04.md): đọc snapshot/projection, phản hồi view sau commit cho sáu sổ, chi tiết Báo cáo theo metric và foreground chống tải lặp ở Cài đặt. Giữ quy tắc tiền, lịch sử, phiên bản và owner/RLS; không thêm migration hoặc suy ra trạng thái cloud.

## Nội dung cho người dùng phổ thông — 04/11/2026

Đã rà soát cách gọi, hướng dẫn bắt đầu/đọc số liệu và khả năng tìm thao tác theo [bảng đối chiếu nội dung và tác vụ](friendly-content-2026-11-04.md). Giữ nguyên nghiệp vụ và dữ liệu; kết quả kiểm chứng mới ghi riêng trong nhật ký validation.

## Ngày nhận tiền hằng tháng — 25/11/2026

Mỗi nguồn thu đều đặn có **ngày nhận trong tháng** (`receiveDay`, 1–31). Trước đây app nhắc nhập mọi khoản thu cố định ngay từ đầu tháng dù tiền chưa về; nay chỉ nhắc từ ngày nhận trở đi.

- **Lưu trữ:** trường tùy chọn trong từng phần tử `rules` (jsonb, theo tháng hiệu lực như tên/mô tả). Không có migration, không đổi bảng `income_monthly` hay số đã nhập. Rule chưa có trường được đọc là **ngày 1**, tức hành vi cũ không đổi; người dùng tự đặt ngày cho từng khoản sau khi cập nhật.
- **Hiệu lực:** đổi ngày qua Sửa danh mục (có xem trước, hiện “Nhận ngày N” trước/sau) và áp dụng từ tháng hiệu lực trở đi; tháng trước giữ ngày cũ, còn cấu hình đã đặt ở tháng muộn hơn giữ ngày riêng của nó (như tên và mô tả). Sửa tên/mô tả không kèm ngày giữ ngày hiện có; Ngừng giữ ngày.
- **Đến ngày:** `isIncomeDue` (domain) dùng chung cho trang Thu nhập, Báo cáo (cột “chưa nhập”, CSV) và widget Tổng quan. Tháng quá khứ luôn đến hạn; tháng hiện tại đến hạn khi ngày hôm nay (Asia/Ho_Chi_Minh) ≥ ngày nhận; ngày 29–31 ở tháng ngắn tính là ngày cuối tháng; tháng tương lai không đến hạn.
- **Không chặn nhập:** trước ngày nhận app không nhắc nhưng vẫn cho ghi số thực nhận (phòng tiền về sớm). Tháng tương lai vẫn chỉ xem.
- **Ba trạng thái trên tab Tháng:** _Chưa đến ngày nhận_ (nhãn thông tin, viền nét đứt, không tính vào “thiếu”), _Chưa nhập_ (nhãn cam, viền cam, khi đã đến ngày) và đã ghi số tiền (viền xanh lá). Mỗi dòng ghi “Nhận ngày N hằng tháng”; tab Nguồn thu đều đặn cũng hiện ngày. Câu tóm tắt nêu số khoản chưa đến ngày nhận.
- **Backup:** `receiveDay` là trường tùy chọn, không có giá trị mặc định trong schema backup (jsonb được so sánh nguyên văn sau khôi phục). Backup cũ khôi phục bình thường; `schemaVersion` giữ 3. Bản sao lưu xuất sau khi đặt ngày không đọc được bằng bản code cũ.

## Chống trùng tên, thao tác danh mục và ô thiếu trong bảng — 25/11/2026

- **Chống trùng tên:** tạo nguồn thu mới hoặc đổi tên nguồn không được trùng tên nguồn khác chưa xóa. So sánh không phân biệt hoa/thường và khoảng trắng thừa, **giữ dấu** (“Lương” khác “Luong”); so với tên có hiệu lực ở tháng hiệu lực, ở tháng hiện tại và mọi lần bắt đầu hoặc đổi tên sau tháng hiệu lực (kể cả đã hẹn trong tương lai). Nguồn đã Ngừng vẫn tính vì còn hiện trong báo cáo và lịch sử; muốn dùng lại tên thì đổi tên nguồn cũ. Lỗi `DUPLICATE_NAME` (422) hiện ngay dưới ô Tên, không ghi dữ liệu, không tăng version, không thêm audit. Chỉ kiểm tra khi tạo mới hoặc **tên thay đổi**: sửa mô tả/ngày nhận mà giữ tên thì không kiểm tra, nên dữ liệu cũ đã trùng vẫn sửa và nhập số được; backup cũ chứa tên trùng vẫn khôi phục. Thu phát sinh được lặp tên (ví dụ “Thưởng”).
- **Tab Nguồn thu đều đặn:** Sửa, Ngừng từ tháng và Xóa đều là nút chữ kèm icon (như Nhập tiền/Sửa số thu); `aria-label` giữ nguyên.
- **Bảng thu nhập:** ô “—” (chưa nhập) là dấu gọn cao khoảng 28px, căn cùng mép phải với số trong cột và không làm hàng cao hơn; vùng bấm vẫn 44px nhờ vùng mở rộng trong suốt quanh nút.
- **Về kỳ hiện tại:** nút nằm ngay dưới hai ô chọn năm/tháng, hiện khi đang xem kỳ khác; “Đặt lại bộ lọc” của Báo cáo vẫn ở hàng riêng.

## Thêm lương cùng số tiền — 17/12/2026

- Khi chưa có nguồn thu đều đặn, nút chính là **Thêm lương**: mở form nguồn thu với tên "Lương" điền sẵn. Form tạo nguồn có ô **Số tiền đã nhận** tùy chọn cho tháng bắt đầu; để trống thì chỉ tạo nguồn như trước.
- **API.** `createCategory` nhận thêm `amount` (chuỗi VND, tùy chọn). Nguồn thu và số thực nhận của tháng bắt đầu được lưu trong cùng một lệnh. Tháng bắt đầu ở tương lai kèm số tiền bị từ chối, theo quy tắc hiện có là chỉ ghi thực nhận ở tháng hiện tại hoặc quá khứ.
- Khi chưa có nguồn nào, trang nói đúng là chưa thêm nguồn thu, không còn báo "Đã ghi nhận đủ". Thông báo đã ghi đủ chỉ hiện khi có ít nhất một nguồn cần ghi.

## Cách gọi và lối tắt Ghi — 18/12/2026

"Danh mục" → **nguồn thu**, "Thu phát sinh" → **Khoản thu khác**. Nút Ghi → **Vừa nhận tiền** ở thanh dưới mở `/income?add=income`: thiếu đúng một nguồn thu tháng này thì mở form nhập của nguồn đó, thiếu nhiều nguồn thì đưa về danh sách, chưa có nguồn thì mở form khoản thu khác. Không đổi dữ liệu hay API.

Từ 25/12/2026, **Vừa nhận tiền** mở ngay trong form Ghi, chọn nguồn thu tại đó và không chuyển trang; địa chỉ trên vẫn dùng được. [Chi tiết](ux-round-9.md#ba-mục-trong-form-ghi--25122026).

## So với tháng trước — 20/12/2026

Dưới "Tổng đã ghi nhận" có dòng tham chiếu tháng trước: tháng đang chạy ghi "Cả tháng …: số tiền"; tháng đã qua ghi thêm "tháng này nhiều hơn/ít hơn x%" (BigInt, làm tròn nửa lên; tháng trước bằng 0 hoặc bằng nhau thì chỉ ghi số). Ẩn với tháng tương lai, khi tháng trước chưa có số đã nhận, và ở tháng 1 (sổ theo năm không có tháng 12 năm trước). Chế độ ẩn số giữ chữ, giấu số.

## Giao diện mới — 25/12/2026

Trang dùng chung phần đầu với Tổng quan và Chi tiêu ([quy ước](../04-ux-direction.md#thu-nhập-tiết-kiệm-đầu-tư-mới--25122026)).

- **Đã nhận trong tháng** là số chính. Mực trong hũ là số nguồn thu đã nhập trên số nguồn đã đến ngày nhận. Bên dưới là câu tình trạng và số của tháng trước.
- Thẻ trắng tách **Từ nguồn đều đặn** và **Từ khoản thu khác**.
- **Nguồn chưa nhập đứng đầu danh sách**, có nút **Nhập tiền** ngay trên hàng. Nguồn đã nhập có nút sửa và xóa. Danh sách nhắc riêng trước đây lặp lại các hàng này nên bỏ khỏi tab tháng; tab Báo cáo vẫn giữ.
- Thêm nguồn thu nằm cuối danh sách nguồn thu. **Thêm khoản thu khác** có ở cả ba tab.

Không đổi cách tính, dữ liệu, API hay CSV.
