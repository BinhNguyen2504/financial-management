# Tổng quan cá nhân hóa — cập nhật 29/10/2026

Tổng quan giữ số liệu quan trọng của năm module. Mặc định ban đầu có năm thẻ theo thứ tự Thu nhập, Chi tiêu, Tiết kiệm, Đầu tư, Quỹ an toàn; bố cục mặc định hiện tại có bảy thẻ (Chi tiêu, Cần chú ý, Thu nhập, Mục tiêu, Tiết kiệm, Đầu tư, Quỹ an toàn — xem mục bên dưới). Có 11 loại widget để tùy chỉnh (10 loại ban đầu, thêm thẻ Mục tiêu ngày 18/12/2026), mỗi loại tối đa một widget; có thể ẩn toàn bộ. Bố cục đã lưu được giữ nguyên, kể cả cấu hình sáu widget trước đây. Bộ mặc định mới chỉ dùng khi tài khoản chưa lưu cấu hình hoặc chọn Khôi phục mặc định rồi Lưu.

| Thẻ | Số liệu |
| --- | --- |
| Thu nhập | Tổng thực nhận tháng này; nhắc khoản thu cố định đã đến ngày nhận mà chưa nhập (không tính khoản chưa đến ngày) |
| Chi tiêu | Thực chi và mức tháng; cảnh báo vượt mức và tạm tính |
| Tiết kiệm | Tổng giá trị hoặc giá trị đã biết; cảnh báo thiếu/định giá cũ |
| Đầu tư | Tổng giá trị hoặc giá trị đã biết và lãi/lỗ chưa chốt; cảnh báo định giá |
| Quỹ an toàn | Tổng dự phòng, số tháng Emergency; cảnh báo nguồn tính quỹ thay đổi |

Thu nhập/Chi tiêu dùng tháng hiện tại; tài sản và quỹ tính đến hôm nay theo Asia/Ho_Chi_Minh. Không cộng các chức năng thành tài sản ròng hay số tiền có thể chi. Từ 26/11/2026, tổng Quỹ an toàn gồm danh mục Tiết kiệm đã gắn (chỉ đọc thêm sổ Tiết kiệm khi có liên kết), nên không cộng với số Tiết kiệm. Thu nhập chưa nhập khác với 0 đồng. Không tự truy cập ngân hàng hoặc giá thị trường.

## Widget tùy chọn

Cần chú ý chỉ tổng hợp module có widget đang hiển thị, kể cả widget phụ: Hũ theo dõi/Phân bổ thuộc Chi tiêu, Sổ sắp đáo hạn thuộc Tiết kiệm. Không kéo thêm nguồn của module đã ẩn. Nếu chỉ bật Cần chú ý hoặc lời nhắn, không đọc nguồn tài chính; hiển thị hướng dẫn bật widget module. Phần Chi tiêu mà Quỹ đọc nội bộ không tự đưa cảnh báo Chi tiêu vào Cần chú ý.

Phân bổ dùng bốn nhóm lớn nhất và Khác, giữ đúng tổng. Hũ theo dõi cho chọn tối đa năm hũ, giữ tham chiếu hũ ngừng/không còn trong tháng. Sổ sắp đáo hạn gồm sổ còn tiền gốc đã đến hạn hoặc đến hạn trong bảy ngày; trả tối đa năm dòng theo ngày và số lượng đầy đủ. Một chút bình yên không đọc nguồn tài chính.

## Tải dữ liệu và tùy chỉnh

GET `/api/v1/overview` trả `{ layout, today, fetchedAt, sources }`. Khi không có `widgets`, server đọc bố cục tài khoản rồi chọn đúng nguồn. Tham số `?widgets=…` phục vụ xem thử; response vẫn chứa bố cục đã lưu. Danh sách rỗng được hỗ trợ. Lần vào trang chỉ có một request dữ liệu Tổng quan, không gọi riêng layout, API từng module hoặc kiểm tra dữ liệu khôi phục. Các request Auth/hồ sơ của shell là độc lập.

Trước khi biết bố cục, hiển thị trạng thái đang tải chung, không dựng widget mặc định hoặc trạng thái bố cục trống. Lỗi đọc cấu hình hiện lỗi/thử lại; chỉ dùng mặc định khi xác nhận chưa có cấu hình. Không lấy mặc định để che lỗi thiếu migration.

GET/PUT `/api/v1/overview/layout` vẫn hoạt động. PUT nhận `schemaVersion`, danh sách widget theo thứ tự, `jarIds`, `expectedRevision`; trả `revision`. Xung đột 409 `LAYOUT_CONFLICT` giữ bản nháp và cho tải bản mới. Khôi phục mặc định chỉ đổi bản nháp. Xem thử đóng dialog nhưng giữ nháp; Hủy/Escape/đóng dialog bỏ nháp. Refresh không ghi đè nháp.

Mở tùy chỉnh, đổi thứ tự hoặc chọn hũ từ danh sách đã tải không tạo request đọc. Bật nội dung chưa có mới tải dữ liệu; danh sách hũ chỉ tải khi bật Hũ theo dõi. Dữ liệu thành công được giữ trong bộ nhớ của view/tài khoản để hỗ trợ hủy/bật lại; không lưu dữ liệu tài chính hoặc nháp vào localStorage.

Gợi ý khôi phục được bỏ khỏi Tổng quan. Người dùng khôi phục bản sao lưu tại Cài đặt.

## Đọc cơ sở dữ liệu

Luồng đọc riêng dùng một SELECT JSON cho mỗi nguồn cần thiết trong transaction có owner/RLS, không đọc audit, lịch sử lệnh, label trình bày hoặc tạo bản sao phục vụ ghi. Các nguồn dùng cùng một clock, được đọc độc lập; không cam kết snapshot toàn ứng dụng.

Thu nhập chỉ đọc tháng hiện tại. Chi tiêu dựng tháng hiện tại, giữ lịch sử/snapshot cần chuyển số dư. Tiết kiệm và Đầu tư giữ các revision cần tính đúng số dư; không lọc đơn giản theo tháng. Tiết kiệm dùng lại trạng thái khi ngày xem bằng hôm nay, tránh replay hai lần. Quỹ chia sẻ projection Chi tiêu trong request; khi Chi tiêu bị ẩn chỉ đọc header/quy tắc hũ cần kiểm tra nguồn quỹ. Phân bổ, danh sách hũ và danh sách đáo hạn chỉ tính/trả khi widget tương ứng bật.

Lỗi nguồn nằm tại widget; nguồn khác tiếp tục hiển thị. Refresh lỗi giữ số liệu thành công lần trước kèm cảnh báo. Lỗi Auth xóa số liệu và bản nháp khỏi view. Refresh theo foreground và nửa đêm Việt Nam, không polling. Trang await pageAccess; API private/no-store, PUT kiểm tra origin. Không thêm cache chia sẻ hoặc bảng tổng hợp.

Migration `202610290001_overview_layouts.sql` vẫn là điều kiện lưu cấu hình. Bảng có FORCE RLS và owner/revision; đọc tài khoản chưa cấu hình không tạo hàng. Layout nằm ngoài backup tài chính và kiểm tra tài khoản trống. Tối ưu lần này không thêm migration.

## Giao diện và tài liệu

Hai cột khi vùng nội dung từ 760px, còn lại một cột; dialog mobile toàn màn hình. Giữ thứ tự DOM/bàn phím, theme, sáng/tối, Việt/Anh và Privacy Mode. Landing dùng năm thẻ số liệu mẫu cố định, không đọc API tài khoản. Catalog, README, Help và tài liệu kiến trúc/UX được cập nhật cùng thay đổi.

Kết quả kiểm chứng tối ưu được ghi riêng trong `docs/07-validation.md`, tách local PostgreSQL/Auth double khỏi cloud và thiết bị thật. Lịch sử kiểm chứng triển khai widget ban đầu được giữ nguyên.

## Lời nhắn theo lượt đọc — 02/11/2026

Một chút bình yên dùng kho 200 cặp Việt/Anh chung toàn ứng dụng, mỗi bản tối đa 35 từ. Chuyển trang/reload đổi câu; đổi ngôn ngữ, theme, refresh số liệu hoặc chỉnh bố cục giữ câu. Nếu layout đang xem (kể cả draft) có peace, chỉ hiện trong widget; nếu không có thì hiện đầu trang. Chờ biết layout trước khi đặt câu, lỗi layout có thể hiện đầu trang và chuyển về widget sau retry mà không đổi câu. Không PUT, không thay mặc định/schema hoặc bỏ widget đã lưu. Preview công khai có một câu minh họa cố định. Xem [quote](quotes.md).

### Cải thiện thao tác — 04/11/2026

Đối chiếu [thiết kế dùng chung](workspace-comfort-2026-11-04.md): đầu trang gọn, bảo vệ nháp và giữ ngữ cảnh xem theo tài khoản trong phiên. Các lựa chọn nghiệp vụ, dữ liệu và lịch sử hiện có được giữ. Phần khôi phục/làm trống nằm sau lựa chọn giao diện trong Cài đặt; không thay điều kiện restore/reset.

### Tối ưu tải dữ liệu — 04/11/2026

Đối chiếu [hợp đồng dùng chung](performance-2026-11-04.md): đọc snapshot/projection, phản hồi view sau commit cho sáu sổ, chi tiết Báo cáo theo metric và foreground chống tải lặp ở Cài đặt. Giữ quy tắc tiền, lịch sử, phiên bản và owner/RLS; không thêm migration hoặc suy ra trạng thái cloud.


## Nội dung cho người dùng phổ thông — 04/11/2026

Đã rà soát cách gọi, hướng dẫn bắt đầu/đọc số liệu và khả năng tìm thao tác theo [bảng đối chiếu nội dung và tác vụ](friendly-content-2026-11-04.md). Giữ nguyên nghiệp vụ và dữ liệu; kết quả kiểm chứng mới ghi riêng trong nhật ký validation.

## Minh họa công khai — 05/11/2026

Preview landing giữ năm thẻ mặc định bằng dữ liệu cố định. Thứ tự câu nhắn, tiêu đề Tổng quan, hướng dẫn và thẻ theo workspace thật; không đặt kỳ chung cho các thẻ có phạm vi thời gian khác nhau. Nút Mở chuyển tới tab mẫu tương ứng và đưa focus về tab đó. Sidebar lấy thứ tự từ `navigationModules`, bỏ các đoạn giải thích dài. Bản mẫu không đọc API tài chính, không dùng tài khoản và không thực hiện tùy chỉnh/lưu bố cục; chi tiết tại [landing](landing.md#bố-cục-minh-họa-sát-ứng-dụng--04112026).

## Ba bước bắt đầu — 17/12/2026

Tài khoản mới thấy khối **Bắt đầu với ba bước** trên Tổng quan: ghi lương tháng này, tạo hũ đầu tiên, ghi số tiền đang để dành. Bước đã làm có dấu hoàn thành theo dữ liệu thật; nút chính luôn là bước chưa làm đầu tiên. Các thẻ số liệu được ẩn đến khi có hũ đầu tiên để trang không lặp lại nhiều thẻ trống.

Khối chỉ hiện khi người dùng chưa lưu bố cục riêng, mọi nguồn đã tải xong, và Tiết kiệm, Đầu tư, Quỹ đều chưa có dữ liệu. **Ẩn phần này** lưu theo tài khoản trong trình duyệt hiện tại; trình duyệt khác vẫn hiện lại. Không có API hay migration mới.

Thẻ Chi tiêu và thẻ hũ dùng cùng quy tắc [hũ chưa cập nhật số còn lại](expenses.md#form-tạo-hũ-ngắn-và-số-tiền-còn-lại--17122026): `expenseSummary` trả thêm `pending`, hũ chưa cập nhật hiện số tiền có trong hũ và không bị đếm là vượt mức.

## Còn bao nhiêu để chi — 18/12/2026

Thẻ đầu tiên của bố cục mặc định là Chi tiêu với số **Còn trong các hũ chi tháng này** (cùng quy tắc hũ chưa ghi khoản chi: tính là còn nguyên), dưới là Đã chi, Mức tháng và hũ chi nhiều nhất. Thứ tự mặc định mới: Chi tiêu, Cần chú ý, Thu nhập, Mục tiêu, Tiết kiệm, Đầu tư, Quỹ an toàn (bảy thẻ, 11 loại). **Cần chú ý** gọi tên từng hũ ("{hũ} vượt {số tiền}", "{hũ} chỉ còn {số tiền}") và mục tiêu quá hạn, mỗi dòng có Xem dẫn đến trang tương ứng. Thẻ **Mục tiêu** mới hiện tổng đã chuẩn bị, phần còn thiếu và số mục tiêu; server đọc thêm sổ Mục tiêu chỉ khi thẻ hoặc Cần chú ý bật.

Bố cục mà tài khoản đã lưu giữ nguyên; người dùng cũ chỉ thấy thứ tự mới khi chọn Khôi phục mặc định rồi Lưu. Lời nhắn Một chút bình yên vẫn ở đầu Tổng quan (từ 20/12/2026, trên điện thoại ≤700px lời nhắn hiển thị sau các thẻ); các trang khác đưa lời nhắn xuống cuối trang. Không có migration.

## Ngày giờ trên lời nhắn — 19/12/2026

Lời nhắn ở Tổng quan hiện thêm thứ, ngày dương lịch, ngày âm lịch kèm năm Can Chi và giờ:phút theo giờ Việt Nam, đổi mỗi phút. Không đọc API, không đổi bố cục/widget đã lưu. Chi tiết tại [lời nhắn](quotes.md#ngày-giờ-dươngâm-lịch-trên-tổng-quan--19122026).

## Số chính cao hơn trên điện thoại — 19/12/2026

Ở màn hình ≤700px, nút **Tùy chỉnh Tổng quan** nằm sau các thẻ (trên chú thích cuối trang) thay vì dưới tiêu đề, để số của thẻ đầu tiên lên cao hơn. Desktop giữ nút ở đầu trang. Chỉ một nút hiện ở mỗi bề rộng; đóng hộp thoại Tùy chỉnh trả focus về đúng nút đang hiện.

## Còn được tiêu mỗi ngày — 23/12/2026

Thẻ Chi tiêu có thêm số còn được tiêu mỗi ngày, không gồm các hũ người dùng đánh dấu cố định. Cách tính và giới hạn tại [đợt 9](ux-round-9.md#còn-được-tiêu-mỗi-ngày).

## Các số trên thẻ Chi tiêu cộng khớp — 22/12/2026

Thẻ Chi tiêu tính Tiền đã có trong hũ, Đã chi và Mức tháng trên cùng các hũ chi tháng với số Còn. Tiền dùng từ hũ tích lũy có dòng riêng. Chi tiết tại [đợt 8](ux-round-8.md#thẻ-chi-tiêu-ở-tổng-quan).

## Khối số chính — 23/12/2026

Khi thẻ Chi tiêu đứng đầu, số còn trong hũ chi tháng và số còn được tiêu mỗi ngày nằm trong một khối nền đậm, có hình hũ cho biết còn nhiều hay ít. Đổi thứ tự thẻ thì khối trở lại dạng thường. Chi tiết ở [đợt 9, phần B](ux-round-9b.md).

## Còn tiêu được — 25/12/2026

Số chính của thẻ Chi tiêu đổi tên từ "Còn trong các hũ chi tháng này" thành **Còn tiêu được**, cùng tên và cùng hàm tính với trang Chi tiêu, và không tính hũ đã ngừng. Tiền đã có trong hũ và lời nhắc số này không phải số dư tài khoản vẫn hiện trên thẻ; phép tính nằm trong **Vì sao ra số này?**. Chi tiết tại [đợt 10](ux-round-10.md#mỗi-tên-một-con-số).

## Giao diện mới — 25/12/2026

Chủ dự án duyệt mẫu rồi mới viết mã. Dữ liệu, API và bố cục đã lưu không đổi; không có migration.

- **Phần đầu.** Trên điện thoại, thanh trên cùng, ngày, âm lịch, giờ, số **Còn tiêu được** và chiếc hũ nằm chung một nền đậm. Khi thẻ Chi tiêu không đứng đầu hoặc đang tắt, phần đầu còn ngày giờ và tiêu đề. Trên máy tính, ngày giờ nằm dưới tiêu đề.
- **Số mỗi ngày** đứng ngay dưới số chính: "mỗi ngày, còn 7 ngày". Lời giải thích, Mức tháng và phần hũ tích lũy nằm trong **Vì sao ra số này?**.
- **Đã chi so với tháng.** Thanh cho biết đã chi bao nhiêu phần trăm tiền trong hũ, vạch đứng là phần tháng đã qua. Tính bằng BigInt trong `domain/overview/pace.ts`; ẩn khi đang che tiền hoặc hũ chưa có tiền.
- **Cần chú ý.** Mỗi việc một dòng có biểu tượng, bấm cả dòng để mở. **Chọn hũ cố định** hiện ở đây cho tới khi người dùng chọn lần đầu.
- **Các sổ của bạn.** Thu nhập, Tiết kiệm, Đầu tư và Quỹ an toàn đứng cạnh nhau thì nằm chung một thẻ, mỗi sổ một dòng, bấm cả dòng để mở. Xếp xen thẻ khác vào giữa thì tách ra; thứ tự người dùng đã lưu không bị đổi (`domain/overview/segments.ts`). Cảnh báo và lỗi tải vẫn hiện ở đúng dòng.
- **Thứ tự mặc định mới:** Chi tiêu, Cần chú ý, Thu nhập, Tiết kiệm, Đầu tư, Quỹ an toàn, Mục tiêu. Bố cục đã lưu giữ nguyên.
- **Lời nhắn** đứng cuối trang trên mọi màn hình, không còn kèm ngày giờ. Từ 26/12/2026: mỗi ngày một câu, nằm dưới Cần chú ý, có "Câu khác" và tắt được trong Cài đặt ([chi tiết](quotes.md#mỗi-ngày-một-câu--26122026)).

Bỏ: tiêu đề nhỏ của thẻ Chi tiêu, dòng mô tả dưới tiêu đề trang, các câu nhắc trùng nhau, và dòng bản quyền trên điện thoại.
