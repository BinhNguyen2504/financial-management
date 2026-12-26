# Xác minh

## Tự xóa tài khoản, đang tắt — 26/12/2026

- Môi trường: Claude cloud, Node 22, PostgreSQL 16 tạm, build production cô lập và Auth double; Chromium máy tính và mô phỏng iPhone 13.
- Cổng mã: lint, kiến trúc (420 tệp, 0 vi phạm), định dạng, 636 kiểm thử đơn vị và typecheck đạt trên máy; build đạt trong CI.
- `npm run test:db`: 154/154. Ba tài khoản đủ sáu trang: xóa một, hai tài khoản kia giống hệt từng dòng; bảng thiếu trong danh sách hoặc không xóa được email thì hoàn lại hết; `anon`, kết nối khác và gọi thẳng hàm trong bị từ chối; chờ lượt ghi đang chạy; ghi, làm trống đến muộn bị từ chối; nhập lại bản sao lưu vào tài khoản mới; áp migration hai lần không đổi dòng nào; chạy được bằng role mô phỏng quản trị Supabase và dừng trước khi tạo gì nếu thiếu quyền.
- CI trên nhánh làm việc (`bb65b3c`) qua đủ sáu phần: 731 ca trình duyệt qua, 15 bỏ qua, 0 hỏng. Ca mới: đi hết luồng, đổi ý ở từng bước, mã sai, mã quá 10 phút, mất yêu cầu và mất câu trả lời, hai tab, người khác giữ nguyên dữ liệu, axe trong hộp thoại, và trạng thái tắt không nhắc gì trong Cài đặt.
- Rà soát độc lập (invariant-reviewer): không thấy đường xóa nhầm người khác hay xóa dở dang. Đã sửa: Kiểm tra lại từng có thể báo "vẫn còn" khi lượt xóa chưa xong; thêm khóa bố cục Tổng quan; khoảng cách khi nhảy tới mục.
- Xem bằng mắt: từng bước ở 390 và 1440px, nền sáng và tối, tiếng Việt.
- Giới hạn: chưa chạy migration trên Supabase thật; chưa xác nhận trên Auth thật rằng làm mới phiên giữ nguyên giờ nhập mã; chưa thử iPhone thật, Safari hay người dùng thật.
- Đã rà tài liệu: README, backup, kiến trúc, triển khai, trang giới thiệu, Hướng dẫn, `.env.example`, bản thiết kế, bàn giao và hai tệp vận hành mới. `catalog.ts` và chữ trên trang giới thiệu không đổi vì nút đang tắt.

## Gỡ hai trang "Sắp có" — 26/12/2026

- Môi trường: Claude cloud, Node 22, build production cô lập, Auth double và PostgreSQL tạm; Chromium máy tính và mô phỏng iPhone 13.
- Cổng mã: lint, kiến trúc (413 tệp, 0 vi phạm), định dạng, 622 kiểm thử đơn vị và typecheck đạt trên máy; build đạt trong CI.
- Trình duyệt trên máy: mười spec liên quan, 112 ca qua. CI trên nhánh làm việc (`7adc5fd`) qua đủ sáu phần: 719 ca qua, 15 bỏ qua, 0 hỏng.
- Ca mới: địa chỉ cũ `/accounts` và `/transactions` trả 404 và có đường về Tổng quan; liên kết đăng nhập cũ mở Tổng quan; Cài đặt không còn liên kết tới hai trang này.
- Xem bằng mắt: Cài đặt và trang "Không tìm thấy" ở 390 và 1440px, nền sáng, tiếng Việt.
- Giới hạn: chưa thử iPhone thật, Safari hay người dùng thật; chưa mở bản đang chạy.
- Đã rà tài liệu: `catalog.ts`, kiến trúc, quy ước UX, Hướng dẫn, trang giới thiệu và bàn giao; README không cần đổi.

## Lời nhắn, bộ hình mới và trang giới thiệu — 26/12/2026

- Môi trường: Claude cloud, Node 22, build production cô lập, Auth double và PostgreSQL tạm; Chromium máy tính và mô phỏng iPhone 13.
- Cổng mã: lint, kiến trúc (415 tệp, 0 vi phạm), định dạng, 622 kiểm thử đơn vị và typecheck đạt trên máy; build đạt trong CI.
- CI trên nhánh làm việc: lời nhắn (`de3b506`) và bản cuối (`55df6ba`) đều qua đủ sáu phần trình duyệt. Bản cuối: 717 ca qua, 15 bỏ qua, 0 hỏng.
- Ca mới: hình ba quỹ khác nhau ở từng mức và tăng dần, năm chủ đề; đường lên núi của Mục tiêu dài theo mục tiêu xếp đầu, điện thoại và máy tính; trang giới thiệu không nhắc module `planned`, đầu trang khi đã đăng nhập không có nút Vào ứng dụng.
- Xem bằng mắt với dữ liệu mẫu và tài khoản mới: Quỹ, Mục tiêu, Báo cáo, Đầu tư, Chi tiêu, Tổng quan ở một số chủ đề, cỡ màn hình, nền sáng và tối; trang giới thiệu ở 390, 1024 và 1440px, có và không đăng nhập, Việt và Anh.
- Giới hạn: chưa thử iPhone thật, Safari hay người dùng thật; chưa mở bản đang chạy.
- Đã rà tài liệu: README, Quỹ an toàn, Mục tiêu, lời nhắn, chủ đề, trang giới thiệu, quy ước UX, hai bản đánh giá và bàn giao; `catalog.ts` chỉ thêm dòng lời nhắn ở Tổng quan, trạng thái module không đổi.

## Nước trong hũ ở nền tối — 26/12/2026

- Môi trường: Claude cloud, Node 22, build production cô lập, Auth double và PostgreSQL tạm; Chromium máy tính và mô phỏng iPhone 13.
- Cổng mã: lint, kiến trúc (409 tệp, 0 vi phạm), định dạng, 625 kiểm thử đơn vị và typecheck đạt trên máy; build đạt trong CI.
- Trình duyệt trên máy: `visual-themes`, `overview`, `landing`, `funds`, `layout-guard` 115 qua, 1 bỏ qua, 0 hỏng. CI trên nhánh làm việc (`645e256`) qua đủ sáu phần trình duyệt.
- Ca mới: nước khác thành hũ ít nhất 3 lần ở Tổng quan và trang giới thiệu, năm chủ đề, sáng và tối; nút Hướng dẫn của Tổng quan nằm cạnh ngày ở 320 và 390px.
- Xem bằng mắt: Tổng quan ở 390px với năm chủ đề, sáng và tối; Quỹ an toàn ở 390px với năm chủ đề, nền tối; bảng mọi hình minh họa.
- Giới hạn: chưa thử iPhone thật, Safari hay người dùng thật; chưa mở bản đang chạy.
- Đã rà tài liệu: cập nhật quy ước UX, bàn giao và hai bản đánh giá ([hình minh họa](audits/2026-12-26-illustrations.md), [lời nhắn](audits/2026-12-26-quotes.md)); catalog, README và chữ trên landing không cần đổi.

## Trang giới thiệu mới — 25/12/2026

- Môi trường: Claude cloud, Node 22, build production cô lập, Auth double và PostgreSQL tạm; Chromium máy tính và mô phỏng iPhone 13.
- Cổng mã: lint, kiến trúc (409 tệp, 0 vi phạm), định dạng, 625 kiểm thử đơn vị, typecheck và build đều đạt. Ca đơn vị mới kiểm các số minh họa khớp nhau.
- Trình duyệt: các spec chạm tới trang giới thiệu, ngôn ngữ, SEO, chủ đề, ô chọn, cuộn, Quỹ an toàn, Hướng dẫn, lời nhắn và trang Dữ liệu của bạn đều qua sau khi sửa. Kỳ vọng theo tiêu đề, màu và bố cục mới được cập nhật; không xóa ca nào. Thêm ca bấm hũ: số giảm đúng, không xuống dưới 0, "Làm lại" trả về ban đầu, không gọi API tài chính.
- Lỗi thật tìm ra và đã sửa: bản xem thử trên máy tính cao hơn 1.000px; ở bản nháp, chữ trong hũ chạm nhau ở 320px, chữ 200% chồng lên nhau và nước trong hũ quá mờ ở nền tối.
- Xem bằng mắt: khách ở 320, 390, 768 và 1440px, tiếng Anh, chữ 200%, tắt JavaScript; người đã đăng nhập với năm chủ đề, sáng và tối.
- Tắt JavaScript thì vẫn đọc được cả trang, nhưng các nút thử hũ không phản hồi.
- Giới hạn: chưa thử iPhone thật, Safari, trình đọc màn hình hay người dùng thật; chưa mở bản đang chạy.

## Quỹ an toàn, Mục tiêu, Báo cáo, Cài đặt mới — 25/12/2026

- Môi trường: Claude cloud, Node 22, build production cô lập, Auth double và PostgreSQL tạm; Chromium máy tính và mô phỏng iPhone 13.
- Cổng mã: lint, kiến trúc (406 tệp, 0 vi phạm), định dạng, 624 kiểm thử đơn vị và typecheck đều đạt. Hai ca đơn vị mới so từng tháng của biểu đồ sáu tháng với báo cáo của tháng đó.
- Trình duyệt: chạy các spec chạm tới bốn trang. Lỗi thật tìm ra và đã sửa: hàng nút trong lịch sử Quỹ tràn 10px khi khung hẹp. CI trên nhánh (commit `e6c779f`) tìm thêm một lỗi thật: phần trăm rất dài trên thẻ quỹ làm trang tràn ngang ở 320 và 390px; nay số đó xuống dòng. Các ca hỏng khác do kiểm thử còn trỏ vào cách sắp cũ (ô chọn loại kỳ, phần trăm "50,00%", bộ lọc Mục tiêu trên điện thoại, thứ tự phím Tab ở Cài đặt); đã cập nhật, không xóa ca nào. Ca kiểm số 24 chữ số nay gồm cả Quỹ, Mục tiêu và Báo cáo; thêm ca bấm một trong sáu tháng gần đây và ẩn số tiền. CI trên nhánh (commit `89f16fb`) qua cả cổng mã, build và sáu phần kiểm thử trình duyệt.
- Xem bằng mắt: bốn trang ở 320, 390 và 1440px, nền tối, tiếng Anh với bốn chủ đề khác nhau, chữ 200%; Thông tin cá nhân và trang "Sắp có" trên điện thoại.
- So chức năng bản cũ và bản mới bằng máy: [bảng so](audits/2026-12-25-feature-parity.md#quỹ-an-toàn-mục-tiêu-báo-cáo-cài-đặt--đã-viết-mã-25122026).
- Giới hạn: chưa thử iPhone thật, Safari, trình đọc màn hình hay người dùng thật; chưa mở bản đang chạy.

## Thu nhập, Tiết kiệm, Đầu tư mới — 25/12/2026

- Môi trường: Claude cloud, Node 22, build production cô lập, Auth double và PostgreSQL tạm; Chromium máy tính và mô phỏng iPhone 13.
- Cổng mã: lint, kiến trúc (404 tệp, 0 vi phạm), định dạng, 622 kiểm thử đơn vị, typecheck và build đều đạt.
- Runner trình duyệt và SEO nay build bằng Turbopack như bản đang chạy. Bộ trình duyệt đầy đủ trên bản trước thay đổi này (commit `31fb4a1`), build kiểu mới: 701 ca qua, 15 bỏ qua, không ca nào hỏng.
- Bản mới: chạy các spec chạm tới ba trang. Phần lớn ca hỏng do còn trỏ vào khối cũ, đã cập nhật, không xóa ca nào. Hai lỗi thật tìm ra và đã sửa: bản tiếng Anh của Đầu tư tràn ngang 21px ở 375–390px; hàng nút xuống hai dòng ở 360px. CI chạy trọn bộ trước khi lên `main`.
- Xem lại bằng mắt ở 360px, tiếng Anh, ba chủ đề và chế độ ẩn số tiền: tìm thêm hai lỗi và đã sửa. Mở "Thao tác khác" làm thẻ trắng đè lên thanh điều hướng dưới; nay menu tự cuộn cho đủ phía trên thanh, và `layout-guard` kiểm điều này. Hai nút tiếng Anh xuống hai hàng ở 360px; nay một hàng (320px vẫn hai hàng).
- CI trên nhánh (commit `ae62b03`) có 7 ca hỏng, tìm thêm hai lỗi thật ở hàng "Vốn / Tiền chờ" của Đầu tư và đã sửa: số 24 chữ số làm trang tràn ngang và hộp thoại lệch theo; chữ 200% làm tràn 24px. Thêm ca kiểm số 24 chữ số cho cả ba trang. Hai lỗi nhỏ còn lại: chữ ẩn của nút "?" bị tính là ngắt dòng; ca kiểm cuộn đo ở vị trí mà tab ngắn hơn không có.
- So chức năng bản cũ và bản mới bằng máy: [bảng so](audits/2026-12-25-feature-parity.md#thu-nhập-tiết-kiệm-đầu-tư--đã-viết-mã-25122026).
- Giới hạn: chưa thử iPhone thật, Safari hay người dùng thật; chưa mở bản đang chạy.

## Thanh tiến độ của hũ lệch hàng trên bản đang chạy — 25/12/2026

- Chủ dự án thấy trên iPhone: thanh tiến độ dày lên và "100%" rơi khỏi hàng ở Chi tiêu.
- Nguyên nhân: `zen.css` và `expenses.css` cùng đặt kiểu cho `.jar-progress` với độ ưu tiên bằng nhau, nên tệp tải sau thắng. Bộ kiểm thử trình duyệt build bằng webpack, còn bản đang chạy build bằng Turbopack và xếp CSS theo thứ tự khác; vì vậy bộ kiểm thử không thấy lỗi.
- Sửa: chỉ còn một nơi đặt kiểu cho thanh này. Thêm ca kiểm vị trí của thanh và số phần trăm trong `layout-guard.spec.ts`; trên build Turbopack, ca này hỏng với CSS cũ và qua với CSS mới, cả máy tính lẫn mô phỏng iPhone.
- Môi trường: Claude cloud, Node 22, PostgreSQL tạm, Chromium. Chưa thử lại trên iPhone thật.

## Chi tiêu mới và khung hộp thoại — 25/12/2026

- Môi trường: Claude cloud, Node 22, build production cô lập, Auth double và PostgreSQL tạm; Chromium máy tính và mô phỏng iPhone 13.
- Cổng mã: lint, kiến trúc (400 tệp, 0 vi phạm), định dạng, 622 kiểm thử đơn vị, typecheck và build đều đạt.
- Trình duyệt, chạy đủ bộ chia ba phần: 668 ca qua, 13 bỏ qua, 29 hỏng. Đã sửa rồi chạy lại mọi tệp có ca hỏng cùng các tệp dùng chung bộ lọc và hộp thoại; tất cả đều qua. Chưa chạy lại trọn bộ một lượt trên máy này, CI làm việc đó.
- Lỗi thật của giao diện mới do bộ này bắt được và đã sửa: tên tháng trên nền đậm thiếu tương phản; "Đặt lại bộ lọc" hiện ra đẩy các ô lọc xuống khi đang chọn; viền ô xác nhận làm trống dữ liệu quá nhạt; thông báo trên thanh dưới che dòng hũ cuối trang; số bộ lọc đang chọn làm hàng nút xuống dòng. Khi rà thêm: đổi loại ghi trong "Ghi" làm form trượt lên lại, nay form đứng yên.
- Không xóa ca nào. Các ca đổi theo thiết kế: hộp thoại điện thoại chạm mép dưới; bảng hũ và chọn cột có từ 900px thay vì 640px; danh sách hũ mở sẵn; ô nhập cao 50px. Thêm `bottom-sheet.spec.ts` cho form ở năm cỡ màn hình và một ca đổi loại ghi trong `round9-daily.spec.ts`.
- Xem bằng mắt: Chi tiêu ở 320, 390, 820, 1200, 1440px, sáng, tối, tiếng Anh, ba tab, tháng ngoài sổ, tài khoản mới; mười hai hộp thoại của mọi module ở 390 và 1440px, một số ở 320px và nền tối; Tổng quan sau khi dùng chung phần đầu.
- Giới hạn: chưa thử iPhone thật, Safari, bàn phím ảo thật, trình đọc màn hình hay người dùng thật; chưa mở bản đang chạy trên cloud.

## Tổng quan mới và bộ chọn tháng — 25/12/2026

- Môi trường: Claude cloud, Node 22, build production cô lập, Auth double và PostgreSQL tạm; Chromium máy tính và mô phỏng iPhone 13.
- Cổng mã: lint, kiến trúc, định dạng, kiểu dữ liệu, **622/622** unit và build đều qua.
- Trình duyệt, chạy đủ bộ chia ba phần: 688 ca qua, 13 bỏ qua, 9 hỏng (năm ca, phần lớn ở cả hai cỡ màn hình). Sau khi sửa, chạy lại các ca đó cùng các spec liên quan: đều qua. Không xóa ca nào; các ca tìm hai ô Năm/Tháng cũ được đổi sang bộ chọn mới.
- Lỗi thật của giao diện mới do bộ này bắt được và đã sửa: số tiền rất dài ở Các sổ của bạn đẩy trang cuộn ngang; chữ "Tháng 12" chạm mép ở Báo cáo 320px.
- Xem bằng mắt: Tổng quan ở 320, 390, 820, 1440px, sáng, tối, năm chủ đề, tiếng Anh, che tiền, tài khoản mới, lỗi nguồn, đổi thứ tự thẻ; bộ chọn tháng ở bốn trang.
- Giới hạn: chưa thử iPhone thật, Safari, trình đọc màn hình hay người dùng thật; chưa mở bản đang chạy trên cloud.

## Báo cáo: chú thích trong card, tài sản đã ghi nhận và sức khỏe tài chính — 28/11/2026

- Thay đổi theo phản hồi trang Báo cáo: chú thích chuyển vào trong card; tab Tổng hợp thêm Tài sản đã ghi nhận, bốn chỉ số sức khỏe và thu gọn sáu bảng ([đặc tả](features/reports.md#tổng-hợp-tài-sản-đã-ghi-nhận-và-sức-khỏe-tài-chính--28112026)). Sửa kèm: số trong thẻ chỉ số Báo cáo bị quy tắc cỡ chữ nút dùng chung thu nhỏ, nay về cỡ 18–26px ở mọi tab. Không migration, không đổi repository.
- Trên source cuối (Node 22.12.0): `npm run check` qua (346 source files / 0 violations, **479/479** unit, typecheck, build); `npm run test:db` (PostgreSQL tạm, local) **132/132**; browser Chromium desktop + mô phỏng iPhone 13, build production cô lập, Auth double, 17 spec liên quan (Báo cáo, landing, Help, localization, theme, bố cục, liên kết Quỹ) **192/192**. Không chạy toàn bộ browser suite.
- Xem bằng Playwright MCP trên dữ liệu review local: card tài sản và sức khỏe ở 1440px tiếng Việt sáng; chế độ tối một theme và tiếng Anh 390px có che tiền (xem ảnh); đo tự động năm theme × sáng/tối ở một trong ba bề rộng 390/768/1440 cùng 320px: không tràn ngang, không lỗi console; bản tiếng Anh không còn chữ có dấu tiếng Việt, che tiền không còn số tiền ở ba khối. Lượt xem này trước các bản sửa cuối; sau đó chỉ xem lại ảnh toàn trang desktop do browser test chụp trên source cuối (tiếng Việt, theme mặc định sáng).
- Rà soát độc lập phát hiện và đã sửa: liên kết Quỹ tới danh mục chưa có giao dịch bị tính là đã ghi; quỹ khẩn cấp chưa ghi bị chấm theo quỹ khác; “0 mục tiêu đúng kế hoạch” khi không đánh giá được; CSV thiếu căn cứ tháng thay thế; cơ cấu hiện 0 khi chưa ghi gì.
- Giới hạn: chưa kiểm Firefox/WebKit, thiết bị thật, bàn phím/screen reader thủ công cho phần mới hoặc Supabase cloud; chưa deploy.
- Đã rà catalog, câu chữ landing/preview (số liệu cố định, vẫn ghi chưa có tổng tài sản ròng), README, Help và bản dịch vi/en, đặc tả Báo cáo, kiến trúc, mô hình dữ liệu và UX. Tổng quan không đổi: vẫn không cộng các sổ.

## Gộp hai nhánh test e2e và thao tác Đầu tư — 28/11/2026

- Gộp `fix-stale-e2e-tests` và `worktree-investment-table-actions-ui` lên `main` sau thay đổi dialog Tiết kiệm. Giải quyết xung đột tài liệu (giữ cả hai mục kiểm chứng; đặc tả Đầu tư giữ quy tắc trùng tên mới hơn của `main`) và format một file unit test.
- Trên source đã gộp (Node 22.12.0): `npm run check` qua (338 source files / 0 violations, `npm test` **432/432**, typecheck, build); `npm run test:db` **131/131** (PostgreSQL tạm, local); `npm run test:e2e` đầy đủ (Chromium desktop + mobile iPhone 13 emulation, Auth double local) **562 qua, 4 bỏ qua, 0 lỗi** trong 35,5 phút.
- Kết quả này thay cho phần "chưa đối chiếu 39 ca đỏ" ở mục Thao tác Đầu tư: trên source đã gộp không còn ca đỏ.
- Giới hạn: chưa chạy Firefox/WebKit hoặc thiết bị thật, chưa xem lại giao diện bằng tay sau khi gộp; chưa áp dụng hay đọc cloud.

## Sửa 26 ca e2e cũ — 27/11/2026

- Khôi phục hình minh họa ở trạng thái trống của Tiết kiệm (mất sau refactor). 24 ca còn lại do test chưa theo giao diện hiện tại; chỉ sửa test. Sửa ghi chú phân trang Quỹ thành 10 dòng/trang.
- `npm run check` qua (411/411, build). Chín spec từng lỗi đã qua trong các lượt chạy riêng.
- Lượt `npm run test:e2e` đầy đủ sau đó: **551 qua, 4 lỗi, 1 bỏ qua**, cả 4 là quá thời gian trên mobile. Chạy lại `select-controls`, `status-badges`, `visual-themes`: **35 qua, 5 lỗi**. Máy đã ngủ nhiều lần khi dùng pin và có tiến trình test của worktree khác chạy song song; đây là nguyên nhân nghi ngờ, **chưa được chứng minh**. Chưa có lượt đầy đủ sạch.

## Chọn danh mục trước loại giao dịch Tiết kiệm — 26/11/2026

- Thay đổi: dialog Ghi/sửa giao dịch Tiết kiệm đặt Danh mục trên Loại giao dịch; loại giao dịch lọc theo loại tài sản của danh mục; thêm câu giải thích vi/en dưới select; bỏ khung ghi chú riêng của giao dịch mở đầu; cập nhật ba bước trong Help. Không đổi quy tắc tính, schema, API, migration.
- `npm run check` (Node 22.12.0): lint, kiến trúc (334 source files / 0 violations), format, `npm test` **410/410**, typecheck và build qua. Test mới `savings-editor-kinds.test.ts`: mỗi loại giao dịch thuộc đúng một loại tài sản và có giải thích vi/en.
- `npm run test:e2e -- savings.spec.ts` (Chromium desktop + mobile iPhone 13 emulation, PostgreSQL tạm và Auth double local): **22/22** qua, gồm ca mới kiểm thứ tự hai select, danh sách loại theo ba loại tài sản và câu giải thích. Xem ảnh chụp dialog desktop và mobile.
- `select-controls`, `action-layout`, `interface-feedback`, `workspace-comfort`, `layout-scroll`: **49 qua, 7 lỗi**, đều trong `select-controls.spec.ts` ở bộ lọc trang Đầu tư. Chạy `select-controls.spec.ts` trên bản source gốc chưa có thay đổi cũng lỗi đúng 7 ca này (thêm một ca ngôn ngữ trang công khai trên mobile, ở lượt có thay đổi thì qua); chưa xử lý trong đợt này.
- Bổ sung cùng ngày: sửa dấu `*` bị xuống hàng riêng trong form Tiết kiệm (`savings.css`). Assertion mới trong `savings.spec.ts` lỗi trước khi sửa (lệch 27,7px, desktop và mobile); sau khi sửa chạy lại toàn bộ spec **22/22** qua, `npm run check` qua. Xem ảnh dialog Ghi giao dịch và Thêm danh mục. Năm spec rộng ở bullet trên được chạy lại trên nhánh cuối (sau bản sửa CSS và đặt lên `main` mới): vẫn **49 qua, 7 lỗi** cùng danh sách.
- Đặt lại hai commit lên `main` mới nhất (gồm bản sửa trùng tên và hai test bộ lọc): `npm run check` qua, `npm test` **414/414**; `savings.spec.ts` **22/22**.
- Giới hạn: chưa chạy Firefox/WebKit, bộ năm theme, chữ lớn 200% hoặc thiết bị thật; chưa deploy.
- Đã cập nhật `docs/features/savings.md`, Help vi/en và i18n. README, catalog và landing/preview giữ nguyên vì phạm vi tính năng và dữ liệu minh họa không đổi.

## Rà soát trùng tên theo tháng sau và chạy toàn bộ e2e — 26/11/2026

- Sửa sau rà soát: kiểm tra trùng tên nay tính cả nguồn thu, hũ, danh mục bắt đầu hoặc đổi tên sau tháng/ngày hiệu lực (kể cả hẹn trong tương lai); trước đó vẫn tạo được tên trùng trong trường hợp này. Hai test cũ nêu ở mục 25/11/2026 đã được sửa theo giao diện hiện tại (bộ lọc Chi tiêu chọn nhiều giá trị, hàng đặt lại nằm sau các ô; bộ lọc Đầu tư thu gọn sau nút “Bộ lọc” trên mobile), không đổi app.
- `npm run check`: lint, kiến trúc (334 source files / 0 violations), format, `npm test` **411/411**, typecheck và build qua. `npm run test:db` (PostgreSQL 14 tạm): **131/131**.
- `npm run test:e2e` đầy đủ (Chromium desktop + mobile iPhone 13 emulation, Auth double local), chạy trước bản sửa trùng tên: **529 qua, 26 lỗi, 1 bỏ qua**. 26 lỗi thuộc `asset-scenes` (2), `dialogs` (2, mobile), `expense-feedback` (3), `feedback-polish` (2), `fund-review` (2), `localized-gold` (2), `select-controls` (7), `ui-feedback` (2), `zen` (4). Chạy chín spec này trên `main` chưa có thay đổi của nhánh cho **đúng 26 lỗi đó, cùng dòng và cùng thông báo**; chưa xử lý trong đợt này. Mỗi ca dừng ở bước lỗi đầu tiên nên các bước sau của 26 ca này chưa được xác minh trên nhánh.
- Sau bản sửa trùng tên, chạy lại `income`, `expenses`, `savings`, `investments`, `workspace-spacing`: **68/68**. Không chạy lại toàn bộ bộ e2e.
- Giới hạn: chưa chạy Firefox/WebKit hoặc thiết bị thật; chưa áp dụng hay đọc cloud.

## Chống trùng tên, nút danh mục và vị trí Về kỳ hiện tại — 25/11/2026

- Thay đổi: kiểm tra trùng tên khi tạo/đổi tên nguồn thu, hũ Chi tiêu, danh mục Tiết kiệm và danh mục Đầu tư (không phân biệt hoa/thường và khoảng trắng, giữ dấu; mục đã ngừng vẫn tính; chỉ khi tạo mới hoặc tên đổi); ô “—” trong Bảng thu nhập gọn và thẳng cột; nút Sửa/Xóa/Ngừng ở tab Nguồn thu đều đặn cùng kiểu chữ + icon; nút “Về kỳ hiện tại” chuyển sát bộ chọn kỳ ở Thu nhập, Chi tiêu, Tiết kiệm, Đầu tư, Báo cáo. Không migration; không đổi `validate.ts` của backup.
- `npm run check` (Node 22.12.0): lint, kiến trúc (334 source files / 0 violations), format, `npm test` **407/407**, typecheck và build qua. Test mới: `names.test.ts`, trùng tên cho Thu nhập/Chi tiêu/Tiết kiệm/Đầu tư (hoa/thường, khoảng trắng, giữ dấu, mục đã ngừng/đã xóa, đổi mô tả khi dữ liệu đã trùng), thu phát sinh lặp tên, backup chứa tên trùng vẫn qua `validateBackup`. Các fixture cũ tạo hai danh mục cùng tên đã được đổi tên; test báo cáo Chi tiêu “không gộp hũ trùng tên” dựng dữ liệu trùng trực tiếp vì action không còn cho tạo.
- `npm run test:db` (PostgreSQL 14 tạm, local): **131/131**, gồm ca lỗi trùng tên không ghi dữ liệu, không đổi version/audit.
- `npm run test:e2e` (Chromium desktop + mobile iPhone 13 emulation, Auth double local): `income.spec.ts` (kể cả ca mới trùng tên/nút chữ+icon/Về kỳ hiện tại) và `layout-scroll.spec.ts` (hàng bằng nhau, dấu “—” thẳng mép phải với số, bấm thật vào vùng 44px ngay ngoài mép nút) qua. Ca `layout-scroll` cũ yêu cầu nút “—” cao ≥44px đã đổi thành kiểm vùng bấm, vì nút nay gọn có chủ đích. Bộ rộng 14 spec (`income`, `interface-feedback`, `status-badges`, `workspace-comfort`, `workspace-spacing`, `usability`, `expense-sort-filter-delete`, `expenses`, `expense-funded`, `savings`, `investments`, `reports`, `overview`, `backup`; desktop + mobile): **176 qua, 3 lỗi, 1 bỏ qua** (`expense-sort-filter-delete.spec.ts:96` trên mobile). Ba lỗi là `workspace-spacing.spec.ts:64` “filters stay separated…” (desktop và mobile: không tìm thấy combobox trong `.filter-options`) và `investments.spec.ts:203` “archive guard…” (chỉ mobile: không tìm thấy combobox “Loại giao dịch lọc”); **cả ba cũng lỗi y hệt trên `main` chưa có thay đổi này** (chạy lại đúng hai spec trên `main`), nên chưa được xử lý trong đợt này. Chưa có ảnh chụp trước/sau của năm trang.
- Giới hạn: chưa chạy Firefox/WebKit, chữ lớn 200% hoặc thiết bị thật; chưa áp dụng hay đọc cloud.
- Đã cập nhật docs Thu nhập, Chi tiêu, Tiết kiệm, Đầu tư và `docs/04-ux-direction.md`. README, catalog và landing/preview không đổi vì không thay đổi phạm vi tính năng hay dữ liệu minh họa.

## Ngày nhận tiền hằng tháng cho Thu nhập — 25/11/2026

- Thay đổi: mỗi nguồn thu cố định có ngày nhận trong tháng (`receiveDay`, 1–31, mặc định ngày 1); chỉ nhắc/tính “chưa nhập” từ ngày đó, không chặn nhập sớm; dòng chưa đến ngày có nhãn, viền và nền riêng so với dòng chưa nhập và đã nhập. Lưu trong cột jsonb `rules`, **không có migration** và không đổi dữ liệu đã nhập; rule cũ đọc là ngày 1. Backup giữ `schemaVersion` 3, trường tùy chọn không có giá trị mặc định.
- `npm run check` (Node 22.12.0): lint, kiểm tra kiến trúc (333 source files / 0 violations), format, `npm test` **390/390**, typecheck và build qua. Test mới: `isIncomeDue`/clamp ngày cuối tháng, đổi ngày từ tháng hiệu lực, Ngừng và sửa không kèm ngày giữ ngày, từ chối ngày ngoài 1–31, `missing` ở Báo cáo và Tổng quan bỏ qua khoản chưa đến ngày, xem trước có ngày trước/sau, backup có/không có `receiveDay`, `buildIncomeAction`.
- `npm run test:db` (PostgreSQL 14 tạm, local): **130/130**, gồm test lưu `receiveDay` trong jsonb, rule cũ không có khóa, xem trước không ghi, và xuất/khôi phục toàn tài khoản giữ nguyên bảng (không `RESTORE_MISMATCH`).
- `npm run test:e2e` cho `income`, `interface-feedback`, `status-badges`, `overview`, `backup` (Chromium desktop + mobile iPhone 13 emulation, Auth double local): lượt đầu 66 qua, 4 lỗi, đều là ca `interface-feedback` “navigation, persistent appearance…” (desktop và mobile) và **cũng lỗi trên `main` chưa có thay đổi này**. Nguyên nhân là kỳ vọng cũ của test: thứ tự menu thật là Mục tiêu → Báo cáo → Cài đặt (đúng với `src/features/catalog.ts`, module Báo cáo thêm từ 02/11/2026), nên đã sửa test mà không đổi app. Sau đó `income.spec.ts` (kể cả ca mới ba trạng thái) và `interface-feedback.spec.ts` qua **24/24, không ca nào bị bỏ qua**. Server dùng ngày Việt Nam thật nên ca mới suy ra trạng thái từ hôm nay: nguồn nhận “ngày hôm nay” luôn đến hạn; nguồn nhận ngày 31 được làm tròn về ngày cuối tháng, chưa đến ngày trước đó và đến hạn đúng ngày cuối tháng. Lượt chạy ngày 25/11/2026 chỉ đi nhánh “chưa đến ngày”; nhánh ngày cuối tháng chưa chạy thật trong e2e và được bảo đảm bằng unit test `isIncomeDue`/`incomeDueDay`.
- Xem ảnh chụp desktop sáng/tối, dialog và mobile sáng: ba trạng thái phân biệt được bằng nhãn, viền và nền; ô “Ngày nhận tiền hằng tháng” là select native. Chưa chạy bộ theme/Firefox/WebKit, chữ lớn 200% hoặc thiết bị thật.
- Giới hạn: chưa áp dụng hay đọc cloud, chưa kiểm thử đăng nhập/thiết bị thật; ngày “hôm nay” lấy theo Asia/Ho_Chi_Minh từ server.
- Đã cập nhật README, `src/features/catalog.ts`, `docs/features/income.md`, `docs/features/overview.md`, `docs/features/backup.md`, `docs/03-data-model.md`, `docs/04-ux-direction.md`, Help vi/en và i18n. Landing/preview giữ nguyên: dữ liệu minh họa cố định, không gọi API.

## Dòng thời gian lịch sử Tiết kiệm — 05/11/2026

Kiểm chứng bố cục này ngày 05/11/2026: production build webpack, PostgreSQL tạm và Auth contract double local; 5/5 ca browser trên Chromium desktop/mobile, Firefox desktop, WebKit desktop/iPhone emulation. Kiểm tra Enter/Space, giảm chuyển động, trạng thái trống, thứ tự lần ghi, lý do nhiều dòng/chuỗi dài, phạm vi lịch sử khi lọc giao dịch và bản dịch Anh; Chromium desktop kiểm thêm 1440/768/390/320px ở sáng/tối. Ảnh tại `artifacts/savings-history-final/`, log build `artifacts/savings-history-final-next.log`. Typecheck, lint phần thay đổi, architecture và 18 kiểm tra unit liên quan đạt. Đã đối chiếu README, catalog, landing/preview minh họa và tài liệu kiến trúc/UX; preview tiếp tục dùng số liệu cố định.

Hướng thiết kế kế thừa `achromatic-ledger` của lần rà bảng Tiết kiệm (seed `1746490057`, giữ palette/type; không redraw), theo `design-taste-frontend` và `ui-ux-pro-max`. Câu hỏi: sổ đã được cập nhật như thế nào và khi nào? Tên thao tác đứng trước; nhận diện giữ Nunito và theme của sản phẩm. Rà ảnh thực tế sửa lề cộng từ danh sách chung để đường thời gian liên tục. Lint thiết kế: 0 FAIL; 2 WARN thuộc shadow tooltip/focus biểu đồ có sẵn, ngoài phần lịch sử. Đợt browser đầu có 3/5 đạt; hai ca mobile dừng vì test chưa mở Bộ lọc trước khi chọn. Đợt cuối đã sửa thao tác test và đạt 5/5. Không thay schema, không cần SQL; chưa deploy và không dùng kiểm tra local để khẳng định Supabase Auth thật hoặc thiết bị vật lý.

## Bộ mẫu Mục tiêu và đối soát cloud — 05/11/2026

- Đọc `Notion/goal.png` và source hiện tại trước khi tạo mẫu. Hai mức đích 85/500 triệu và tên học phí tham khảo ảnh; các mục tiêu/giao dịch tự tạo có ghi chú mẫu. Dữ liệu nguồn liên kết lấy từ database hiện tại, không sửa số dư hoặc định giá để ép tiến độ theo ảnh.
- Cloud: Goal của UID được yêu cầu ban đầu trống, đủ schema; đã sao lưu owner trước ghi. Nạp **13 mục tiêu, 27 liên kết, 39 revision giao dịch (37 giao dịch gốc), 56 audit**, version **56**, bằng repository ứng dụng qua `expense_api`/authenticated RLS. Role không có superuser/BYPASSRLS; cả sáu bảng Goal bật RLS. Đọc lại toàn bộ book khớp package. Chạy lại cùng package trả `installed=true`, giữ version 56. Đối soát nguyên nội dung **39 bảng ngoài Goal: không thay đổi**. Không ghi dữ liệu owner khác hoặc reset. Bằng chứng private: `artifacts/goals-review-cloud-verified-2026-11-05.json`; package/backup nằm trong `imports/` và `backups/`, không đưa UID/số dư nguồn vào tài liệu public.
- Local: `npm run test:db` **116/116** qua trên PostgreSQL/Auth double cô lập, gồm import nguyên tử, lỗi giữa batch rollback toàn bộ, từ chối nguồn đổi/sổ khác đã có, RLS giữa owner và chạy lại giữ chỉnh sửa. Unit tập trung Goal và generator **15/15** qua; kiểm replay/tiền sau sửa-hủy-chuyển, nguồn thiếu, 100%/112,5%, quá hạn, tạm dừng và hoàn thành còn số dư. Typecheck, ESLint và Prettier trên các file mới/sửa, `git diff --check` qua.
- Browser: lượt cuối **4/4** trên Chromium desktop/mobile, Firefox desktop và WebKit mobile; xác minh 13 thẻ qua bộ lọc Tất cả, 40%/112,5%, quá hạn, không tràn ngang, hai trang giao dịch, lịch sử hủy và mục tiêu hoàn thành còn 2 triệu. Đã xem ảnh desktop/mobile. Log `artifacts/goals-review-browser.log`, ảnh `artifacts/browser/goal-review-*.png`; production Webpack build riêng qua trong runner (`artifacts/goals-review-next.log`). Hai lượt trước dừng do selector trong test (label select và hai nút Đóng), đã sửa test theo combobox/footer, không đổi UI. Đây là PostgreSQL/Auth double local, không xác minh browser Auth Supabase, deployment hoặc thiết bị vật lý thật; bằng chứng cloud ở bullet riêng phía trên.
- Catalog, landing copy và preview đã rà: không thay đổi khả năng hoặc UI sản phẩm, giữ dữ liệu public cố định. README, đặc tả Goal và tài liệu bộ mẫu cập nhật cùng workflow. Script reset chờ người dùng chốt UI/UX; không chạy các package reset cũ.

## Ghi giao dịch Quỹ khi để trống tiền và toast kiểm tra dữ liệu — 02/11/2026

- Sửa đường báo lỗi Quỹ: không đưa nguyên `ZodError.message` vào toast; ô tiền trống dùng “Nhập số tiền giao dịch.” với bản dịch English. Rà cùng loại lỗi và sửa toast Chi tiêu, Thu nhập, Tiết kiệm; Đầu tư đã dùng thông báo tóm tắt và được kiểm tra hồi quy.
- `npm test`: **297/297** qua (`artifacts/fund-validation-unit.log`). Typecheck, lượt TypeScript cuối sau test Chi tiêu mới, lint toàn repo, format check, architecture **293 source files / 0 violations** và `git diff --check` qua. Log: `artifacts/fund-validation-{typecheck,final-types,lint,format,architecture}.log`.
- Đợt browser đầu: **24/24** trên Chromium desktop/mobile, Firefox và WebKit; mỗi cấu hình có Quỹ vi/en, số tiền quá dài ở Thu nhập/Tiết kiệm, lỗi số Đầu tư và toast API/kết quả ghi chưa rõ/thử lại. Log: `artifacts/fund-validation-browser.log`.
- Đợt browser bổ sung: **24/24** trên cùng bốn cấu hình; thêm ca Chi tiêu với số tiền quá dài, giữ preview ngừng hũ, onboarding Quỹ và giao dịch lồng nhau/chuyển tiền/sửa/lọc; chạy lại hai ca Quỹ vi/en. Đây là hai lượt riêng, tổng cộng **48 lần thực thi / 40 ca duy nhất**, không phải một lượt 48 ca. Log: `artifacts/fund-validation-regression.log`.
- Ca Quỹ xác minh lần lượt tiền trống, 0, 25 chữ số, rồi xóa tiền về trống: hướng dẫn tại ô và toast dễ đọc, `aria-invalid`/`aria-describedby`, focus ô tiền, không có POST preview/commands, ghi chú được giữ. Sau khi nhập 1 triệu: lỗi tại ô được xóa, xem trước chưa ghi sổ, xác nhận lưu tạo đúng một giao dịch và giữ ghi chú. Đã xem ảnh Chromium desktop tiếng Việt và WebKit mobile tiếng Anh; ảnh ca mới nằm trong thư mục `artifacts/browser/funds-fund-transaction-val-*`.
- Hai runner dựng production **Webpack** riêng (`artifacts/fund-validation-next.log`, `artifacts/fund-validation-regression-next.log`) cùng PostgreSQL cô lập và Auth double; không chạy lại build Turbopack mặc định trong đợt sửa này. Không ghi dữ liệu, áp migration hay deploy cloud; kết quả không chứng minh Supabase Auth, email hoặc thiết bị vật lý thật.

Đã cập nhật README, đặc tả Quỹ, UX và tài liệu phản hồi. Catalog, landing copy, Help/preview đã rà: khả năng và trạng thái module không đổi, hướng dẫn lỗi tại trường hiện có vẫn đúng; giữ số liệu minh họa cố định và không thêm gọi API tài khoản.

## Sao lưu tương thích schema phân loại cũ — 29/10/2026

- Kiểm tra chỉ đọc trên database được `.env.local` cấu hình: runtime `expense_api` không có quyền CREATE; thiếu `expense_labels.brand_key`/`icon_key`, projection cũ tái hiện PostgreSQL `42703`. Sau sửa, `postgresDataRepository.backup` đọc đủ **35 bảng, schemaVersion 2** trong snapshot read-only bằng owner UUID giả không có dữ liệu. Không xuất dữ liệu tài khoản thật, không ghi/migrate database đang cấu hình và chưa xác minh phiên Auth/trình duyệt của người dùng.
- `npm run test:db`: **76/76** qua trên PostgreSQL local cô lập, log `artifacts/backup-legacy-schema-db.log`. Bốn regression mới kiểm tra thiếu cả hai/từng cột logo/icon: xuất đủ bảng, khôi phục và đối soát toàn bộ dữ liệu, chặn metadata không thể lưu trước mọi ghi, giữ đích trống/không tạo biên nhận; schema đủ cột giữ nguyên logo/icon. Các ca sẵn có tiếp tục kiểm tra RLS, đích đã có dữ liệu, mất response, rollback và thiếu bảng nghiệp vụ.
- `npm test`: **267/267** qua, log `artifacts/backup-legacy-schema-unit.log`. Typecheck chưa qua do key trùng trong thay đổi Đầu tư đang có ở `src/i18n/messages/investments.ts:263` (`TS1117`); log `artifacts/backup-legacy-schema-typecheck.log`. Giữ nguyên phần công việc song song này. Không chạy production build hoặc browser suite trong lượt sửa repository.
- ESLint và Prettier cho hai file repository/test đã sửa qua; architecture **268 source files, 0 violations** và `git diff --check` qua tại thời điểm kiểm tra.
- Đã cập nhật README, kiến trúc, xử lý lỗi và đặc tả backup; rà soát catalog, copy hai landing, preview cố định và UX. Phạm vi module, thao tác UI và dữ liệu minh họa không đổi. Không deploy, đổi quyền runtime hoặc kiểm chứng thiết bị vật lý.

## Cuộn đến nội dung trong trang và dialog — 27/10/2026

- `html` và `.dialog-body` dùng cuộn mượt mặc định. Help, xem trước, phân trang, khôi phục vị trí tab và liên kết tới ô lỗi dùng cùng hành vi; đưa focus với `preventScroll` tránh nhảy trước khi cuộn. Reduced motion giữ cuộn tức thời. Attribute `data-scroll-behavior="smooth"` cho Next.js giữ quy tắc cuộn khi chuyển route.
- `npm test`: **221/221** qua; `npm run typecheck` qua; hai production build Next.js webpack cô lập có TypeScript qua. Log: `artifacts/scroll-navigation-unit.log`, `artifacts/scroll-navigation-typecheck.log`, `artifacts/scroll-navigation-next.log` và `artifacts/scroll-navigation-confirmed-next.log`. Prettier các file source/test đã sửa và `git diff --check` qua.
- Lượt browser đầu đạt **63/72**. Tám lỗi thuộc test mới chọn nhầm hai tiêu đề preview hoặc ID Help; một assertion cũ yêu cầu nút đầu của hàng một/hai thao tác có cùng tọa độ thay vì căn giữa cả nhóm. Đã sửa test theo đúng đích/nhóm thao tác. Source hành vi cuộn không cần sửa thêm.
- Lượt xác nhận cuối đạt **24/24** trên Chromium desktop, Chromium mô phỏng iPhone, Firefox và WebKit mô phỏng iPhone; `artifacts/scroll-navigation-confirmed/.last-run.json` có `status: passed`. Log `artifacts/scroll-navigation-confirmed.log`. Kiểm tra ghi lại các sự kiện cuộn thực: cuộn xuống/lên bằng anchor, liên kết Next.js cùng trang trên desktop, mục lục Help trong vùng cuộn riêng, vị trí trang/focus sau đóng, reduced motion, lỗi biểu mẫu Tiết kiệm/Đầu tư và căn nhóm nút.
- Tổng cộng **76 ca browser khác nhau được xác nhận qua các lượt chạy**, bao gồm 12 ca dialog và 28 ca Help đã qua ở lượt đầu: phân trang dữ liệu dài, xem trước/lưu, dialog lồng nhau, giữ bản nháp/bộ lọc/focus, 12 trang Help, màn hình hẹp/ngang/chữ lớn và không gọi API tài chính khi đọc Help. Đây không phải một lượt chạy sạch toàn bộ suite. Đã xem ảnh dialog và Help desktop/mobile trong `artifacts/scroll-navigation-browser/` và `artifacts/scroll-navigation-confirmed/`.
- Đã cập nhật README, UX, Help và đặc tả phản hồi/landing. Rà catalog, copy hai landing và preview: khả năng/trạng thái và dữ liệu minh họa giữ nguyên, nội dung vẫn phù hợp. Môi trường PostgreSQL/Auth double cô lập local; không deploy, ghi cloud hoặc xác minh thiết bị vật lý.

## Nhận diện liên kết ngoài — 26/10/2026

- Áp dụng `.external-link` dùng chung cho hướng dẫn cài đặt, CFPB/MoneyHelper trong Quỹ an toàn và Mở Supabase trong Thu nhập: màu theo theme, chữ đậm và gạch chân luôn hiện; hover/focus tăng độ dày gạch chân, giữ viền focus bàn phím.
- Production build riêng, gồm TypeScript, thành công. Ca có sẵn `navigation, persistent appearance, installation guidance and profile return` đạt **4/4** trên Chromium desktop/mobile, Firefox và WebKit; log `artifacts/external-links-browser.log`, build log `artifacts/external-links-next.log`. Đây là hồi quy luồng liên quan, không phải toàn bộ browser suite.
- Đo trực tiếp app local ở Chromium/Firefox đạt **180 tổ hợp**: hai trình duyệt × ba bề mặt (Cài đặt tiếng Việt/English, hướng dẫn Quỹ tiếng Việt) × năm theme × sáng/tối × 320/375/1440px. Gạch chân, chữ đậm, xuống dòng và đích tab mới đúng; độ tương phản chữ thấp nhất **5,72:1**. Kết quả `artifacts/external-links-layout.json`; đã xem ảnh chú thích mobile. Nhánh Thu nhập chưa cấu hình được rà soát source và dùng cùng CSS, chưa mở nhánh này trong lượt đo app.
- WebKit đạt **30 tổ hợp trên fixture CSS riêng**, lấy CSS trực tiếp từ source, cùng kiểm tra focus bàn phím và Enter mở tab mới với đích giả lập; log `artifacts/external-links-webkit-fixture-confirmed.log`, kết quả `artifacts/external-links-webkit-fixture.json`. Fixture này không thay thế kiểm tra app/Auth đầy đủ. Lượt đo app bổ sung trên cả ba trình duyệt chưa hoàn tất: script ban đầu sai tên nhãn English và giả định thứ tự Tab; lượt tiếp theo gặp ô đăng nhập bị disabled trên dev server. Không tính các lượt này là đạt.
- Prettier cho các file source sửa và `git diff --check` qua. Đã cập nhật README, UX và đặc tả UI/Thu nhập/Quỹ; rà soát catalog, landing copy và preview cố định, nội dung hiện tại vẫn phù hợp vì khả năng và dữ liệu minh họa không đổi.
- PostgreSQL/Auth double cô lập local, kiểm tra CSS trên trình duyệt mô phỏng; không ghi dữ liệu cloud hoặc xác minh triển khai/thiết bị vật lý.

## Khoảng cách chú thích hướng dẫn cài đặt — 26/10/2026

- Chú thích dưới cụm card có khoảng cách phía trên 24px và phía dưới 12px, dùng chung cho iPhone/iPad, Android và máy tính.
- Production build riêng (Next.js webpack và TypeScript) thành công. Ca có sẵn `navigation, persistent appearance, installation guidance and profile return` đạt **4/4** trên desktop/mobile Chromium, Firefox và WebKit; log `artifacts/install-caption-browser.log`, build log `artifacts/install-caption-next.log`.
- Kiểm tra hình học trực tiếp trên production app local đạt **72/72** tổ hợp: ba trình duyệt × sáng/tối × 320/375/812/1440px × ba tab thiết bị. Khoảng cách lần lượt 24px/12px trong dung sai subpixel, không tràn ngang trang. Kích thước 812 × 375 kiểm tra màn hình ngang. Kết quả `artifacts/install-caption-geometry.json`; đã xem ảnh `artifacts/install-caption-375.png` và `artifacts/install-caption-1440.png`.
- Prettier cho hai file source và `git diff --check` qua. Đã cập nhật README, hướng dẫn UX và đặc tả phản hồi; rà soát catalog, landing copy và preview cố định, nội dung hiện tại vẫn phù hợp với chỉnh sửa khoảng cách.
- Môi trường PostgreSQL/Auth double cô lập local; không ghi dữ liệu cloud. Bằng chứng mô phỏng này không xác nhận deploy hay cài PWA trên thiết bị vật lý.

## Lỗi STORAGE_UNAVAILABLE ở Chi tiêu — 20/10/2026

- Truy vấn chỉ đọc trên database mà app local đang cấu hình: kết nối thành công bằng runtime `expense_api`, thiếu hai cột `expense_labels.brand_key`/`icon_key`; truy vấn cũ tái hiện PostgreSQL `42703`. Sau sửa, đọc toàn bộ ExpenseView bằng adapter mới và RLS trên cùng database thành công, có sổ/phân loại/dòng tháng. Không in số tiền hoặc thông tin tài khoản, không ghi dữ liệu, chạy migration hoặc đổi quyền. Đây là bằng chứng backend, chưa xác minh phiên Auth trên trình duyệt đang lỗi của người dùng.
- `npm run test:db`: **67/67** kiểm thử qua trên PostgreSQL local cô lập. Bốn ca mới kiểm tra thiếu cả hai/từng cột, đọc sổ và lưu phân loại/hũ, từ chối metadata với mã lỗi cụ thể và giữ version/audit/biên nhận, cùng lưu/giữ/xóa metadata sau migration. Thay đổi schema thử nghiệm được rollback; không dùng database đang cấu hình cho kiểm thử ghi.
- `npm test`: **166/166** qua; `npm run typecheck` qua. Log: `artifacts/storage-unavailable-db.log`, `artifacts/storage-unavailable-unit.log`, `artifacts/storage-unavailable-typecheck.log`. Không chạy lại build hoặc browser suite trong lượt sửa repository này.
- Đã cập nhật README, xử lý lỗi local, triển khai, kiến trúc, UX và đặc tả Chi tiêu. Đã rà soát catalog, copy landing và preview cố định: khả năng/trạng thái module không đổi, không cần thay dữ liệu minh họa hoặc lời giới thiệu; preview tiếp tục không đọc API tài khoản. Không deploy hoặc xác minh thiết bị vật lý.

## Phản hồi UI/UX — 17/10/2026

- Chuẩn hóa khoảng cách và kiểu chữ, căn tiêu đề/giá trị tiền và nhóm thao tác, sắp lại dòng Thu nhập, tách chữ lỗi khỏi nút thử lại; tám cảnh SVG theo ngữ cảnh và bảng màu Zen. [Chi tiết hành vi](features/ui-feedback.md).
- Dialog hỗ trợ bấm nền, giữ dialog cha khi Hủy/Escape/bấm nền ở lớp con, khôi phục cuộn/focus và chặn đóng khi xử lý bất đồng bộ. Lớp bị che có inert/aria-hidden, ID tiêu đề không trùng. Kiểm tra kéo từ trong ra ngoài không đóng nhầm.
- WebKit tái hiện mất focus sau đóng dialog và mất click Đăng xuất khi link trong menu đang có focus. Truy vết sự kiện xác nhận mousedown mặc định làm nút blur, đóng menu trước click; đã sửa quản lý focus ở mousedown. Kiểm tra lại bằng cả mouse click, chạm và bàn phím.
- `npm test`: **91/91 unit tests** qua. TypeScript strict và production build Next.js 16.4.1 bằng Node 22.12.0 qua. `git diff --check` và kiểm tra định dạng các file thay đổi qua.
- `TEST_WEBKIT=1 npm run test:e2e -- ui-feedback.spec.ts zen.spec.ts review-data.spec.ts expenses.spec.ts income.spec.ts savings.spec.ts profile.spec.ts`: **87/87 browser tests** qua (29 ca mỗi cấu hình: desktop Chromium, Chromium điện thoại, WebKit iPhone mô phỏng). Sáng/tối, reduced motion, viewport 320/768/1024/1440/1920; đo tọa độ căn tiền/nút, kiểm tra không tràn ngang toàn trang, lỗi mạng/thử lại, Privacy Mode và hồi quy các module đang có.
- Bằng chứng local: [bảng desktop](../artifacts/ui-feedback/desktop-budgets-dark.png), [Thu nhập desktop](../artifacts/ui-feedback/desktop-income-dark.png), [Thu nhập WebKit](../artifacts/ui-feedback/webkit-income-dark.png), [thông báo lỗi mobile](../artifacts/ui-feedback/mobile-savings-error.png), [kiểm tra tương tác WebKit trực tiếp](../artifacts/ui-feedback/webkit-interaction.json).

Các kiểm thử dùng production app, PostgreSQL và Auth double local cô lập. Chưa deploy hoặc xác minh trên thiết bị vật lý; không thay đổi dữ liệu cloud. URL preview dữ liệu mẫu mới nằm trong `artifacts/review-preview.json`.

## Thu nhập và hồi quy Chi tiêu — 15/10/2026

Kết quả trên source local sau khi triển khai `/income`; không kết nối Supabase thật hoặc deploy.

| Kiểm tra            | Kết quả                                                                                                                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`          | 54 test qua: nghiệp vụ/báo cáo Thu nhập, command/retry, lỗi mạng/response, Auth/origin và hồi quy Chi tiêu                                                                                                    |
| `npm run test:db`   | 15 test qua trên PostgreSQL 14 local, nạp cả hai migration: tiền chính xác, preview, concurrency/idempotency, rollback, RLS/FK và lịch sử bất biến                                                            |
| `npm run test:e2e`  | 22 test qua: Chromium desktop và cấu hình iPhone 13; API/DB thật local, Auth contract double local                                                                                                            |
| `npm run typecheck` | Qua với TypeScript strict                                                                                                                                                                                     |
| `npm run build`     | Production build thành công bằng Node 22.12.0, có route `/income` và `/api/v1/income`                                                                                                                         |
| Production smoke    | `/income` hiển thị thiết lập; API trả 503 NOT_CONFIGURED/private no-store; callback giữ đích Thu nhập và từ chối redirect ngoài app; light/dark ở 1440/375/320px không tràn ngang, không có browser exception |
| Source              | `git diff --check` qua                                                                                                                                                                                        |

Browser Thu nhập kiểm tra thêm/sửa/xóa số tháng và phát sinh, thay thế thay vì cộng trùng, số 0 khác chưa nhập, sửa/ngừng từ tháng giữ lịch sử, bảng và bốn kiểu biểu đồ, lọc/xuất CSV, cuộn bảng trong vùng riêng, viewport 320/375/768/1440, bàn phím/Escape, lỗi mạng giữ form, hai phiên xung đột và mất phản hồi sau commit rồi retry không tăng version/audit. Chuyển tháng 12 sang tháng 1 giữ danh mục và không sao chép tiền; tháng tương lai bị chặn ghi cả ở UI và API.

Unit bổ sung trường hợp ngừng backdate vẫn giữ tên của số thu đã ghi; danh mục từng ghi tiền rồi xóa số thu vẫn phải ngừng; ID của phát sinh trùng ID danh mục không làm cộng sai báo cáo.

Ảnh kiểm tra dùng dữ liệu giả, không đưa lên Git: [desktop light](../artifacts/browser/income-desktop-light.png), [mobile dark](../artifacts/browser/income-mobile-dark.png). [Production smoke JSON](../artifacts/income-production-smoke.json) ghi kết quả kiểm tra bản build không có credentials. Server kiểm tra được dừng sau khi hoàn tất.

Chưa chạy migration cloud, email/PKCE thật, Safari/iPhone thật hoặc cài PWA trên thiết bị. Hướng dẫn áp dụng migration mới và nghiệm thu cloud nằm trong [hướng dẫn cloud](09-expenses-cloud.md#bổ-sung-thu-nhập).

## Chi tiêu — 15/10/2026

Người dùng chọn thiết lập Supabase sau. Các kết quả dưới đây là kiểm tra local; chưa gửi email thật, kết nối cloud, chạy CI trên GitHub hoặc deploy production.

| Kiểm tra                              | Kết quả                                                                                                                                                                                    |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm test`                            | 37 test qua: 31 nghiệp vụ/báo cáo, 2 origin, 4 Auth/config và gián đoạn dịch vụ                                                                                                            |
| `npm run test:db`                     | 9 test qua trên PostgreSQL 14 thật, cluster local riêng: precision, preview không ghi, retry/idempotency, sửa đồng thời, rollback, RLS/FK cùng owner, PostgREST bị chặn, snapshot bất biến |
| `npm run test:e2e`                    | 12 test qua, Chromium desktop + cấu hình iPhone 13; Next.js/API/PostgreSQL thật local, Auth contract double local                                                                          |
| `npm run check`                       | Unit, TypeScript strict và production build đều thành công bằng Node 22.12.0                                                                                                               |
| Production smoke không có credentials | `/budgets` và `/login` hiển thị thiết lập; API trả 503/no-store; callback lỗi quay về đúng origin; không tràn ngang ở 375px; không có browser exception                                    |
| Service worker production             | Cache chỉ có offline.html; mất mạng hiển thị fallback, không cache API/tài chính                                                                                                           |
| Kiểm tra source                       | `git diff --check` qua; không có dữ liệu hoặc credentials cloud được thêm vào source                                                                                                       |

Browser tests bao gồm thêm hũ, nhập số dư, ví dụ 2,3 triệu thực chi đã xác nhận, sử dụng tích lũy, đổi bảng/biểu đồ, light/dark, reduced motion, viewport 320/375/768/1440, lỗi mạng giữ form, mất phản hồi sau khi server commit rồi retry không trùng, Escape khôi phục focus, hai phiên đăng nhập sửa xung đột, token giả/CSRF/truy cập chéo, xem năm đã chốt và backup JSON. Chuyển năm ở UI được kiểm bằng response clock giả lập; công thức chuyển dư và khóa năm còn được kiểm độc lập trong domain và PostgreSQL.

Ảnh kiểm tra local (dữ liệu giả, không đưa lên Git/deploy): [desktop light](../artifacts/browser/expenses-monthly-balances--28952-ports-responsive-light-dark-desktop/expenses-light.png), [mobile dark](../artifacts/browser/expenses-monthly-balances--28952-ports-responsive-light-dark-mobile/expenses-dark.png).

Chưa nghiệm thu Supabase Auth/RLS trên cloud thật, email/PKCE thật, Safari/iPhone thật, cài PWA trên thiết bị thật hoặc restore database cloud. Làm theo [hướng dẫn cloud](09-expenses-cloud.md) khi thiết lập dịch vụ. Không coi Auth double hoặc PostgreSQL local là deployment online.

## Kết quả lịch sử: bộ khung P0

Ngày: 15/10/2026. Kết quả chỉ có giá trị với source local và phạm vi kiểm tra nêu dưới đây.

### Trạng thái P0 tại thời điểm kiểm tra

- Dependency đã cài vào workspace bằng Node 22.12.0 hiện có, không đổi Node mặc định của máy.
- `npm install` hoàn thành; audit tại thời điểm cài báo 0 vulnerabilities.
- `npm run typecheck`: thành công (`next typegen` + TypeScript strict).
- `npm run build`: thành công với Next.js 16.4.1; không cần credentials cloud.
- Kiểm tra trình duyệt trên production server local `127.0.0.1:3847`: thành công; server kiểm tra được dừng sau khi hoàn tất.

### Kiểm tra trình duyệt P0 đã thực hiện

| Nội dung                                                             | Kết quả                                                                                                        |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 10 route module                                                      | HTTP 200, đúng heading và navigation active                                                                    |
| URL gốc                                                              | Chuyển sang `/overview`                                                                                        |
| URL không tồn tại                                                    | HTTP 404 và nội dung phù hợp                                                                                   |
| Tổng quan ở 1440×1000, 1024×768, 768×1024, 375×812, 320×700, 812×375 | Không tràn ngang toàn trang                                                                                    |
| 9 trang module còn lại tại 375×812, cả light/dark                    | Không tràn ngang toàn trang                                                                                    |
| Menu mobile                                                          | Mở, chuyển sang Mục tiêu, đóng và cập nhật trang hiện tại                                                      |
| Bàn phím                                                             | Tab đến skip link, Enter chuyển focus vào main                                                                 |
| Theme và motion                                                      | Smoke check light/dark và reduced motion                                                                       |
| Contrast các token chính                                             | Body, muted/surface, primary/primary-soft, banner đều ≥4,5:1 trong light/dark; chưa phải audit WCAG toàn diện  |
| Manifest và icon                                                     | `standalone`, start URL đúng, icon thường/maskable/Apple trả 200                                               |
| Service worker                                                       | Đăng ký trên bản production; response `sw.js` có no-store                                                      |
| Cache PWA                                                            | Cache của app chỉ chứa `/offline.html`                                                                         |
| Mất mạng                                                             | Điều hướng hiển thị trang dự phòng; bật mạng và chọn thử lại về tổng quan                                      |
| JavaScript                                                           | Không có uncaught browser exception trong lượt kiểm tra                                                        |
| Tài liệu                                                             | 9 Markdown gồm README và 8 tài liệu; không phát hiện link nội bộ hỏng hoặc trailing whitespace trong tập đã rà |

Ảnh chụp local (được loại khỏi Git/deploy): [desktop](../artifacts/overview-desktop.png), [mobile](../artifacts/overview-mobile.png), [dark](../artifacts/overview-dark.png). Kiểm tra bằng Chromium desktop với viewport giả lập không thay thế kiểm tra Safari/iPhone hoặc cài đặt PWA trên thiết bị thật.

### Phạm vi lịch sử P0 (trước module Chi tiêu)

| Nội dung                                  | Trạng thái                                            |
| ----------------------------------------- | ----------------------------------------------------- |
| Source, tài liệu, shell và PWA nền        | Có trong workspace                                    |
| Cloud Auth/DB và RLS                      | Chưa triển khai                                       |
| Thu chi, đầu tư, công thức và đồng bộ     | Chưa triển khai                                       |
| Unit/integration test nghiệp vụ tài chính | Sẽ xây cùng tính năng, hiện chưa có nghiệp vụ để test |
| GitHub CI                                 | Có workflow; chưa có bằng chứng chạy từ GitHub        |
| Vercel/Supabase production                | Chưa tạo hoặc deploy                                  |
| PWA cài thực tế trên iPhone/Android       | Cần thử trên thiết bị thật sau khi có HTTPS           |
| App iOS                                   | Chỉ có định hướng kiến trúc                           |

Không dùng ảnh Notion làm fixture/seed tài chính; không sao chép ảnh vào public assets. Không có test mock nào được dùng để tuyên bố backend đang online.

## Bổ sung: kiểm tra hydration ở development

Ngày 15/10/2026, sau phản hồi về `cz-shortcut-listen`: dùng dev server có sẵn ở port 3000, kiểm tra ba context sạch → chèn thuộc tính vào body trước React → sạch. Kết quả lần lượt 0 → 1 → 0 hydration error. Không thay đổi source runtime để che lỗi và không thay đổi extension trong browser của người dùng. Xem [hướng xử lý](08-troubleshooting.md).

Kiến trúc/roadmap được cập nhật cho Flutter/Dart; tài liệu deploy bổ sung bảng giá cloud và phương án cài iOS cá nhân từ nguồn chính thức. Không cài SDK Flutter, không tạo tài nguyên cloud và không mua dịch vụ.

## Giao diện Zen và Privacy Mode — 15/10/2026

Đã triển khai và kiểm chứng local trên source hiện tại, gồm cả module Thu nhập đã có. Cloud thật và deploy vẫn chưa được thực hiện.

| Kiểm tra                       | Kết quả                                                                                                                                                |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Unit (`npm test`)              | 62 tests qua, gồm metadata emoji, khóa năm, giữ nguyên tiền và gộp donut chính xác với BigInt/số lớn                                                   |
| PostgreSQL (`npm run test:db`) | 16 tests qua; emoji lưu/đọc lại, idempotency và input tài chính giữ nguyên                                                                             |
| Browser (`npm run test:e2e`)   | 30 tests qua trên desktop và mobile giả lập, gồm toàn bộ regression Thu nhập/Chi tiêu                                                                  |
| Typecheck                      | Qua `next typegen` và TypeScript strict                                                                                                                |
| Production build               | Qua với Next.js 16.4.1, Nunito Latin/tiếng Việt qua next/font                                                                                          |
| Privacy Mode                   | Nhớ lựa chọn, không lóe số khi tải lại, che số trong bảng/tooltip/accessibility tree; form hiện riêng và che lại khi blur/visibilitychange             |
| Storage bị chặn                | Nút ẩn/hiện tiếp tục hoạt động trong phiên                                                                                                             |
| Emoji                          | Gợi ý theo tên, chọn khi tạo, đổi qua preview/command, phiên đăng nhập độc lập đọc lại đúng; không đổi tiền                                            |
| Responsive/a11y                | Sáng/tối, reduced motion, viewport 375/768/1440, zoom 200%, thao tác bàn phím; regression Chi tiêu còn kiểm 320px                                      |
| Contrast token chữ             | Các cặp text/surface, muted/canvas, primary/primary-soft, on-primary/primary, accent/accent-soft đều ≥4,5:1 ở sáng/tối; chưa phải audit WCAG toàn diện |
| Tổng quan                      | API Chi tiêu thật trong test local; phân biệt đăng nhập, chưa có hũ, lỗi mạng/retry; không dựng số tài sản ròng                                        |
| Production PWA local           | Cache `fm-offline-v2` chỉ có `/offline.html`; mất mạng mở trang Zen, kết nối lại trở về Tổng quan; không có pageerror trong lượt smoke                 |

Bộ browser dùng PostgreSQL cô lập và Auth double local, không dùng tài khoản/credentials cloud và không gửi email thật. Viewport mobile giả lập không thay thế Safari/iPhone thật. Privacy Mode chỉ thay cách trình bày; backup JSON và CSV vẫn chứa dữ liệu đầy đủ. Bộ cũ đã kiểm chốt năm/backup và CSV qua API.

Ảnh từ lượt browser cuối (dữ liệu kiểm thử): [desktop sáng](../artifacts/browser/zen-Zen-surfaces-charts-an-754a5-es-mobile-keyboard-and-zoom-desktop/zen-overview-light.png), [desktop tối](../artifacts/browser/zen-Zen-surfaces-charts-an-754a5-es-mobile-keyboard-and-zoom-desktop/zen-overview-dark.png), [mobile sáng](../artifacts/browser/zen-Zen-surfaces-charts-an-754a5-es-mobile-keyboard-and-zoom-mobile/zen-overview-light.png), [mobile tối](../artifacts/browser/zen-Zen-surfaces-charts-an-754a5-es-mobile-keyboard-and-zoom-mobile/zen-overview-dark.png). Artifacts không được đưa lên Git/deploy.

## Hồ sơ cá nhân và rà soát Playwright MCP — 16/10/2026

Đã căn đáy bộ chọn năm/tháng và hai nút mũi tên; màn hình 320px giữ cả bốn điều khiển cùng hàng. Sửa native select trên Safari/iOS để giữ chiều cao tối thiểu 44px và hiển thị mũi tên chọn theo theme. Thêm `/profile` với tên, email đăng nhập (chỉ đọc), ngày sinh, giới tính; avatar dùng chung chứa thông tin tài khoản, liên kết hồ sơ và đăng xuất. Xem [thiết kế và lưu trữ hồ sơ](features/profile.md).

Playwright MCP được gọi trực tiếp trên bốn browser profile; đây là giả lập thiết bị bằng trình duyệt, không phải thiết bị vật lý:

| Profile          | Viewport                      | Bố cục sáng/tối trên 7 trang | Tương tác hồ sơ |
| ---------------- | ----------------------------- | ---------------------------- | --------------- |
| Firefox desktop  | 1024×768, 1440×900, 1920×1080 | 42 tổ hợp qua                | 19 bước qua     |
| Android Chromium | 320×700, 412×915, 823×412     | 42 tổ hợp qua                | 19 bước qua     |
| iPhone WebKit    | 320×700, 393×852, 667×375     | 42 tổ hợp qua                | 19 bước qua     |
| iPad WebKit      | 834×1194, 1194×834            | 28 tổ hợp qua                | 19 bước qua     |

Tổng cộng 154 tổ hợp bố cục: `/overview`, `/income`, `/budgets`, `/profile`, `/settings`, `/goals`, `/login`; không phát hiện tràn ngang hoặc pageerror trong lượt cuối. Kiểm tra kích thước/căn hàng bộ chọn tháng, menu avatar nằm trong viewport, Escape đóng menu; bật reduced motion. Rà thêm tên dài ở 320px và zoom 200% trên Firefox desktop 1440px.

76 bước tương tác gồm xác thực tên/ngày sinh, lỗi lưu giữ nháp và thử lại, lưu/tải lại hồ sơ, email chỉ đọc, lỗi tải/thử lại, chuyển tháng qua năm và khóa biên 2000/2099, liên kết hồ sơ từ avatar, click ngoài, bàn phím/ArrowDown/Escape, đăng xuất khi Auth trả lỗi, tách thông tin giữa hai tài khoản. SDK Auth hiện tại xóa phiên local cả khi thu hồi phiên từ xa lỗi; đã sửa để vẫn rời màn hình tài chính khi phiên local mất. Safari không tự focus nút khi chạm; Escape được nghe trên document để hoạt động đúng.

Regression sau khi sửa: **65 unit, 16 PostgreSQL và 38 browser tests** qua. Typecheck và production build Next.js 16.4.1 cũng qua. Browser gồm cả dữ liệu thực trong PostgreSQL local, báo cáo, Privacy Mode, emoji, xung đột giữa các phiên và auth/CSRF/owner boundaries của Thu nhập/Chi tiêu.

Bằng chứng local (artifacts được loại khỏi Git/deploy): [kết quả MCP](../artifacts/mcp-ui-results.json), [script bố cục](../artifacts/mcp-ui-audit.js), [script tương tác](../artifacts/mcp-profile-journey.js), [hồ sơ desktop](../artifacts/mcp-profile-desktop-final.png), [hồ sơ iPhone](../artifacts/mcp-profile-iphone-final.png). Dùng Auth double và PostgreSQL cô lập; chưa xác minh Supabase cloud hoặc bản deploy.

## Tiết kiệm — 17/10/2026

Triển khai `/savings`, API v1, migration PostgreSQL/RLS, lịch sử liên tục nhiều năm, tiền/ví/sổ gửi/vàng, giá vốn theo đợt, rút/bán/tái tục, giá có ngày, chốt/mở lại tháng và báo cáo/CSV/JSON. Đặc tả và migration: [Tiết kiệm](features/savings.md).

- `npm run check`: **84 unit tests**, typecheck và production build Next.js 16.4.1 qua.
- `npm run test:db`: **29 PostgreSQL tests** qua, gồm 6 ca Tiết kiệm: persistence chính xác, snapshot/revision bất biến, preview/idempotency, concurrent write/rollback, RLS hai owner, quan hệ sổ tái tục và các đợt mua/bán.
- Trước sửa đăng nhập, một lượt regression có 45/46 ca qua (timeout tải dữ liệu khi đăng nhập); lượt sau có 47/48 ca qua (không tới bước nhập OTP). Truy vết xác nhận form gửi HTML gốc đến `/login?` trước khi React gắn xử lý, làm mất email. Kiểm thử trì hoãn các chunk JavaScript trên bản source cũ tái hiện được trạng thái nhận thao tác trước hydration. Đã sửa Email/OTP/nút chỉ nhận thao tác khi form sẵn sàng, không tăng timeout hoặc bật retry để che lỗi.
- Regression production build cuối: **50/50 browser tests** qua trên Chromium desktop và điện thoại, gồm kiểm thử hydration mới và toàn bộ Thu nhập/Chi tiêu/hồ sơ/Privacy Mode/dữ liệu mẫu/Tiết kiệm.
- WebKit production cuối: **5/5 ca Tiết kiệm** qua trên iPhone mô phỏng, gồm trì hoãn hydration, bán vàng/báo cáo/xuất dữ liệu/Privacy Mode, sổ tiền gửi và chốt tháng, giả lập lỗi mạng/xung đột, mất phản hồi sau commit và lưu trữ/khôi phục danh mục.
- Bộ tập trung trước bổ sung kiểm thử hydration: **15/15 browser tests** qua — 4 luồng Tiết kiệm và 1 luồng Privacy Mode trên desktop Chromium, Chromium mô phỏng điện thoại và WebKit mô phỏng iPhone.
- Runner browser sao chép source sang thư mục Next riêng trong artifacts và dùng PostgreSQL/Auth local riêng, tránh tranh lock hoặc dừng server phát triển đang chạy. Các lượt dev còn ghi nhận Fast Refresh tự tải lại form; runner tự động đã chuyển sang `next build --webpack` + `next start`, còn chế độ MCP dùng dev server riêng. Không sao chép `.env.local` vào ứng dụng kiểm thử. Các ca API injection đặt `serviceWorkers: "block"`: ở WebKit production, service worker bỏ qua `page.route` khiến request dự kiến bị ngắt vẫn trả 200. Đây là cấu hình của test; service worker ứng dụng giữ nguyên, kiểm tra PWA là luồng riêng.

Bằng chứng local: [desktop](../artifacts/savings-desktop.png), [mobile](../artifacts/savings-mobile.png), [WebKit iPhone](../artifacts/savings-webkit.png), [baseline chưa hydration](../artifacts/prehydration-before/). Các artifact chứa dữ liệu giả; CSV/JSON xuất đầy đủ, Privacy Mode chỉ che giao diện. Chưa áp dụng migration Tiết kiệm trên Supabase cloud, chưa deploy và chưa xác minh iPhone vật lý. Không dùng kết quả local để khẳng định cloud đã sẵn sàng.

## Bộ mẫu Tiết kiệm và reset toàn ứng dụng — 17/10/2026

- Bộ mẫu bổ sung dựa trên `Notion/saving.png`: 6 danh mục, 9 đợt vàng, 46 giao dịch, 3 sổ tiền gửi, 1 sổ sắp đáo hạn và đủ giá để tính tổng (có giá cũ để review cảnh báo). Số lượng/đơn vị/ngày/lãi là dữ liệu minh họa có nhãn. Gốc Techcombank 100 triệu và sáu giá vốn cộng 62,2 triệu tham khảo ảnh.
- `npm run check`: **91 unit tests**, typecheck và production build qua. `npm run test:db`: **33 PostgreSQL tests** qua; mới có xác minh seed bổ sung không đổi Income/Expenses, idempotency, backup/reset đủ 22 bảng, giữ owner khác/Auth, rollback trigger và migration + seed nguyên tử khi thiếu schema.
- `TEST_WEBKIT=1 npm run test:e2e -- review-data.spec.ts`: **3/3 browser tests** qua, xem mẫu ở Chi tiêu/Thu nhập/Tiết kiệm/Tổng quan, báo cáo xuyên năm và Privacy Mode trên desktop, điện thoại Chromium và WebKit iPhone mô phỏng. Bằng chứng: `artifacts/browser/review-savings-{desktop,mobile,webkit}.png`.
- `npm run data:preview` mở production app/Auth/PostgreSQL local riêng, tài khoản demo `review@example.test` / mã `123456`. Đã đăng nhập thật vào phiên preview và đọc lại 6 danh mục/9 đợt/46 giao dịch/3 sổ; không có lỗi JavaScript hoặc tràn ngang ở 390px. Ảnh: [desktop đang review](../artifacts/review-savings-ready-desktop.png), [mobile đang review](../artifacts/review-savings-ready-mobile.png). URL phiên được lưu trong `artifacts/review-preview.json`.
- Cloud đọc lại xác nhận bộ Thu nhập/Chi tiêu hiện tại còn nguyên; runtime `expense_api` không có quyền CREATE và schema Tiết kiệm chưa tồn tại. Đã lưu backup owner 14 bảng trước khi chuẩn bị import, cùng `cloud-state-before.json` trong bộ private mới. File `01-enable-and-seed.sql` đã được kiểm trên PostgreSQL local, cần chạy bằng Supabase SQL Editor/admin để bật và seed trên cloud. **Chưa ghi dữ liệu Tiết kiệm lên cloud, chưa chạy reset cloud.**
- Script reset mới `03-reset.sql` nằm trong bộ private `imports/savings-review-*/`, mặc định NOT_CONFIRMED. Chỉ dùng sau khi người dùng xác nhận UI/UX xong; xuất backup 22 bảng trước. Script bảo toàn Auth/hồ sơ/owner khác, từ chối marker sai, không tắt RLS hoặc TRUNCATE, bật lại toàn bộ trigger trong transaction.

## Đầu tư theo tổng danh mục — 18/10/2026

Môi trường: Node 22.12.0, PostgreSQL local cô lập, Next.js 16.4.1. Unit/persistence dùng nghiệp vụ thực và role `expense_api`/RLS; browser dùng production build cùng Auth contract double local. Không dùng kết quả này để khẳng định Supabase cloud hoặc iPhone vật lý đã sẵn sàng.

| Kiểm tra                                                                | Kết quả                                                                                                                  |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `npm run check`                                                         | **124/124 unit tests**, typecheck và production build qua                                                                |
| `npm run test:db`                                                       | **39/39 tests** trên 7 file qua; có ledger Đầu tư, định giá/revision và seed preview đọc lại qua runtime RLS             |
| `TEST_WEBKIT=1 npm run test:e2e -- investments.spec.ts landing.spec.ts` | **39/39 browser tests** qua: 13 ca mỗi cấu hình desktop Chromium, Chromium mô phỏng điện thoại và WebKit mô phỏng iPhone |
| Source                                                                  | `git diff --check` qua                                                                                                   |

Đã kiểm tra mở đầu, mua cộng phí vào vốn, bán một phần và toàn bộ, mất toàn bộ vốn, vốn 0/ROI không có, tiền chờ không ROI, sửa/hủy/định giá có lịch sử, thứ tự gốc cùng ngày, chặn số dư âm và kiểm lại mốc lưu trữ sau khi sửa quá khứ. Ví dụ bán 30 triệu, vốn bán 25 triệu, phí/thuế 200 nghìn cho tiền ròng 29,8 triệu và lãi đã chốt 4,8 triệu.

Persistence kiểm tra preview không ghi, retry cùng ID không ghi trùng, xung đột hai phiên, rollback khi lỗi sau bước save, FK cùng owner và RLS hai owner. Fixture local được chạy qua domain thật ở các mốc đầu năm/cuối năm, rồi seed SQL và đọc lại bằng repository runtime để đối chiếu số tiền/lịch sử.

Browser kiểm tra CRUD/lưu trữ/khôi phục, mua/bán từ form, định giá và sửa có lý do, hai phía trước/sau, báo cáo xuyên năm, CSV/JSON, lỗi mạng giữ nháp, nạp đồng thời gây version conflict, mất phản hồi **sau commit** rồi retry chỉ có một bản ghi. Privacy Mode che cả lịch sử/form, nút hiện riêng không mở toàn trang; xuất file vẫn đầy đủ. Landing có tab Đầu tư cố định, không gọi API tài chính; kiểm tra Auth cho mọi trang và cookie Origin cho API.

Ảnh dữ liệu giả: [desktop](../artifacts/investments-desktop.png), [điện thoại](../artifacts/investments-mobile.png), [WebKit tối](../artifacts/investments-webkit-dark.png), [báo cáo](../artifacts/investments-reports-desktop.png), [portfolio mẫu](../artifacts/investments-sample-desktop.png). Đã xem ảnh desktop sáng, báo cáo tối, điện thoại sáng và WebKit tối. Logs local: `artifacts/investments-check.log`, `artifacts/investments-postgres.log`, `artifacts/investments-browser.log`.

Đã rà/cập nhật catalog, landing copy và preview, README, đặc tả Đầu tư, kiến trúc, dữ liệu, UX, discovery, deployment và hướng dẫn sample; giữ các kết quả kiểm chứng có ngày trước đó. Migration Đầu tư mới **chưa áp dụng cloud**, chưa deploy, chưa email/PKCE thật hoặc kiểm tra iPhone vật lý. Không chạy import/reset cloud; script reset 22 bảng cũ không bao gồm Đầu tư.

Preview review 18/10: đã mở phiên production local riêng bằng `npm run data:preview`, đăng nhập bằng tài khoản demo và đọc lại **7 danh mục/ví, 16 giao dịch/định giá**, tổng tài sản minh họa **176.140.000 VND**. Không có lỗi JavaScript hoặc tràn ngang ở 390px. Bằng chứng: `artifacts/investments-review-readback.json`, [desktop đang review](../artifacts/investments-review-ready-desktop.png), [mobile đang review](../artifacts/investments-review-ready-mobile.png). Thông tin phiên hiện tại ở `artifacts/review-preview.json`; URL/cổng chỉ có hiệu lực khi phiên local còn chạy, không phải URL deploy.

## Bộ mẫu Đầu tư theo Notion và reset đủ bốn module — 18/10/2026

- `npm test`: **129/129 unit tests** qua, gồm 5 mốc đầu/cuối năm để đối chiếu từng action của fixture Đầu tư với domain thật, sửa/hủy và ngày định giá.
- `npm run test:db`: **44/44 tests** qua. Bổ sung seed qua runtime RLS không thay đổi module trước, seed lại giữ chỉnh sửa, chặn dữ liệu không có marker, backup/reset 28 bảng với xác nhận/marker bốn module, giữ Auth/owner khác, rollback lỗi muộn và khôi phục trigger. Migration+seed được thử trong database local mới thiếu toàn bộ bảng Đầu tư và tình huống schema dở dang.
- `npm run typecheck`: qua. Không đổi giao diện/API nghiệp vụ trong lượt bổ sung scripts này; bằng chứng browser/source trước đó được giữ nguyên.
- Cloud đọc lại xác nhận đúng bộ mẫu ở Thu nhập/Chi tiêu/Tiết kiệm; schema Đầu tư còn thiếu. Role `expense_api` không có quyền CREATE. Đã lưu backup 22 bảng owner và bộ SQL migration+seed/reset 28 bảng vào thư mục private. Lệnh import dừng ở preflight thiếu migration, **chưa nạp Đầu tư trên cloud, chưa chạy reset**. File 01-enable-and-seed.sql cần chạy bằng SQL Editor/admin.

Catalog, landing và preview minh họa đã rà soát: dữ liệu public tiếp tục cố định, không lấy bộ tài khoản này. README, hướng dẫn sample và đặc tả module cập nhật trạng thái/cách nạp; không coi chuẩn bị file hoặc kiểm thử local là cloud apply/deploy.

## Backup toàn tài khoản và chuyển sang tài khoản mới — 18/10/2026

- `npm run check` trên Node 22.12.0: **133/133 unit tests**, typecheck và production build qua. Typecheck được chạy lại sau cập nhật test cuối.
- `npm run test:db`: **51/51 PostgreSQL tests** qua trên cluster local cô lập, dùng runtime `expense_api` và RLS. Vòng A → JSON → B → JSON giữ nguyên cả 28 bảng và kết quả đọc bốn module; bao gồm năm đã chốt, sửa/hủy, số tiền 24 chữ số. Kiểm thêm tranh chấp import, ghi thường đồng thời, retry sau commit, sai fingerprint, lỗi ghi muộn, sai read-back, schema thiếu, audit/tham chiếu hỏng và truy cập chéo. Rollback giữ tài khoản đích trống và không lưu biên nhận.
- `npm run test:e2e -- backup.spec.ts savings.spec.ts investments.spec.ts expenses.spec.ts profile.spec.ts landing.spec.ts`: **64/64 browser tests** qua trên Chromium desktop và mobile giả lập. Kiểm hồi quy module, CSV/legacy JSON API, profile, landing công khai và xác thực server. Các test module đã chuyển khỏi nút backup riêng; download toàn tài khoản được kiểm tại Cài đặt.
- `TEST_WEBKIT=1 npm run test:e2e -- backup.spec.ts`: **12/12 tests** qua (desktop, mobile Chromium, iPhone WebKit giả lập), chạy trên mã cuối của luồng backup. Kiểm file download, khôi phục bốn module, opt-in hồ sơ và lỗi/retry Auth riêng, mất phản hồi sau commit, gợi ý/đóng gợi ý, trạng thái chưa biết/lỗi, tài khoản đổi, CSRF, file sai/phiên bản mới và request vượt 20 MiB.
- Luồng xác nhận được kích hoạt bằng bàn phím; đã kiểm không tràn ngang, light/dark, reduced motion và 320px. Đã xem ảnh `artifacts/backup-preview-mobile.png` và `artifacts/backup-dark-320-webkit.png`; ảnh/trace ở local, không đưa dữ liệu backup vào Git.
- Bộ browser dùng production build trong thư mục cô lập và Auth double; không có tài khoản/ghi dữ liệu cloud. Không chạy reset, không áp dụng migration mới trên cloud và không deploy. Chưa xác minh thiết bị iPhone thật hoặc giới hạn file của hosting; cần đủ migration bốn module và `202610180002_data_imports.sql`, rồi kiểm `DATA_BACKUP_MAX_BYTES` theo môi trường trước phát hành.

Đã rà soát/cập nhật module catalog, landing copy và preview minh họa, README, đặc tả backup và các tài liệu tính năng/kiến trúc/dữ liệu/UX/triển khai liên quan. Các mốc kiểm chứng cũ được giữ nguyên.

## Hydration và loading trực quan — 18/10/2026

- Dev server hiện có `http://127.0.0.1:3000/login`, Chrome context tách biệt: sạch **0** lỗi hydration → chèn `cz-shortcut-listen="true"` trước React **1** lỗi với đúng thuộc tính trong diff → sạch **0** lỗi. Source không tạo thuộc tính này. Bằng chứng: `artifacts/hydration-extension-2026-10-18.json`; hướng dẫn tắt quyền extension/reload trong [troubleshooting](08-troubleshooting.md). Chưa truy cập danh sách extension/profile của người dùng.
- `npm run typecheck`, `tsc --noEmit` trên mã cuối và production build Webpack trong thư mục browser cô lập: qua trên Node 22.12.0.
- Hồi quy `landing.spec.ts` và `ui-feedback.spec.ts`: **36/36** ca qua trên Chromium desktop, Chromium mobile và WebKit mô phỏng iPhone. Landing/preview độc lập API tài chính; kiểm xác thực server, dialog lồng nhau, pending save, focus và căn bố cục.
- Nhóm `loading.spec.ts` chạy lại riêng: **12/12** ca qua trên ba profile trên. Giữ request thật để kiểm vòng xoay/nút bị khóa/aria-busy, hoàn tất thì dừng, lỗi và thử lại ở Tổng quan/Chi tiêu/Thu nhập; kiểm loading cả bảy workspace, sáng/tối, reduced motion, 375px và xoay ngang. Không ghi nhận hydration error trong nhóm tải workspace.
- Nhóm kiểm đăng nhập ban đầu sửa matcher để bao gồm query của URL OTP; helper đăng nhập chờ request Tổng quan kết thúc trước khi giả lập request điều hướng tiếp theo, tránh race trên WebKit. Sau chỉnh bài kiểm thử, cả 12 ca loading đều qua.
- Production build đầu tải font Google bình thường; lượt kiểm lại gặp kết nối IPv6 bị treo, nên nhóm loading cuối dùng CSS và năm file Nunito thật đã tải từ build thành công qua biến môi trường test `NEXT_FONT_GOOGLE_MOCKED_RESPONSES`. Fixture ở `artifacts/loading-cached-fonts.cjs`, không thay source hoặc cấu hình build sản phẩm.
- Đã xem ảnh desktop sáng và mobile tối; ảnh/trace cuối ở `artifacts/browser/`, gồm `loading-light.png` và `loading-dark.png` cho từng profile. Cơ sở dữ liệu PostgreSQL và Auth double local cô lập; không ghi cloud, không deploy hoặc nghiệm thu iPhone vật lý.

Đã rà soát catalog, landing copy và preview: tên/trạng thái module, khả năng tài chính và dữ liệu minh họa cố định phù hợp; không thêm loading giả cho thao tác preview. README, tài liệu UX, đặc tả phản hồi giao diện, landing và troubleshooting cập nhật cùng source; giữ các mốc kiểm chứng trước.

## Sửa lỗi tải backup và UI/UX Cài đặt — 18/10/2026

- Đọc chỉ schema trên database đang cấu hình xác nhận đủ phần Đầu tư nhưng thiếu `data_imports`. Regression ban đầu tái hiện lỗi `SCHEMA_NOT_READY` khi chỉ thiếu bảng biên nhận; sau sửa, export/status không phụ thuộc bảng này, import vẫn trả `IMPORT_NOT_READY`. `npm run test:db`: **52/52 tests** qua, gồm export đủ 28 bảng trong trạng thái thiếu migration import; kiểm tra dữ liệu tài chính thiếu vẫn fail đóng.
- Đọc qua runtime RLS trên database đang cấu hình: **560 bản ghi tài chính**, xuất và validate đủ **28 bảng**, **198830 byte**. Tất cả nằm trong transaction read-only; không lưu file dữ liệu thật ra ổ đĩa, không áp dụng migration, ghi hoặc reset dữ liệu của người dùng. Hồ sơ trong lượt chẩn đoán dùng ba trường trống; đây là bằng chứng đọc/xuất backend, không phải kiểm tra phiên Auth thật của người dùng trên trình duyệt.
- `TEST_WEBKIT=1 npm run test:e2e -- backup.spec.ts loading.spec.ts`: **33/33 browser tests** qua trên Chromium desktop/mobile và iPhone WebKit giả lập, dùng production build, PostgreSQL/Auth double cô lập. Có ca import chưa sẵn sàng nhưng export vẫn tải, status lỗi không làm nút tải im lặng, lỗi tại thẻ tương ứng, phản hồi HTML giả lập, loading/retry và mô phỏng chặn tải tự động nhưng liên kết Lưu file JSON tải được file đúng định dạng.
- Sau điều chỉnh câu lỗi cuối và trợ năng, chạy riêng ba ca `status failure` trên desktop/mobile/WebKit: **3/3** qua với bản dev cô lập.
- Playwright MCP Firefox sạch và iPhone WebKit giả lập đều nhận sự kiện download, `failure: null` và liên kết lưu trực tiếp còn dùng được. Đã xem ảnh desktop, iPhone và 320px dark/reduced-motion; không tràn ngang. Ảnh `artifacts/settings-after-desktop.png`, `artifacts/settings-after-iphone.png`, `artifacts/settings-after-320-dark.png`. Không thay cho thiết bị thật.
- `npm run check` bản cuối: **133/133 unit tests**, typecheck và production build qua. `git diff --check` qua. Đã rà soát/cập nhật README, catalog, landing/preview, đặc tả backup, kiến trúc, UX và deployment; giữ các mốc cũ.
- Khởi động source hiện tại tại `http://127.0.0.1:3000`; `/settings` trả 307 đến login khi chưa có phiên, giữ nguyên boundary xác thực. Bản preview sao chép cũ không tự nhận thay đổi của source hiện tại.

### Căn đều hai thẻ Cài đặt — 18/10/2026

Trình duyệt Firefox local tái hiện lệch đáy 28,9px ban đầu và 152px sau tải tại 1440px, do `align-items: start`. Sau đổi grid sang `stretch`, hai thẻ cùng mép trên/dưới tại 1440/1100px, trước và sau tải; preview import mở rộng thẻ bên phải vẫn giữ cùng chiều cao. Kiểm thêm 768/375/320px: xếp dọc, không chồng nội dung hoặc tràn ngang. WebKit iPhone giả lập kiểm 1440/375/320px qua. Kiểm cả light/dark; download trả `failure: null`. Đã xem ảnh `artifacts/settings-aligned-1440.png`, có thêm ảnh 320px. Dùng PostgreSQL/Auth double local cô lập, không ghi/reset cloud; không đại diện thiết bị thật. Thay đổi chỉ CSS nên không thêm unit test hoặc chạy lại kiểm thử nghiệp vụ.

### Focus và tooltip biểu đồ Tiết kiệm — 18/10/2026

- Bỏ focus khỏi nhóm chứa cả điểm và nhãn tháng, dùng vòng nhỏ quanh điểm hoặc viền quanh cột/lát khi Tab. Click/tap không còn khung dài xuống trục. Tooltip cho điểm, từng cột nạp/rút, từng lát donut và chú giải; Escape/bấm ngoài đóng, đổi loại biểu đồ/phân bố bỏ lựa chọn cũ. Cuộn ngang do Tab giữ tooltip ở đúng điểm mới.
- `npm test`: **133/133** unit tests qua; `npm run typecheck` và `git diff --check` qua. Production build `next build --webpack` trong runner cô lập qua; Google Fonts IPv6 bị treo nên lần chạy cuối dùng CSS/font Nunito thật tải sẵn bằng IPv4 qua biến môi trường kiểm thử, không sửa cấu hình font ứng dụng.
- `TEST_WEBKIT=1 npm run test:e2e -- savings.spec.ts`: **18/18** qua trên Chrome desktop, Chrome mobile và WebKit mô phỏng iPhone. Thêm **2/2** bài tooltip trên Firefox desktop và WebKit desktop với config tạm trong artifacts, cùng production app local. Không có page errors trong bài tooltip.
- Bài mới kiểm click/tap, hover từng lát thật theo tọa độ để phát hiện tooltip chặn phần bên dưới, số tiền từng cột, nhóm Khác, Tab/focus ring, Escape cả khi hover, Privacy Mode, đổi phân bố, tháng tương lai và hai nơi Tổng quan/Báo cáo. Kiểm không tràn ngang và tooltip nằm trong viewport ở 320px/844px ngang, light/dark và reduced motion; có ảnh `artifacts/savings-point-tooltip-desktop.png`, `artifacts/savings-allocation-tooltip-firefox.png`, `artifacts/savings-chart-320-mobile.png`.
- Đã rà/cập nhật catalog, landing copy, preview cố định, README, đặc tả Tiết kiệm và UX; preview public tiếp tục không đọc API tài chính. Toàn bộ kiểm chứng dùng PostgreSQL/Auth double local cô lập, không ghi dữ liệu cloud; chưa deploy hoặc kiểm trên thiết bị vật lý. Giữ nguyên các mốc kiểm chứng trước đó.

## Dialog và khả năng đọc dữ liệu — 19/10/2026

Triển khai bắt đầu ngày 18/10: Thu nhập, Chi tiêu, Tiết kiệm và Đầu tư dùng header cố định, body cuộn, footer form cố định; detail 960px/form 760px/xác nhận 480px và gần toàn màn hình trên điện thoại. Tóm tắt số liệu, tab có số lượng, bảng/thẻ có nhãn, bộ lọc và 20 dòng/trang; preview có nhãn Trước/Sau và cho đọc toàn bộ thay đổi. Mở/sửa/lưu trong dialog con giữ parent, tab, bộ lọc và vị trí. Đầu tư bổ sung focus helper dùng chung để sửa lỗi trả focus trên WebKit.

- `npm test`: **134/134 unit tests** qua. Bài mới đối chiếu tiền hiển thị với chênh lệch số dư do engine tính ở cả hai phía chuyển tiền, phí/thuế, vàng, tiền gửi/nhận lãi/tái tục và số nguyên vượt `Number.MAX_SAFE_INTEGER`.
- `npm run typecheck` qua; production build `next build --webpack` trong runner kiểm thử cô lập qua. Dùng CSS/font Nunito thật đã cache qua biến môi trường kiểm thử do Google Fonts IPv6 không ổn định; không đổi cấu hình font ứng dụng.
- Lần toàn bộ `TEST_WEBKIT=1 TEST_FIREFOX=1 node scripts/test-postgres.mjs --browser`: **224/228** qua. Bốn lỗi đều là một bài Zen lặp ở bốn trình duyệt, vẫn mong mọi dialog đóng sau khi lưu biểu tượng. Đã cập nhật bài để kiểm tra editor đóng, parent còn mở theo luồng mới rồi chủ động đóng parent trước khi thao tác nền.
- Chạy lại `TEST_WEBKIT=1 TEST_FIREFOX=1 node scripts/test-postgres.mjs --browser tests/browser/zen.spec.ts`: **16/16** qua, gồm cả bốn ca trên. Tổng phạm vi 228 ca đã được kiểm chứng qua lần toàn bộ và lần chạy lại; không tuyên bố một lượt toàn bộ 228/228. Prettier cho các file giao diện/test thay đổi và `git diff --check` đều qua.
- `dialogs.spec.ts`: **12/12** qua trên Chromium desktop, Chromium mô phỏng iPhone, Firefox desktop và WebKit mô phỏng iPhone. Kiểm dữ liệu tổng hợp 0/1/20/21/221 dòng, ranh giới trang, tìm không dấu/không có kết quả, ba lớp dialog, sửa/lưu thật qua API local rồi quay lại đúng nội dung; tháng, đợt vàng, sổ tiền gửi và che tiền/khối lượng.
- Kiểm light/dark, reduced motion, viewport 320/375/768/1024/1440, 844×390 ngang và mô phỏng phóng chữ 200%; không tràn ngang, tiêu đề/nút đóng vẫn hiện khi cuộn, footer form tiếp cận được. Đã xem ảnh detail vàng dark, mobile phóng chữ và hũ chi tiêu desktop. Ảnh được giữ tại `artifacts/dialog-review/`; dữ liệu stress là tổng hợp, không phải số dư thật.
- Bộ toàn ứng dụng còn kiểm auth/landing, backup, hồ sơ, loading/lỗi mạng, xung đột phiên bản, riêng tư, biểu đồ và tooltip Tiết kiệm. Log gốc: `artifacts/dialog-validation.log`; log chạy lại: `artifacts/dialog-zen-validation.log`.
- Đã rà soát/cập nhật README, catalog, landing copy, preview minh họa cố định, UX và đặc tả bốn module. Preview không đọc API tài chính. Không thay API/schema/công thức nghiệp vụ; toàn bộ kiểm chứng dùng PostgreSQL/Auth double local cô lập, không ghi/reset cloud, chưa deploy hoặc kiểm trên thiết bị vật lý.

## Cập nhật ngầm khi quay lại ứng dụng — 19/10/2026

Tổng quan, Chi tiêu và Thu nhập giữ nội dung khi đã có dữ liệu; quay lại trong 60 giây từ lần đọc thành công không tạo request mới. Sự kiện focus/visibilitychange/online được gộp, bỏ qua khi còn request hoặc trang ẩn/offline; reconnect/đổi ngày Việt Nam có thể đọc sớm hơn, tối thiểu 5 giây giữa các lần tải tự động. Gợi ý khôi phục dùng cùng chính sách. Lần mở đầu/đổi năm Thu nhập vẫn tải có phản hồi; lưu, retry và timer đổi ngày vẫn đọc server ngay.

- `npm test`: **141/141** unit tests qua, gồm **7** bài mới về độ mới dữ liệu, request chậm, sự kiện trùng, reconnect, đổi ngày Việt Nam, lỗi/cooldown và đọc bị thay thế.
- `npm run typecheck` qua. Production build `next build --webpack` trong runner cô lập qua; dùng CSS/font Nunito thật đã cache qua `NEXT_FONT_GOOGLE_MOCKED_RESPONSES`, không đổi cấu hình font sản phẩm.
- `TEST_WEBKIT=1 TEST_FIREFOX=1 npm run test:e2e -- foreground-refresh.spec.ts loading.spec.ts expenses.spec.ts income.spec.ts landing.spec.ts`: lượt cuối **112/112** qua trên Chrome desktop, Chrome mobile, Firefox desktop và WebKit mô phỏng iPhone. Log: `artifacts/foreground-validation-final.log`.
- Bộ mới có **20/20** ca trên bốn profile: quay lại sớm không fetch, dữ liệu server thay đổi được phản ánh sau cập nhật ngầm, một request cho các sự kiện trùng, không chèn loading/không đổi tọa độ nội dung, lỗi giữ view và retry có busy/spinner, 401 xóa view, offline/ẩn không tải và reconnect khi ẩn được xử lý khi hiện lại; giữ nội dung và focus bản nháp. Hồi quy giữ loading lần đầu, đổi năm, rollover, lưu/version/idempotency, Auth và preview public độc lập API.
- Lượt đầu có 8 lỗi ở selector mới (tên hũ có emoji trang trí, alert của Next route announcer); đã đổi sang tên truy cập của nút và giới hạn alert trong main, rồi chạy lại toàn bộ trên source cuối. Không dùng kết quả lượt đầu để coi các ca đó đã qua.
- Đã xem ảnh Chi tiêu desktop sáng/mobile tối khi request ngầm còn chờ; ảnh `background-refresh.png` ở `artifacts/browser/foreground-refresh--budget-f8ca6-ut-loading-or-layout-shifts-{desktop,mobile}/`. Các kiểm loading còn kiểm cả hai theme, reduced motion và xoay ngang.
- Đã rà soát catalog, copy landing và preview cố định; khả năng tài chính/trạng thái module không đổi. Cập nhật README, kiến trúc, UX và đặc tả Thu nhập/Chi tiêu/phản hồi giao diện/landing. Toàn bộ bằng chứng dùng PostgreSQL và Auth double local cô lập; không ghi cloud, chưa deploy hoặc kiểm thiết bị vật lý.

## Fund — Vườn an toàn tài chính — 19/10/2026

Đã triển khai `/funds`, API preview/commands và migration bổ sung sổ quỹ độc lập. Living expense lấy mức cấu hình hiệu lực từ hũ chi tháng được chọn, không lấy ngoại lệ/thực chi hoặc hũ tích lũy; người dùng nhập x và xác nhận mục tiêu. Source đổi chỉ tạo đề xuất. Ba cảnh SVG cây/ô/cầu phản ánh số dư, giữ tỷ lệ khi ẩn tiền. Financial Goals tiếp tục là module riêng.

- `npm test`: **155/155 unit tests** qua. Kiểm phép nhân/làm tròn BigInt, nguồn hiệu lực/không hoạt động/0, thay nguồn và x, số dư xuyên lịch sử, chuyển tiền, sửa/hủy, số tiền lớn và vượt 100%, các mốc cảnh 0/24/25/50/75/100/200%, V1 → V2 và ngày giao dịch Việt Nam trong summary backup.
- `npm run test:db`: **58/58 PostgreSQL tests** qua trên cluster local cô lập với runtime `expense_api`/RLS. Bao gồm preview không ghi, retry, version/source conflict, hai owner, composite FK, history append-only, rollback muộn, chuyển liên quỹ, restore V2 đầy đủ Fund/revisions, nhận V1, phát hiện tài khoản chỉ có Fund và schema thiếu.
- `npm run typecheck` và `npm run build` qua; browser runner còn build production bằng webpack trong thư mục riêng. `git diff --check` qua.
- `TEST_FIREFOX=1 TEST_WEBKIT=1 npm run test:e2e -- funds.spec.ts backup.spec.ts expenses.spec.ts landing.spec.ts`: lượt cuối **116/116** qua trên Chromium desktop, Chromium mô phỏng iPhone, Firefox desktop và WebKit mô phỏng iPhone. Trong đó **32 ca Fund**, **84 ca hồi quy** Backup/Chi tiêu/Landing/xác thực.
- Browser Fund kiểm onboarding không mặc định x, preview chưa tạo sổ, ưu tiên, thay nguồn có xác nhận, dialog con giữ tab/bộ lọc, sửa/chuyển thực qua API, version conflict, mất phản hồi sau commit và retry không trùng, ngừng/khôi phục nơi giữ, hủy có lịch sử, phân trang 21 dòng, cập nhật foreground giữ bản nháp khi lỗi và xóa view khi hết phiên, riêng tư, bàn phím, reduced motion, light/dark và không tràn ngang.
- Đã xem ảnh desktop sáng và mobile tối. Ảnh từng profile: `artifacts/funds-light-{desktop,mobile,firefox,webkit}.png` và `artifacts/funds-dark-{desktop,mobile,firefox,webkit}.png`. Landing Fund hiển thị minh họa cả ở màn hình nhỏ, dùng số liệu cố định và không gọi API tài chính.
- Các vòng trước đã phát hiện/sửa: khác thứ tự khóa JSONB gây báo nguồn thay đổi giả, khác độ chính xác timestamp khi replay backup, selector dialog/tab ẩn bị trùng và CSS preview cũ ẩn hình Fund ở mobile. Chỉ dùng kết quả lượt cuối 116/116 để nghiệm thu browser.
- Đã rà/cập nhật catalog, landing/copy/preview, README, đặc tả Fund/Chi tiêu/backup/landing và tài liệu kiến trúc, dữ liệu, UX, deployment/discovery/sample-data. Giữ nguyên các thay đổi đang có trước lượt triển khai.
- Log cuối: `artifacts/funds-unit-validation.log`, `funds-postgres-validation.log`, `funds-browser-validation.log`, `funds-typecheck-validation.log`, `funds-build-validation.log`.

Toàn bộ dữ liệu kiểm thử là tổng hợp, Auth là contract double local; không ghi/reset cloud. Migration `202610190001_funds.sql` cần áp dụng bằng SQL Editor/admin trước khi phát hành source mới. Chưa xác minh cloud deployment, Auth thật hoặc thiết bị vật lý. Backup V2 yêu cầu đủ schema Fund; không bỏ module thiếu khỏi bản sao lưu.

## Dữ liệu review Fund — 19/10/2026

Lượt bổ sung dữ liệu mẫu, tiếp nối lịch sử nghiệm thu triển khai Fund ở trên:

- Unit: **158/158** đạt (`artifacts/fund-review-unit-validation.log`). Generator không sửa bộ bốn module cũ, sử dụng đúng nguồn Chi tiêu, dựng tiến độ 50/105/25% và đủ lịch sử.
- PostgreSQL local riêng: **63/63** đạt (`artifacts/fund-review-postgres-validation.log`). Bao gồm nạp Fund bằng runtime RLS, bảo toàn 28 bảng cũ, retry giữ chỉnh sửa, từ chối version/marker/dữ liệu khác, CLI mặc định không ghi + apply/read-back, backup 35 bảng/biên nhận, reset bị khóa mặc định, bảo toàn owner khác/Auth, rollback lỗi muộn/trigger và migration+seed nguyên tử trên database chưa có Fund.
- Browser production build local: **4/4** đạt trên Chromium desktop/mobile, Firefox desktop, WebKit mobile (`artifacts/fund-review-browser-validation.log`). Kiểm tra dữ liệu nhập thực qua SQL, cả ba tiến độ, phần vượt, bước tiếp theo, hai trang giao dịch/tìm kiếm, lịch sử hủy, nơi giữ ngừng/trống, Privacy Mode và không tràn ngang. Đây là mô phỏng, không phải thiết bị vật lý hoặc Auth cloud thật. Ảnh `artifacts/browser/fund-review-*.png`.
- `npm run typecheck` đạt. Browser runner đã build production bằng webpack và mở thành công; không phát hành deployment.
- `npm run data:preview` đã mở đủ năm module, đăng nhập demo và đọc lại Fund tổng 84.600.000 VND / 39 revision / 6 nơi giữ. Chứng cứ `artifacts/fund-review-preview-readback.json`, ảnh viewport desktop/mobile `artifacts/fund-review-preview-{desktop,mobile}.png`; metadata URL hiện tại ở `artifacts/review-preview.json`. Đây là phiên local riêng, không phải owner cloud.
- Đã đối chiếu catalog/landing/public preview: các dữ liệu minh họa công khai vẫn cố định, không lấy dữ liệu private của owner. README, đặc tả Fund và hướng dẫn sample/reset được cập nhật cùng lượt.
- Cloud chỉ kiểm tra đọc bằng `expense_api` và sao lưu đúng UID: bốn module đã có bộ review cùng dataset; 7 bảng Fund và `data_imports` còn thiếu, role không có CREATE. CLI dừng `FUNDS_MIGRATION_REQUIRED` trước mọi ghi. Package private có `01-enable-and-seed.sql` để SQL Editor/admin chạy. **Chưa nạp Fund, chưa reset cloud, chưa chứng minh deployment hoặc thiết bị vật lý.**

## Help theo từng trang — 20/10/2026

Đã bổ sung bài tiếng Việt cho đủ 12 trang, nút Hướng dẫn dùng chung và các điểm giải thích trong workspace/form. Nội dung tải khi mở, có mục lục, lỗi/thử lại; Help dùng cùng stack dialog, giữ bản nháp và trả focus khi đóng. Bốn module chưa triển khai có bài riêng ghi đúng trạng thái. Định nghĩa ba quỹ dùng chung với hướng dẫn Fund hiện có.

- `npm test`: **167/167 tests**, **20/20 files** đạt. Contract Help kiểm đủ catalog cộng Hồ sơ, sáu phần mỗi bài, ID duy nhất, tác vụ có bước/kết quả, định nghĩa quỹ dùng chung và mọi đích của HelpButton, kể cả các nhánh theo loại form.
- `npm run typecheck`, `npm run build` và `git diff --check` đạt. Log cuối: `artifacts/help-unit-final.log`, `help-typecheck-final.log`, `help-build-final.log`.
- Lượt toàn bộ browser có **319/324 đạt**, còn năm ca bố cục: bộ chọn kỳ Thu nhập dưới 400px ở bốn profile và topbar bị tràn khi phóng 200% trên desktop. Đã sửa độ ưu tiên CSS bộ chọn kỳ và cho topbar có Help xuống dòng. Log: `artifacts/help-regression-final.log`.
- Sau sửa, chạy lại `help.spec.ts profile.spec.ts zen.spec.ts interface-feedback.spec.ts backup.spec.ts`: **100/100 đạt** trên Chromium desktop/mobile, Firefox desktop và WebKit mô phỏng iPhone. Bao gồm cả năm ca lỗi trên, hồ sơ, bộ lọc, sao lưu/khôi phục, theme và phóng chữ. Log: `artifacts/help-regression-layout.log`.
- Lượt cuối `help.spec.ts dialogs.spec.ts`: **36/36 đạt** trên cùng bốn profile, gồm **24 ca Help** và **12 ca dialog hiện có**. Kiểm bổ sung Tab từ tiêu đề được mục lục focus quay về nút đóng, Shift+Tab đi đúng vòng; Escape chỉ đóng lớp trên cùng. Log: `artifacts/help-dialog-final.log`. Sau lượt này chỉ tinh chỉnh đích tra cứu nạp/rút/chuyển ví và hủy giao dịch Đầu tư; contract đích Help, toàn bộ unit, typecheck và build chạy lại đạt.
- Phạm vi Help bao gồm đúng bài cho 12 route; không phát sinh request tài chính hay lệnh ghi khi mở; đọc được khi API nghiệp vụ lỗi; hủy tải chunk và thử lại; đổi route đóng/đặt lại mục; hai form lồng nhau giữ giá trị chưa lưu, vị trí cuộn, focus và khóa cuộn nền. Bộ hồi quy rộng còn bao phủ điều hướng, xác thực, landing và các module tài chính.
- Kiểm viewport 375px, desktop 1440px, ngang 812px, sáng/tối, reduced motion và chữ lớn; nội dung không tràn ngang, tiêu đề/nút đóng vẫn tiếp cận được. Đã xem ảnh 375px sáng và 1440px tối tại `artifacts/help/`. Public preview dùng phần giải thích minh họa cố định cho năm tab, không gọi API tài chính.
- Trong quá trình kiểm tra đã tái hiện hydration mismatch của SVG hướng dẫn cài màn hình chính: `<title>` có nhiều React text node. Gộp thành một chuỗi và chạy lại bài 12 route trên cả bốn trình duyệt không còn lỗi runtime/hydration. Đây là lỗi tái hiện trong trình duyệt sạch local.
- Đã cập nhật/rà soát catalog, landing/preview, README, tài liệu Help, kiến trúc, UX, discovery và các đặc tả liên quan; kiểm liên kết giữa các tài liệu Markdown đạt. Tám liên kết ảnh browser ở các mốc kiểm chứng cũ không còn file trong thư mục artifacts hiện tại; giữ nguyên lịch sử, không tái tạo ảnh để thay thế bằng chứng cũ. Không thêm API, schema, migration hay thay đổi công thức nghiệp vụ cho Help; giữ kiểm tra quyền server từng trang và các thay đổi có sẵn trong workspace.

Các lượt browser dùng production build cô lập, PostgreSQL và Auth contract double local; dữ liệu kiểm thử tổng hợp. Kết quả trên là bằng chứng nhiều lượt có phạm vi rõ ràng, **không phải một lượt toàn bộ 324/324 trên source cuối**. Không ghi/reset cloud, không deploy và không coi mô phỏng là kiểm chứng Auth thật hoặc thiết bị vật lý. Các mốc kiểm chứng cũ được giữ nguyên.

## Hoàn tất 33 phản hồi giao diện — 20/10/2026

Tiếp tục lượt triển khai bị gián đoạn ngày 19/10, kiểm tra trên source hiện tại có cả Fund, Help và khả năng tương thích schema logo. Giữ nguyên các thay đổi sẵn có trong workspace. Lượt cũ `feedback-final-browser.log` đã dừng ở lỗi TypeScript trước khi chạy browser, không được tính là kết quả đạt; lượt mới dưới đây đã hoàn tất trên source hiện tại.

- `npm test`: **167/167 tests, 20/20 files** đạt. Log `artifacts/feedback-resume-unit.log`.
- `npm run test:db`: **67/67 tests, 11/11 files** đạt trên PostgreSQL local cô lập, runtime RLS. Bao gồm schema logo mới/cũ, lỗi lưu metadata và tính nguyên tử. Log `artifacts/feedback-resume-postgres.log`.
- `npm run typecheck` và `npm run build` đạt trên Node **22.12.0**; build mặc định Next.js **16.4.1**. Log `artifacts/feedback-resume-typecheck.log`, `artifacts/feedback-resume-build.log`. Browser runner còn build production bằng webpack trong thư mục riêng; log `artifacts/feedback-resume-next.log`.
- `TEST_FIREFOX=1 TEST_WEBKIT=1 npm run test:e2e`: **324/324 đạt trong một lượt toàn bộ, 10 phút**, gồm 81 ca mỗi profile Chromium desktop, Chromium mô phỏng iPhone, Firefox desktop và WebKit mô phỏng iPhone. Log `artifacts/feedback-resume-browser.log`; `artifacts/browser/.last-run.json` có trạng thái passed, không có failedTests. Sau lượt này chỉ cập nhật tài liệu, không đổi source ứng dụng.
- Bộ mới `interface-feedback.spec.ts`: **16/16** ca trên bốn profile. Kiểm thứ tự/tag menu, sidebar và theme sau reload, theme hệ thống, hướng dẫn cài bốn bước theo thiết bị, quay lại từ Hồ sơ và nút riêng tư khi cuộn; Thu nhập phân biệt thiếu/0, nhập đúng ô tháng, chuẩn hóa tiền, tooltip/privacy, sửa rồi hoàn tác và danh mục ngừng; Chi tiêu select đóng, lỗi field, thêm phân loại lồng nhau giữ bản nháp, logo trong backup và giải mã đủ 13 asset bằng trình duyệt, cột được nhớ và năm trống chỉ xem; form Tiết kiệm/Đầu tư cùng quy tắc chưa đổi/lỗi field.
- Toàn bộ hồi quy còn kiểm dialog cha/con, focus Safari, lịch sử tài chính, phân trang, loading/lỗi mạng/xung đột/retry, backup/import, Auth và preview public không đọc API tài chính. Các bài layout kiểm sáng/tối, reduced motion, nhiều viewport đến 320px, xoay ngang và chữ lớn; không tràn trang trong phạm vi được đo.
- Đã xem ảnh Thu nhập desktop/mobile và Chi tiêu desktop tối từ lượt hiện tại. Ảnh `artifacts/browser/feedback-{shell,income,expenses}-{desktop,mobile,firefox,webkit}.png`, cùng ảnh từng bài layout. Ảnh full-page của trang đã cuộn có thể ghi header sticky tại vị trí viewport đang xem; kiểm vị trí nút riêng tư dùng tọa độ viewport thực.
- Đã rà/cập nhật README, catalog, landing/copy/preview cố định, kiến trúc, UX và các đặc tả Chi tiêu/Thu nhập/Hồ sơ/Tiết kiệm/Đầu tư/Quỹ an toàn/backup/phản hồi giao diện. Ma trận [33 phản hồi](features/interface-feedback-2026-10-19.md) ghi kết quả và quy tắc rà soát thành phần cùng loại. `git diff --check` đạt.

Toàn bộ bằng chứng mới là local với dữ liệu tổng hợp và Auth contract double, không ghi/reset cloud, không deploy, không xác minh Auth thật hoặc thiết bị vật lý. Migration `202610190002_label_visuals.sql` cần cho việc lưu logo/icon tùy chọn; schema cũ vẫn dùng được thao tác không có metadata theo bản sửa tương thích ngày 20/10. Lượt này không tự áp dụng migration cloud. Giữ nguyên các mốc kiểm chứng lịch sử ở trên.

## Đối soát cloud Fund sau script 01 — 20/10/2026

Sau khi người dùng báo đã chạy `imports/funds-review-2026-10-19-f10d12b7/01-enable-and-seed.sql`, đã kiểm tra lại đúng UID `00850da1-9131-4109-8d16-259424eaefc3` qua kết nối `expense_api`, role authenticated và RLS. Cả 7 bảng Fund đã có; marker cả năm module khớp dataset. Chỉ chạy importer ở chế độ đọc mặc định, không seed lại hoặc reset; giữ các thay đổi review hiện có ở module khác.

- Đọc lại Fund version 48: 3 quỹ, 6 nơi giữ, 2 cấu hình, 37 giao dịch gốc / 39 revision và 48 audit. Dựng lại toàn bộ lịch sử bằng domain validator, đối chiếu toàn bộ FundBook và số tiền với package: khớp.
- Emergency 27/54 triệu (50%), Rainy Day 44,1/42 triệu (105%), Sinking 13,5/54 triệu (25%); tổng dự phòng 84,6 triệu, Emergency 4,5 tháng. Nguồn sinh hoạt không đổi (`sourceChanged=false`).
- Snapshot mới đúng owner tại `backups/before-funds-review-00850da1-9131-4109-8d16-259424eaefc3-1792507119998.json`, quyền 0600. Log `artifacts/fund-review-cloud-readback-2026-10-20.log`, kết quả đối soát `artifacts/fund-review-cloud-verified-2026-10-20.json`.
- `data_imports` vẫn thiếu; không ảnh hưởng đọc/ghi Fund, nhưng chức năng restore tại Cài đặt còn cần migration biên nhận. Không tự áp dụng migration hoặc tăng quyền runtime.

Đây là xác minh dữ liệu database cloud qua runtime/RLS, không phải bằng chứng UI deployment, Auth đăng nhập thật hoặc thiết bị vật lý. Reset cloud vẫn chưa thực hiện.

## Tinh chỉnh Help theo phản hồi — 21/10/2026

Hoàn tất bốn phản hồi về vị trí nút, phân cấp đề mục, nhấn ý chính và chuyển động. Hướng dẫn nằm cạnh h1 trên đủ 12 trang, có nhãn đầy đủ trên điện thoại. Các mục lớn 01–06, mục con 3.1/4.1… và khối tư duy/ví dụ/lưu ý giúp đọc lướt; từ khóa, công thức và số tiền minh họa được nhấn theo theme. Help trượt vào 280ms, thu về 220ms; giữ modal/focus/khóa cuộn đến khi đóng xong, có fallback 300ms và bỏ chuyển động khi reduced motion.

- Unit: **168/168**, **20/20 files** đạt; typecheck và production build đạt. Log: `artifacts/help-refinement-unit.log`, `help-refinement-typecheck.log`, `help-refinement-build.log`. Contract bổ sung render toàn bộ nội dung, gồm công thức có dấu `=`, không để lộ dấu nhấn source và vẫn escape HTML.
- Lượt hồi quy `help.spec.ts dialogs.spec.ts zen.spec.ts profile.spec.ts landing.spec.ts`: **100/104 đạt** trên Chromium desktop/mobile, Firefox desktop và WebKit mô phỏng iPhone. Bốn lỗi cùng một ca đọc đủ 12 bài, phát hiện dấu nhấn công thức chưa được xử lý vì bộ tách ban đầu không cho ký tự `=` bên trong. Đã sửa bộ tách và thêm kiểm tra nội dung nêu trên. Log: `artifacts/help-refinement-browser.log`.
- Chạy lại toàn bộ `help.spec.ts` trên source sau sửa: **28/28 đạt** trên cùng bốn profile. Log: `artifacts/help-refinement-browser-final.log`. Các ca Help đã đạt cùng **76 ca hồi quy ngoài Help** của lượt trước; không tuyên bố một lượt 104/104 trên source cuối.
- Kiểm đủ 12 bài, vị trí nút trong tiêu đề, mục lớn đánh số và không có dấu nhấn source trên giao diện. Tiếp tục kiểm mục lục/bàn phím, focus/scroll/bản nháp trong hai dialog bên dưới, lỗi API/chunk và thử lại, đổi route, preview public không gọi API tài chính.
- Ca chuyển động đo vị trí đầu/giữa/cuối lúc mở, vị trí giữa lúc đóng; xác nhận modal vẫn mở, focus ở trong và nền còn khóa cuộn. Tắt animation để kiểm fallback, bật reduced motion để kiểm không còn animation và đóng trả focus đúng.
- Kiểm sáng/tối, 375px, 1440px, 812px ngang, chữ lớn, reduced motion và zoom trong bộ Zen; không tràn ngang, nút đóng tiếp cận được. Đã xem ảnh desktop sáng, mobile sáng và 375px tối. Ảnh: `artifacts/help-refinement/mindset-{desktop,mobile,firefox,webkit}.png`, `examples-{desktop,mobile,firefox,webkit}.png` và `artifacts/help/375-dark.png`.
- Đã cập nhật/rà soát README, catalog, landing/preview, đặc tả Help, kiến trúc, UX và phản hồi giao diện. Liên kết Markdown nội bộ và `git diff --check` đạt; giữ các mốc kiểm chứng cũ.

Kiểm thử dùng production build, PostgreSQL và Auth contract double local với dữ liệu tổng hợp. Không phát hành deployment hoặc ghi/reset cloud; mô phỏng trình duyệt không thay cho Auth thật hay thiết bị vật lý.

## Chủ đề Khu vườn / Dòng nước — 21/10/2026

Thêm hai chủ đề với bảng màu sáng/tối riêng và dùng chung chế độ Sáng/Tối/Theo hệ thống. Phạm vi gồm app, Help, landing/preview cố định, login và offline. Tùy chọn giữ trên trình duyệt; không đổi schema/API tài chính, không thêm tùy chọn vào backup. Bảo toàn các chỉnh sửa tài liệu Help đã có trước đợt này.

- `npm test`: **172/172**, **21/21 files** đạt. Bổ sung kiểm tra tương thích tùy chọn, script trước hydration, fallback khi storage bị chặn, nội dung offline và hình học tiến độ Quỹ. Kiểm tra Quỹ sẵn có tiếp tục bao phủ các mốc 0/24/25/50/75/100% và vượt mục tiêu.
- `npm run typecheck` và `npm run build` đạt, Node **22.12.0**, Next **16.4.1**. Runner browser dùng một production build webpack và PostgreSQL/Auth contract double riêng, không dùng dữ liệu cloud.
- Bộ mới `TEST_FIREFOX=1 TEST_WEBKIT=1 npm run test:e2e -- visual-themes.spec.ts`: **30 đạt, 2 bỏ qua theo engine**. Hai ca service worker chỉ chạy trên Chromium desktop/mobile; ca nội dung offline chạy trên cả Chromium, Firefox và WebKit. Đã kiểm thực tế cache chỉ chứa `/offline.html` với khóa `fm-offline-v3`, offline navigation hiển thị đúng Dòng nước tối.
- Đủ bốn tổ hợp chủ đề × sáng/tối trên 12 trang với dữ liệu tổng hợp. Kiểm native radio/bàn phím, reload, tab đồng bộ, storage bị chặn/giá trị lạ, Theo hệ thống và override, SVG/lời dẫn đúng chủ đề, meta theme-color, public preview không gọi API tài chính, giữ bản nháp dialog đang mở khi đổi chủ đề từ tab khác.
- Đo chữ chính/phụ trên canvas/surface/surface-alt/primary-soft đạt **≥4.5:1**, chữ trên nút primary **≥4.5:1**, màu focus so với surface **≥3:1** cho cả bốn tổ hợp. Kiểm 320/768/1440px, zoom CSS 200%, reduced motion, Help, biểu đồ, Quỹ và che tiền giữ tỷ lệ. Đã xem ảnh desktop sáng và mobile 320px tối tại `artifacts/themes/`; đây là mô phỏng trình duyệt, không phải thiết bị vật lý.
- Rà soát/cập nhật catalog, README, landing/preview, hướng dẫn Cài đặt trong Help và tài liệu kiến trúc/UX/Backup/Quỹ/theme. Liên kết Markdown nội bộ không thiếu đích; giữ các mốc validation cũ.

Hồi quy toàn ứng dụng: **357 đạt, 2 bỏ qua, 1 lỗi** trong 360 ca trên Chromium desktop/mobile, Firefox và WebKit (15,8 phút). Ca lỗi WebKit tìm nút Cột hiển thị trong bản build còn dùng summary: test được cập nhật sang button sau khi runner đã chụp source. Source/test bộ chọn cột và logo Chi tiêu đang được chỉnh song song trong workspace. Log: `artifacts/themes-regression.log`, `artifacts/themes-regression-next.log`; trace: `artifacts/themes-regression/`.

Đã kiểm lại bằng snapshot gồm cả source và tests để tránh trộn phiên bản:

- Snapshot `artifacts/theme-validation-final-hcd5a3pv`: **172 unit đạt**, typecheck và production build webpack đạt. Bộ `visual-themes.spec.ts interface-feedback.spec.ts expense-presentation.spec.ts` có **51 đạt, 2 bỏ qua, 3 lỗi**. Toàn bộ **30 ca theme được chạy** và **16 ca interface-feedback** đều đạt, gồm ca bộ chọn cột từng lỗi vì lệch phiên bản. Ba lỗi thuộc bộ test mới của thay đổi popup Chi tiêu: viewport ngang thấp và seed trước khi trang tải xong. Log: `artifacts/themes-current.log`; trace/ảnh nằm trong snapshot ở `artifacts/themes-current/` và `artifacts/themes/`.
- Sau bản sửa popup/seed song song, snapshot `artifacts/theme-column-final-59so0c9p` kiểm lại hai ca popup mới và ca bộ chọn cột cũ trên đủ bốn profile: **12/12 đạt**. Log: `artifacts/themes-column-final.log`; production-build log và trace nằm trong snapshot ở `artifacts/themes-column-next.log`, `artifacts/themes-column/`. Phần theme giữ nguyên khi đối chiếu source/public với workspace. Sau snapshot này, `column-table.tsx` tiếp tục có chỉnh sửa song song để căn giữa popup trên màn hình hẹp; chỉnh sửa kế tiếp này không thuộc kết quả 12/12 nêu trên.

Các lỗi nêu trên đã có ca kiểm lại đạt trên snapshot tương ứng; không tuyên bố một lượt 360/360 trên source cuối. Phần theme giữ nguyên giữa hai snapshot. Không ghi đè thay đổi bộ chọn cột/logo đang làm song song. Liên kết Markdown nội bộ và `git diff --check` đạt.

Chưa triển khai cloud/deployment hoặc kiểm chứng Supabase Auth thật/thiết bị vật lý trong đợt này. Ba chủ đề Lửa ấm/Kim ngân/Đất lành chỉ ghi nhận định hướng, chưa xuất hiện trong bộ chọn.

## Bộ chọn cột và logo Chi tiêu — 21/10/2026

Đưa nút Cột hiển thị cạnh tiêu đề tháng/số hũ, bỏ hàng trống trước bảng. Bộ chọn dùng native auto popover trên top layer; danh sách công tắc không đẩy bảng và không bị vùng cuộn/dialog cắt. Điện thoại hẹp dùng panel căn giữa; màn hình ngang ngắn tận dụng chiều cao viewport và cho cuộn danh sách. Desktop/card mobile dùng chung lựa chọn cột. Logo 20px, icon nhóm 16px, nhãn phụ thành các cụm có căn hàng; HSBC/Techcombank/MB dùng biểu tượng tách khỏi wordmark, các icon khác lấy từ website chính thức. Nguồn và cách trích phần biểu tượng ở `public/brands/sources.json`.

- `npm test`: **172/172 tests, 21/21 files** đạt. `npm run typecheck`, `npm run build` và `git diff --check` đạt. Node **22.12.0**, Next **16.4.1**. Log `artifacts/column-refinement-final-unit.log`, `column-refinement-final-typecheck.log`, `column-refinement-final-build.log`.
- Bộ tập trung `expense-presentation.spec.ts interface-feedback.spec.ts`: **24/24 đạt** trên Chromium desktop/mobile, Firefox desktop, WebKit mô phỏng iPhone. Log `artifacts/column-refinement-layout-browser.log`. Sau đó tinh chỉnh thêm căn giữa panel ở màn hình ≤480px; **cả 24 ca này cũng đạt trong lượt toàn bộ trên source sau tinh chỉnh**.
- Hai bài mới tương ứng **8/8 ca trên bốn profile**: đo tọa độ bảng trước/sau mở popover, ẩn cột/khôi phục mặc định, bấm ngoài/Escape/trả focus, giữ dialog cha khi đóng popover; kiểm logo ≤20px, căn giữa icon/nhãn và chiều cao hàng với 18 hũ tổng hợp; giữ lựa chọn desktop/mobile sau reload, 320px sáng/tối và 844×390 ngang. Bài sẵn có tiếp tục giải mã đủ 13 asset thương hiệu bằng trình duyệt và kiểm metadata trong backup.
- Lượt toàn ứng dụng **368 ca**: **342 đạt, 24 lỗi, 2 bỏ qua**. Log `artifacts/column-refinement-final-browser.log`, production-build log `column-refinement-final-next.log`, trace `artifacts/column-refinement-final/`. Lượt bị kéo dài **5,3 giờ**; phần lớn lỗi là timeout. Ví dụ trace ca Zen Firefox ghi khoảng 925 giây không tiến triển trong setup rồi test hết hạn trước khi kiểm trạng thái 401. Đây là dấu hiệu gián đoạn thực thi, không đủ để tự coi những ca đó đã đạt.
- Chạy lại đúng 24 test ID bằng `--last-failed`: **21 đạt, 3 timeout**, log `artifacts/column-refinement-failures-browser.log`. Chạy lại đúng ba ca còn lại: **3/3 đạt trong 1,3 phút**, gồm bốn tổ hợp theme trên mobile, đọc Help đủ 12 trang trên Firefox và bố cục tài chính trên Firefox. Log `artifacts/column-refinement-final-three-browser.log`; danh sách test cuối `artifacts/column-refinement-final-three.json` có trạng thái passed. Source/public được đối chiếu SHA-256 không đổi giữa các lượt; không tăng timeout hoặc nới kỳ vọng để nhận kết quả đạt.
- Tổng phạm vi **366 ca có chạy đã được xác nhận qua lượt toàn bộ và các lượt chạy lại**, không tuyên bố một lượt toàn bộ 368/368. Hai ca bỏ qua là service worker trên Firefox/WebKit theo điều kiện engine có sẵn; service worker vẫn chạy trên hai profile Chromium. Tài liệu offline được kiểm trên mọi engine.
- Đã xem ảnh desktop và mobile 320px tối; panel có đủ lựa chọn trên điện thoại dọc, các cụm logo/tên gọn. Ảnh từ source cuối nằm tại `artifacts/column-refinement-final/expense-presentation-colum-23f12-k-across-desktop-and-mobile-{desktop,mobile,firefox,webkit}/column-popover.png`, `column-320-light.png`, `column-320-dark.png`. Bằng chứng bổ sung của bộ tập trung giữ tại `artifacts/column-refinement-layout/`.
- Các lượt đầu đã phát hiện/sửa mất focus khi reset trở thành disabled và danh sách bị co về 0 trên màn hình ngang ngắn; sửa setup mới để đợi workspace đăng nhập xong trước khi seed, selector theo vị trí nút mới và asset BIDV trả HTML ở URL favicon cũ. Chỉ dùng các lượt trên source sau sửa để xác nhận phạm vi tương ứng.
- Đã rà/cập nhật README, catalog, landing/copy/preview, đặc tả Chi tiêu, kiến trúc, UX và phản hồi giao diện. Preview Timo/HSBC vẫn dùng tên/số tiền minh họa cố định, không gọi API tài chính. Giữ các thay đổi Help/theme có sẵn trong workspace và lịch sử validation trước đó.

Toàn bộ kiểm chứng mới dùng production build, PostgreSQL và Auth contract double local với dữ liệu tổng hợp; mobile là mô phỏng. Không ghi/reset cloud, không deploy hoặc xác minh Auth thật/thiết bị vật lý. Không đổi brand key, schema hay công thức tài chính; đợt tinh chỉnh này không cần migration mới.

## Bổ sung Vàng — Kim ngân — 21/10/2026

Mở rộng chủ đề trình duyệt thành Khu vườn/Dòng nước/Kim ngân, giữ cùng Sáng/Tối/Theo hệ thống. Kim ngân có token sáng/tối, tám cảnh SVG, ba cảnh Quỹ theo tỷ lệ, lời dẫn/icon và offline. Không thay đổi schema/API, cách tính số tiền, backup, logo thương hiệu hay emoji người dùng. Chỉ Lửa ấm/Đất lành còn là định hướng chưa triển khai; ghi nhận Kim ngân trong phần validation trước là lịch sử trước lần bổ sung này.

Bằng chứng local với Node 22.12.0 / Next.js 16.4.1:

- `npm test`: **173/173** qua 21 file, gồm chuẩn hóa ba chủ đề, script trước hydrate, offline cùng copy/màu, các mốc Quỹ 0/25/50/75/100%, giới hạn hình khi vượt mục tiêu hoặc phần trăm rất lớn.
- `npm run typecheck`: đạt. `npm run build`: đạt (Turbopack), log `artifacts/gold-theme-build.log`. Các lượt browser cũng biên dịch production bằng Webpack trong app tạm riêng.
- Rà soát catalog, landing copy, preview dùng dữ liệu cố định, README, kiến trúc, UX, themes, Funds, Help, backup và UI feedback; giữ các chỉnh sửa/lịch sử đã có. Preview không thêm API tài khoản; không thêm đồng bộ tài khoản hoặc khả năng nhập tài chính ngoại tuyến.

- Browser hồi quy: `TEST_FIREFOX=1 TEST_WEBKIT=1 npm run test:e2e -- visual-themes.spec.ts funds.spec.ts --grep 'theme|identit|preferences|real progress'`: **36 đạt, 2 bỏ qua, 2 lỗi kiểm thử / 40 ca**; log `artifacts/gold-theme-browser.log`. Toàn bộ **34 ca theme thực thi đạt**, hai ca service worker bỏ qua trên Firefox/WebKit; HTML offline vẫn được kiểm tra ở mọi engine. Hai lỗi là selector Quỹ chọn đồng thời SVG và nhãn lời dẫn (strict-mode), không phải lỗi tính năng; selector đã giới hạn vào `.fund-scene`.
- Chạy lại riêng Quỹ sau sửa selector trên Chromium desktop/mobile, Firefox và WebKit: **4/4 đạt**, log `artifacts/gold-fund-browser.log`. Có kiểm tra 0/25/50/75%, vượt mục tiêu (hình 100%, số vẫn 200%), che tiền, bàn phím và giảm chuyển động. Cộng theo ca riêng biệt, **34 ca theme + 4 ca Quỹ đã đạt** qua các lượt chạy, không diễn giải lượt 40 ca ban đầu thành một lượt chạy không lỗi.
- Khi rà soát bài kiểm tra, phát hiện viewport bị giữ ở desktop sau loạt ảnh settings; đã thêm khôi phục viewport thiết bị đầu mỗi tổ hợp. Chạy lại ma trận sáu tổ hợp trên Chromium iPhone và WebKit iPhone: **2/2 đạt**, log `artifacts/gold-responsive-browser.log`, ảnh ở `artifacts/gold-responsive-images/`. Mỗi ca đi qua 12 workspace, biểu đồ, Help, dialog Quỹ, che tiền và settings ở 320/768/1440px.
- Các ca theme còn kiểm tra radio/bàn phím/focus, tải lại/chuyển trang, nhiều tab, storage bị chặn/không hợp lệ, trước paint/hydration, đổi hệ điều hành và ghi đè, bảo toàn bản nháp, reduced motion, metadata và service worker offline thật trên Chromium. Đo các token chữ trên canvas/surface/surface-alt/primary-soft đạt tối thiểu 4.5:1, nút 4.5:1, focus 3:1; riêng chữ Kim ngân thấp nhất khoảng **4.84:1 sáng / 5.77:1 tối**. Kiểm tra 320px và phóng to bằng CSS zoom 200%.
- Đã xem ảnh bộ chọn Kim ngân sáng desktop, sáng 320px, Tổng quan tối desktop/điện thoại và Quỹ sáng; minh họa, lựa chọn và bố cục hiển thị đúng. Ảnh ở `artifacts/themes/` và `artifacts/gold-responsive-images/`. `artifacts/gold-theme-validation-source.json` ghi hash 14 file theme khớp app production tạm và không đổi qua các lượt kiểm tra; lưu hash bài kiểm tra trước/sau hai sửa đổi kiểm thử trên.
- Kiểm tra đường dẫn Markdown nội bộ và `git diff --check`: đạt. Lịch sử validation và các chỉnh sửa bộ chọn cột/logo từ công việc trước được bảo toàn.

Giới hạn: bằng chứng từ trình duyệt local, viewport/motion/color-scheme mô phỏng, PostgreSQL tạm và Auth contract double. Không xác nhận Supabase Auth thật, cloud/deployment hay thiết bị vật lý; không chạy lại toàn bộ browser suite của các nghiệp vụ khác trong lần bổ sung theme này.

## Rà soát form, trạng thái lưu và dialog toàn ứng dụng — 21/10/2026

Đã áp dụng toast sau ghi nhận cho Chi tiêu, Thu nhập, Tiết kiệm, Đầu tư, Quỹ an toàn, Hồ sơ và khôi phục trong Cài đặt; lỗi giữ tại form. Mất phản hồi ghi được báo là chưa xác nhận, giữ nội dung/mã yêu cầu để thử lại; lỗi tải lại sau ghi được báo riêng. Các ô tiền VND có dòng đọc số, các ô lượng/hệ số không mang định dạng tiền. Dấu `*` sát nhãn, lỗi dưới trường và focus đến trường lỗi đầu. Footer dialog giữ vị trí; xem trước Quỹ cho bảng Trước–Sau và chênh lệch của mục thực sự đổi. Nút thu gọn sidebar, Help, logo mobile và bố cục Hồ sơ được rà trên màn hình hẹp.

Bằng chứng local trên Node 22.12.0, Next.js 16.4.1, PostgreSQL tạm và Auth double:

- `npm test`: **173/173**; `npm run test:db`: **67/67**; `npm run typecheck` và `npm run build`: đạt trên source cuối. `git diff --check` và kiểm tra đích liên kết Markdown tới tài liệu nội bộ: đạt. Tám liên kết ảnh lịch sử trong `artifacts/browser` là file tạm và hiện không còn sau khi runner dọn thư mục giữa các lượt; số liệu validation lịch sử vẫn được giữ nguyên.
- `TEST_FIREFOX=1 TEST_WEBKIT=1 npm run test:e2e -- profile.spec.ts funds.spec.ts`: **48/48** trên Chromium desktop/mobile, Firefox desktop và WebKit mô phỏng iPhone. Có lưu/hủy, conflict, mất phản hồi, bản nháp, số đọc dưới ô, preview và theme Kim ngân.
- Hồi quy toàn bộ `npm run test:e2e`: **182/186** đạt trên Chromium desktop/mobile. Bốn lỗi còn lại là bộ chọn test cũ tìm `.expense-error` trong Thu nhập; giao diện thực dùng `.form-error-summary` và ảnh trạng thái cho thấy lỗi vẫn ở form. Đã sửa bộ chọn. Lượt chọn lọc sau sửa trên bốn cấu hình: **42/44**; hai lỗi đếm cả hàng tiêu đề bảng Quỹ bằng accessibility role trên mobile, khi hàng này bị CSS ẩn trực quan. Đã giữ header trong cây truy cập và đổi test đếm hàng dữ liệu; chạy lại ca giao dịch Quỹ **4/4 đạt** trên bốn cấu hình. Các ca Thu nhập đã sửa đều đạt trong lượt 42/44.
- Bộ browser bao phủ 320/375/768/1440px, màn hình ngang ngắn, chữ phóng lớn, bàn phím, reduced motion, ba chủ đề Sáng/Tối, modal lồng nhau và Privacy Mode. Kiểm trường hợp backup mất phản hồi sau commit và thử lại cùng mã yêu cầu, không nhân bản dữ liệu.

Đã rà/cập nhật catalog, landing copy, preview minh họa cố định, README, kiến trúc UX và đặc tả Chi tiêu/Thu nhập/Tiết kiệm/Đầu tư/Quỹ/Hồ sơ/backup/phản hồi giao diện. Preview không gọi API tài chính, trạng thái triển khai module và schema/API tài chính không đổi. Kết quả trên là local và trình duyệt mô phỏng; chưa kiểm trên Supabase Auth/cloud thật hoặc thiết bị vật lý. Những lỗi ở hai lượt browser ban đầu là giả định của test đã được sửa và kiểm riêng; không diễn giải các lượt đó thành một lần chạy toàn bộ không lỗi.

## Bổ sung Đỏ — Lửa ấm — 22/10/2026

Thêm `fire` vào danh sách theme dùng chung, bộ chọn bốn thẻ (hai cột desktop/tablet, một cột dưới 561px), token sáng/tối, lời dẫn/icon, tám cảnh SVG và ba cảnh Quỹ. Theme dùng đỏ gạch/san hô, lửa/đèn lồng/than hồng và núi lửa tĩnh cách điệu. Không có hoạt ảnh nền lặp; giữ tỷ lệ Quỹ, mốc tiến độ, giới hạn hình, che tiền, bản nháp, thuật ngữ tài chính, logo, emoji và token cảnh báo/lỗi. Cache offline lên `fm-offline-v5`, vẫn chỉ chứa fallback HTML. Không thêm API, schema, đồng bộ tài khoản hoặc trường backup.

Bằng chứng local, Node 22.12.0 / Next.js 16.4.1:

- `npm test`: **174/174** qua 21 file; log `artifacts/fire-theme-unit.log`. Có kiểm tra bootstrap bốn theme, giá trị lạ/storage bị chặn, offline cùng copy/màu, ánh sáng/tiến độ lửa tăng dần và giới hạn hình khi vượt 100%/phần trăm rất lớn.
- `npm run typecheck`: đạt; log `artifacts/fire-theme-typecheck.log`. `npm run build` trên workspace hiện tại: đạt (Turbopack), log `artifacts/fire-theme-integrated-build.log`.
- Lượt build đầu dừng vì công việc landing song song đang tham chiếu `marketing-landing` và `marketing.css` trước khi hai file xuất hiện. Để tiếp tục kiểm tra theme, tạo bản chụp `artifacts/fire-theme-validation-8eios7vh`, chỉ dùng public page/layout đã staged trước thay đổi marketing; không thay thế hai file trong workspace thật. Các file khác được chụp cùng source/test. Build bản chụp đạt, log `artifacts/fire-theme-snapshot-build.log`.
- Sau khi landing mới đầy đủ, kiểm tra tích hợp trên source hiện tại bằng `visual-themes.spec.ts --grep-invert 'eight theme combinations'`: **34 đạt, 2 bỏ qua / 36 ca**, log `artifacts/fire-theme-integrated-browser.log`. Chạy Chromium desktop/iPhone mô phỏng, Firefox desktop, WebKit iPhone mô phỏng. Bao phủ radio/bàn phím/focus, tải lại/chuyển trang/nhiều tab, storage bị chặn/giá trị lạ, đổi hệ điều hành/ghi đè, giữ bản nháp, reduced motion, tương phản, 320px/CSS zoom 200%, metadata, offline HTML và service worker thật trên Chromium. Hai ca bỏ qua là service worker trên Firefox/WebKit; HTML offline được kiểm tra ở mọi engine.
- Kiểm tra landing thành viên với Water/Gold/Fire sau đăng nhập: nhánh SVG đúng theme, không có lỗi hydration trong ca kiểm tra, preview không gọi API dữ liệu tài chính. Cho phép request phiên/hồ sơ. Marketing khách dùng palette riêng theo công việc landing song song; theme đã lưu và login/ứng dụng không bị đổi bởi palette này.

## Phân loại trang chủ khách/thành viên — 22/10/2026

Phạm vi: landing marketing độc lập theme cho khách tại `/`, giữ landing theo theme cho người đăng nhập; preview minh họa dùng chung dữ liệu, biến thể trung tính; metadata/ảnh Open Graph cùng nhận diện marketing. Không thay API, schema hoặc page guard.

- `npm test`: **174/174**, 21 files; `npm run typecheck` đạt. Log: `artifacts/marketing-unit.log`, `artifacts/marketing-typecheck.log`.
- Bộ landing và ba theme thành viên: **48/48 ca đạt trong một lượt** trên Chromium desktop, Chromium mô phỏng mobile, Firefox desktop và WebKit mô phỏng iPhone. Log `artifacts/marketing-verified-browser.log`, output `artifacts/marketing-verified-browser/`. Kiểm login/logout, toàn bộ route riêng, bearer giả, safe next, callback/phiên thu hồi, Auth outage, no-JS, preview không gọi API tài chính, màu khách độc lập bốn theme × ba mode, theme thành viên giữ nguyên, 320/375/768/1024/1440px, landscape, zoom 200%, reduced motion và bàn phím tab preview.
- Production build Webpack với Node **22.12.0**, Next **16.4.1** đạt trong runner PostgreSQL/Auth local riêng. Log: `artifacts/marketing-verified-next.log`; source snapshot `artifacts/browser-app-QyfdjK`, manifest `artifacts/marketing-source-manifest.json`.
- Bộ không cấu hình Auth: **1/1** desktop, kiểm nội dung marketing, preview, metadata/ảnh OG trả PNG, redirect private page và thông báo thiết lập login. Log `artifacts/marketing-unconfigured-browser.log`; lượt này trước tinh chỉnh hàng tab preview mobile, dùng cùng phân loại phiên và metadata.
- Đã xem ảnh desktop và 320px: `artifacts/landing/marketing-verified-desktop.png`, `marketing-verified-320.png`, `marketing-verified-preview-320.png`. Sửa cột hero và preview dùng minmax(0, 1fr), tab preview xuống hàng, chỉ số xếp dọc để không bị shell overflow che nội dung. Kiểm thử đo bounds/scrollWidth của các khối bên trong, không chỉ document; vòng trang trí được phép vượt khung.
- Các cặp màu chữ chính/phụ/CTA trên nền marketing có tỷ lệ tương phản **4,87:1–15,58:1** theo tính toán sRGB từ token; không tuyên bố đây là audit accessibility đầy đủ.
- Lượt trung gian có một lỗi dọn trace `ENOENT` do hai runner dùng chung outputDir. Lượt xác nhận dùng `--output=artifacts/marketing-verified-browser` riêng. Một kỳ vọng Auth outage và selector trùng hình/lời dẫn được sửa để kiểm đúng phiên có sẵn; không tăng timeout hoặc nới quyền truy cập.
- Đã rà/cập nhật catalog, landing hai nhóm, preview, README, kiến trúc, UX, đặc tả landing/theme và ảnh Open Graph. Giữ nguyên lịch sử validation trước đó.

Giới hạn: tất cả là local production build và PostgreSQL/Auth contract double; mobile/WebKit là mô phỏng, không phải thiết bị vật lý hay Supabase Auth/PKCE thật. `/` trả marketing trong HTML ban đầu và khi không có JavaScript; provider có user thì chuyển sang bản thành viên. Không deploy, không ghi dữ liệu cloud.

- Hồi quy đầy đủ trên bản chụp cố định: `visual-themes.spec.ts funds.spec.ts --grep 'theme|identit|preferences|real progress'`: **46 đạt, 2 bỏ qua / 48 ca**, log `artifacts/fire-theme-snapshot-browser.log`. Mỗi engine đi qua tám tổ hợp theme × sáng/tối, 12 workspace, Help, dialog, biểu đồ và settings 320/768/1440px; phục hồi viewport thiết bị ở đầu mỗi tổ hợp. Có tám ca Quỹ Gold/Fire trên bốn cấu hình, kiểm 0/25/50/75%, vượt mục tiêu (hình 100%, số 200%), riêng tư và giảm chuyển động. Đây là hồi quy bản chụp với landing trước refactor; không diễn giải nó thành một lượt 48 ca trên landing marketing cuối.
- `artifacts/fire-theme-validation-source.json` ghi source, hai public-file overlay và hash kiểm chứng: 11 file triển khai theme/Quỹ/offline không đổi qua các lượt kiểm tra. Tích hợp landing mới được kiểm riêng trong lượt 34 ca ở trên; metadata, token và các nhánh SVG tương ứng đúng lựa chọn.
- Đo chữ thường trên các bề mặt canvas/surface/surface-alt/primary-soft ≥4.5:1, nút ≥4.5:1, focus ≥3:1; riêng Fire chữ thấp nhất khoảng **4.79:1 sáng / 6.07:1 tối**. So sánh token danger/warning và nền trạng thái giữa bốn theme trong cùng chế độ cho kết quả giữ nguyên. Không chỉ dựa vào màu để mô tả lỗi.
- Đã xem ảnh bộ chọn desktop sáng, Tổng quan tối desktop và bộ chọn 320px tối; ảnh ở `artifacts/fire-theme-images/`. Bốn thẻ khiến ảnh element ở viewport cao 1600px cắt phần chế độ cuối; đã nâng chiều cao chụp lên 2400px trong test hiện tại, không đổi code UI. Kiểm tra bổ sung bằng `artifacts/fire-theme-manual-capture.mjs` đạt ở 320px: chọn Fire, System, Dark; chụp đủ bốn thẻ và cả ba chế độ sau khi chuyển màu hoàn tất, ảnh `artifacts/fire-theme-settings-phone-full.png`.
- Đã cập nhật/rà catalog, landing thành viên và preview minh họa cố định, README, kiến trúc, UX, themes, Funds, Help, backup và UI feedback; giữ lịch sử và các sửa đổi từ công việc song song. Liên kết tới tài liệu mới/cập nhật hợp lệ, `git diff --check` đạt. Các ảnh lịch sử đã thiếu trong thư mục artifact tạm từ trước vẫn được ghi nhận trong phần validation trước, không tái tạo hoặc thay thế bằng bằng chứng mới.

Giới hạn: trình duyệt local và mô phỏng viewport/color-scheme/motion, PostgreSQL tạm, Auth contract double; chưa xác nhận Supabase Auth/cloud/deployment hoặc thiết bị vật lý. Không chạy lại toàn bộ browser suite của các nghiệp vụ không liên quan.

## Bổ sung Nâu — Đất lành — 22/10/2026

Hoàn thành bộ năm theme bằng `earth`: nền cát/nâu đất sáng–tối, icon địa hình, lời dẫn, tám cảnh SVG và ba cảnh Quỹ. Địa hình, lớp đất, đá cuội, bình đất nung và ruộng bậc thang tạo khác biệt với hình cây lá của Khu vườn. Bộ chọn ba cột desktop, hai cột 561–900px và một cột dưới 561px. Cùng Sáng/Tối/Theo hệ thống, đổi tức thời, giữ bản nháp và đồng bộ trình duyệt giữa tab; cache offline `fm-offline-v6` chỉ chứa fallback HTML. Không thêm API/migration, đồng bộ tài khoản hoặc dữ liệu vào backup; logo/emoji và ngữ nghĩa tài chính/cảnh báo giữ nguyên. Landing marketing khách tiếp tục dùng nhận diện riêng.

Bằng chứng local với Node 22.12.0 / Next.js 16.4.1:

- `npm test`: **176/176**, 21 file, log `artifacts/earth-theme-unit.log`. Bao phủ registry năm theme, parser bootstrap/storage, offline cùng copy/màu, tám cảnh địa hình riêng biệt, nền/mái trú tăng dần và đá tiến lên đích. Kiểm giới hạn hình ở 100% với phần trăm vượt mục tiêu hoặc rất lớn dùng chung mọi nhánh SVG.
- `npm run typecheck`: đạt, log `artifacts/earth-theme-typecheck.log`; `npm run build`: đạt (Turbopack), log `artifacts/earth-theme-build.log`. Browser chạy build production Webpack riêng, PostgreSQL tạm và Auth contract double.
- Bản chụp source/test đầy đủ `artifacts/earth-theme-validation-gl6lj5r1` dùng đúng public layout/page hiện tại, không có overlay. `artifacts/earth-theme-validation-source.json` ghi hash, phạm vi và source của lượt kiểm tra đầu; bản mã cuối sau sửa Tab được ghi riêng bên dưới.

### Hoàn tất thao tác bàn phím và hồi quy cuối — 22/10/2026

- Lượt đầu: **53 đạt, 2 bỏ qua, 1 lỗi / 56 ca**, log `artifacts/earth-theme-browser.log`. Lỗi nằm ở Tab từ Chủ đề sang Chế độ hiển thị trên WebKit. Sửa giả định “phải focus Tối” thành “focus một radio chế độ” vẫn còn **3 đạt, 1 lỗi / 4 ca** (`artifacts/earth-theme-keyboard.log`), vì Tab thực sự bỏ qua cả nhóm trong cấu hình WebKit này.
- Tái hiện bằng HTML radio tối giản trên WebKit desktop/iPhone: Tab mặc định rời nhóm; khai báo `tabIndex=0` trên lựa chọn đang chọn đưa focus vào nhóm kế tiếp. Sửa cả hai nhóm trong `ThemePicker`: lựa chọn đang chọn có `tabIndex=0`, các lựa chọn khác `-1`; vẫn dùng radio và phím mũi tên native. Ca hồi quy kiểm Tab, đổi chế độ bằng mũi tên/Space, dữ liệu lưu và nhiều tab. Kiểm riêng sau sửa: **4/4 đạt**, log `artifacts/earth-theme-keyboard-final.log`.
- `npm run check` trên mã cuối đạt: **176/176 unit test**, typecheck và build Turbopack, log `artifacts/earth-theme-final-check.log`.
- Lượt hồi quy cuối trên bản mã cố định `artifacts/earth-theme-final-oai3sf0y`: **54 đạt, 2 bỏ qua / 56 ca**, log `artifacts/earth-theme-final-browser.log`; không có ca lỗi. Chạy `TEST_FIREFOX=1 TEST_WEBKIT=1 TEST_THEME_MATRIX=earth` với `visual-themes.spec.ts funds.spec.ts --grep 'theme|identit|preferences|real progress'`. Hai ca bỏ qua là service worker trên Firefox/WebKit; offline HTML được kiểm tra ở mọi engine, service worker thực được kiểm trên Chromium.
- Phạm vi: cả năm theme trong registry, radio/ảnh thu nhỏ, bàn phím, lưu/tải lại/nhiều tab, giá trị lạ, storage bị chặn, Theo hệ thống/ghi đè và tương phản đủ mười tổ hợp sáng/tối. Riêng Earth sáng/tối đi qua 12 workspace, Help, dialog, biểu đồ, che tiền và settings 320/768/1440px; không diễn giải thành ma trận mọi module của cả năm theme. Có 12 ca Quỹ Gold/Fire/Earth trên bốn cấu hình, kiểm 0/25/50/75%, vượt mục tiêu (hình 100%, số 200%), riêng tư và giảm chuyển động.
- Landing thành viên Water/Gold/Fire/Earth giữ đúng nhánh minh họa, không thấy lỗi hydration trong ca kiểm tra và preview không gọi API dữ liệu tài chính; request phiên/hồ sơ được phép. Theme và display mode độc lập, bản nháp đang mở được giữ khi tab khác đổi sang Earth.
- Đo token chữ trên canvas/surface/surface-alt/primary-soft ≥4.5:1, nút ≥4.5:1, focus ≥3:1; Earth thấp nhất khoảng **4.72:1 sáng / 5.81:1 tối**. Token cảnh báo/lỗi giữ nguyên giữa các theme trong cùng mode. Có kiểm CSS zoom 200% và reduced motion.
- Đã xem ảnh bộ chọn Earth sáng desktop/tối 320px và Tổng quan tối desktop; đủ năm thẻ, đúng chủ đề riêng, không thấy tràn ngang. Ảnh lượt cuối ở `artifacts/earth-theme-final-images/`. `artifacts/earth-theme-final-source.json` ghi source/test không có overlay và hash 14 file triển khai/kiểm thử vẫn khớp workspace sau hồi quy.
- Đã rà/cập nhật catalog, landing/preview số liệu cố định, README, kiến trúc/UX, themes, Quỹ, Help, backup và UI feedback; không đổi trạng thái nghiệp vụ hoặc đọc dữ liệu tài khoản trong preview. Bổ sung hướng dẫn điểm Tab của mỗi nhóm radio vào tài liệu theme/UX, bảo toàn lịch sử validation và các sửa đổi đã có. Liên kết tài liệu nội bộ hợp lệ, `git diff --check` đạt; các link PNG artifact lịch sử đã thiếu từ trước được giữ nguyên.

Giới hạn: bằng chứng local, PostgreSQL tạm, Auth contract double, trình duyệt/viewport/color-scheme/motion mô phỏng. Chưa xác nhận Supabase Auth/cloud/deployment hoặc thiết bị vật lý; không chạy lại toàn bộ browser suite của các nghiệp vụ ngoài phạm vi theme.

## Logo trung tính và Anh/Việt trong app — 22/10/2026

Đổi logo sang hũ tích lũy/đồng xu màu than–ngà, độc lập năm theme; đồng bộ sidebar/mobile, public header/preview, favicon và bộ icon PWA/Apple. Thêm lựa chọn Tiếng Việt/English trong Cài đặt, mặc định vi, lưu trình duyệt/cookie, cập nhật giữa tab và giữ workspace/bản nháp/bộ lọc. Toàn bộ workspace, trang dự kiến, hồ sơ, Help, biểu đồ, tooltip và lỗi/thông báo có hai ngôn ngữ. Landing, preview công khai và đăng nhập giữ tiếng Việt. English dùng en-GB, vẫn VND và giờ Việt Nam. Không có migration hoặc thay đổi dữ liệu cloud.

### Bằng chứng local

- `npm test`: **187/187** qua trên 22 file. Kiểm tra khóa/tham số dịch, namespace, đủ bài và anchor Help Anh/Việt, định dạng tiền lớn/số lượng chính xác, parser phân nhóm/thập phân, metadata lỗi và CSV giữ dữ liệu người dùng/chống công thức.
- `npm run test:db`: **67/67** qua trên 11 file, PostgreSQL local cô lập với role/RLS thực. Không dùng database cloud để thử ghi.
- `TEST_WEBKIT=1 TEST_FIREFOX=1 npm run test:e2e -- tests/browser/localization.spec.ts --output=artifacts/localization-verified`: **28/28** qua, một lượt sạch trên Chromium desktop, Chromium iPhone mô phỏng, Firefox desktop và WebKit iPhone mô phỏng. Mỗi cấu hình kiểm tra 5 theme × 3 mode × 2 ngôn ngữ, bàn phím radio, reload/SSR, nhiều tab, storage bị chặn, giao diện từ 320px, mọi trang và Help, giữ tên/ghi chú, bản nháp số lỗi theo ngôn ngữ lúc nhập, trạng thái chưa xác nhận ghi và retry cùng ID. Kiểm tra trang công khai/đăng nhập vẫn tiếng Việt, preview không gọi API tài chính.
- `TEST_WEBKIT=1 TEST_FIREFOX=1 npm run test:e2e -- tests/browser/localized-gold.spec.ts --output=artifacts/localized-gold-browser`: **4/4** qua. Tạo danh mục vàng bằng English với nhãn `chi`/`luong/tael` nhưng lưu enum `chỉ`/`lượng/cây`; đổi locale trong form giữ lượng `1.25`/`1,25`, request gửi `1.25` và giá trị VND đối chiếu chính xác. Chỉ dịch nhãn option, không dịch giá trị hợp đồng dữ liệu.
- `npm run test:e2e -- expenses.spec.ts income.spec.ts savings.spec.ts investments.spec.ts funds.spec.ts profile.spec.ts backup.spec.ts help.spec.ts landing.spec.ts dialogs.spec.ts --output=artifacts/localization-regression-verified`: **124/124** qua trong lượt sạch desktop/mobile. Bao gồm nhập/sửa/xóa, lịch sử, chốt/mở lại, xung đột/retry, backup/restore, nested dialogs/focus/scroll, Auth/origin/owner và landing độc lập dữ liệu.
- TypeScript strict/typegen và production build Next.js 16.4.1/Node 22.12.0 qua. Browser runner tạo checkout riêng dưới `artifacts/`, build `next build --webpack` rồi chạy `next start`; giữ server phát triển hiện có trên cổng 3000. Log build: `artifacts/localization-next-verified.log`, `artifacts/localization-regression-verified-next.log`, `artifacts/localized-gold-next.log`.
- Dữ liệu và Auth là mẫu/double local. Fallback service worker được kiểm tra với kết nối tắt thật trong Chromium/WebKit; Firefox xác nhận cache rồi thực thi tài liệu offline bằng mô phỏng response vì Playwright Firefox chặn navigation trước service worker khi bật offline. Cache vẫn chỉ chứa `/offline.html`; không có nhập/đồng bộ tài chính offline.

Ảnh kiểm tra nằm tại `artifacts/localization/settings-{desktop,mobile,firefox,webkit}.png`. Các thư mục output riêng lưu `.last-run.json` và trace lỗi nếu có; các lượt sạch cuối đều không có failed tests. Những lượt dò lỗi ban đầu không được tính thành bằng chứng pass: đã sửa lỗi thông báo field chưa có nội dung, khôi phục lựa chọn sau storage bị chặn, giữ ID cột qua locale và tách nhãn đơn vị vàng khỏi giá trị lưu.

Đã rà soát/cập nhật catalog, landing/preview cố định, README, kiến trúc, UX, theme, Help và các đặc tả liên quan. Source implementation và kiểm chứng mô phỏng local không chứng minh deploy, Supabase Auth/email thật, cài PWA thật hoặc thiết bị vật lý.

## Bố cục mobile, tab và vùng cuộn bảng — 23/10/2026

Sửa bốn nhóm lỗi từ phản ánh Thu nhập và áp dụng cho các thành phần tương ứng toàn ứng dụng: mũi tên hai đầu bộ chọn kỳ, tab một hàng cuộn ngang, hàng nhập thiếu không nở do padding và toolbar cột đứng ngoài vùng cuộn dữ liệu. Đồng thời sửa đồng bộ hiển thị số hợp lệ khi blur (`000777` → `777`), giữ nguyên bản nháp lỗi. Xem [ma trận rà soát](features/layout-scroll-2026-10-23.md).

- `npm test`: **187/187** qua trên 22 file ở source hiện tại. `npm run typecheck`: qua.
- Production build Next.js 16.4.1/Node 22.12.0 trong runner cô lập qua, chạy bằng `next start`. Log bản kiểm chứng cuối: `artifacts/layout-scroll-complete-next.log`. Các lượt gián đoạn hoặc đang dò selector không được tính thành lượt pass đầy đủ.
- `TEST_FIREFOX=1 TEST_WEBKIT=1 npm run test:e2e -- layout-scroll.spec.ts expense-presentation.spec.ts income.spec.ts dialogs.spec.ts interface-feedback.spec.ts localization.spec.ts --workers=2 --max-failures=2 --output=artifacts/layout-scroll-complete-browser`: **104/104 browser tests qua trong một lượt sạch**, không có failed tests; `.last-run.json` xác nhận `passed` và danh sách lỗi rỗng. Chromium desktop/mobile, Firefox desktop và WebKit iPhone mô phỏng. Những lượt dò selector trước đó không được gộp vào con số này.
- Năm ca mới trong `layout-scroll.spec.ts` kiểm tra 320/375/390/430/768/1440px, xoay ngang, chữ lớn, Việt/Anh, sáng/tối, Forest/Water, tài khoản trống và có dữ liệu, số 0/số tiền lớn, đủ 12 tháng, chuyển trang bằng liên kết client và Help. Đo vị trí mũi tên, độ rộng chữ trong ô chọn, hàng bảng lệch tối đa 1px, toolbar lệch tối đa 1px khi cuộn và tab đang focus nhìn thấy mà trang không nhảy. Có tab workspace/dialog/preview và mở nhập bổ sung. Hồi quy cũ bao phủ lưu/xung đột/retry, ẩn tiền, chọn/khôi phục cột, nested dialogs, giữ bản nháp và năm theme × ba mode × hai ngôn ngữ.
- Đã xem ảnh Thu nhập 320px và popover 320px; ảnh kiểm chứng cuối nằm dưới `artifacts/layout-scroll-complete-browser/`, gồm `income-vi.png`, `income-en.png`, `public-preview.png` và ảnh dialog/popover theo project. Bộ chọn Năm/Tháng hiện đủ giá trị ở 320px; bảng cuộn trong khung và nút cột vẫn ở mép phải của khung.
- Rà soát/cập nhật catalog và bản dịch, FAQ landing, preview cố định, README, kiến trúc, UX, đặc tả Thu nhập/Chi tiêu/Tiết kiệm/Đầu tư/Quỹ/landing và ngôn ngữ. Kiểm tra liên kết tài liệu liên quan: **108 liên kết / 12 file**, không có liên kết hỏng. Khi mở rộng sang toàn bộ trang validation, có sáu liên kết ảnh của các mốc cũ không còn file artifact trên ổ đĩa; giữ nguyên lịch sử và không dùng chúng làm bằng chứng hiện tại. Giữ lịch sử validation các ngày trước.

Môi trường kiểm thử dùng production build, PostgreSQL/Auth double và tài khoản/dữ liệu tổng hợp local riêng. Không ghi/reset dữ liệu cloud. Bằng chứng local không xác nhận triển khai cloud, Supabase Auth/email thật hoặc thiết bị vật lý.

## Vị trí nút thu gọn sidebar — 26/10/2026

Chuyển nút thu gọn/mở rộng từ hàng logo sidebar sang đầu header sticky, trước nhãn “Tài chính cá nhân”. Logo và tên có trọn hàng; nút giữ vùng bấm 44 × 44px, aria-expanded/aria-controls, bàn phím và tùy chọn trình duyệt. AppShell dùng chung áp dụng cho mọi workspace; dưới 960px dùng menu mobile.

- Typecheck/typegen và Prettier các file source liên quan đạt. Production build Webpack trong runner cô lập đạt; log `artifacts/sidebar-toggle-final-next.log`.
- Kiểm tra menu có sẵn `interface-feedback.spec.ts --grep 'navigation, persistent appearance'`: **4/4 đạt** trên Chromium desktop/mobile, Firefox desktop và WebKit iPhone mô phỏng. Kiểm thu gọn/mở rộng và trạng thái sau reload. Output `artifacts/sidebar-toggle-browser/`; lượt production sau cập nhật copy cũng đạt cả bốn ca này.
- Kiểm tra trực tiếp trên dev snapshot cô lập: **48 tổ hợp bố cục đạt**, gồm ba engine × Việt/Anh × sáng/tối × 960/1024/1440px và ba engine × 320/375/768/959px mobile. Đo vùng chữ tên ứng dụng nằm trong sidebar, nút nằm ngoài sidebar và đủ 44 × 44px, trang không tràn ngang; kiểm Space để thu gọn, reload giữ trạng thái, click mở rộng và menu mobile. Ghi nhận ở `artifacts/sidebar-toggle-geometry.json`; đã xem ảnh mở/thu gọn Chromium, ảnh ba engine ở `artifacts/sidebar-toggle-images/`. Kiểm ngôn ngữ bằng cookie/storage rồi reload; kiểm màu bằng data-theme. Hai lượt dò radio ban đầu không hoàn tất chuyển locale và không được tính vào bằng chứng đạt.
- Hồi quy mở rộng production `interface-feedback.spec.ts landing.spec.ts --grep 'navigation, persistent appearance|landing|preview'`: **36 đạt, 4 lỗi / 40**, output `artifacts/sidebar-toggle-final-browser/`. Bốn lỗi cùng assertion tại `landing.spec.ts:271`, coi `.scroll-tabs.preview-tabs` có scrollWidth lớn hơn clientWidth là bị cắt. Snapshot trước bổ sung copy cũng có tab cuộn ngang chủ ý ở 320px: 424px nội dung trong khung 260px, overflow-x:auto và toàn trang vẫn vừa màn hình; `artifacts/sidebar-toggle-preview-baseline.json`. Không sửa assertion hoặc coi toàn bộ lượt này là pass. Các ca còn lại kiểm preview độc lập API, Auth/server guards, đăng nhập/callback, no-JavaScript và theme khách đều đạt.
- Đã cập nhật mô tả dùng chung trong catalog, FAQ cả hai landing, ghi chú preview, README, hướng UX, đặc tả landing và phản hồi giao diện. Preview giữ dữ liệu hằng số; không đổi trạng thái module hoặc thêm API tài chính. Bảo toàn các cập nhật song song khác trong workspace và lịch sử validation.

Giới hạn: production/dev snapshot local, PostgreSQL tạm và Auth contract double; viewport mobile là mô phỏng. Không triển khai cloud hoặc kiểm tra thiết bị vật lý. Không chạy lại toàn bộ bộ kiểm thử nghiệp vụ.

## Minh họa riêng cho Tiết kiệm và Đầu tư — 26/10/2026

- Thay hai tiêu đề dùng chung `grove` bằng `AssetScene`: mười bố cục riêng cho hai module × năm theme. Hỗ trợ sáng/tối bằng semantic tokens và CSS chọn cảnh trước paint; hình tĩnh, không nhận số tiền, kết quả hoặc tiến độ. Trạng thái trống Đầu tư đổi sang cảnh khởi đầu; hình tiêu đề Đầu tư cũng hiện trên điện thoại. Preview thành viên dùng cùng bộ SVG, preview khách giữ nhận diện marketing.
- `npm test`: **187/187** qua trên 22 file; `npm run typecheck`, Prettier cho các file code/test liên quan và `git diff --check` qua. Kiểm tra **68 liên kết local** trong README, UX và bốn đặc tả liên quan: không thiếu đích. Log: `artifacts/asset-scenes-unit.log`, `artifacts/asset-scenes-typecheck.log`.
- `TEST_FIREFOX=1 TEST_WEBKIT=1 TEST_BROWSER_LOG=artifacts/asset-scenes-complete-next.log npm run test:e2e -- asset-scenes.spec.ts landing.spec.ts --workers=2 --output=artifacts/asset-scenes-complete-browser`: **40/40 qua trong một lượt sạch** trên Chromium desktop/mobile, Firefox và WebKit iPhone mô phỏng. Production build qua; `.last-run.json` là `passed`, không có failed test. Bao phủ mười cảnh × sáng/tối, 320px và 740×375px, cỡ chữ gốc 125%, reduced motion, hình trạng thái trống, preview khách/thành viên không gọi API tài chính; hồi quy landing/auth/zoom/không JavaScript. Log: `artifacts/asset-scenes-complete-browser.log` và `artifacts/asset-scenes-complete-next.log`.
- Các lượt dò trước không được tính thành lượt pass đầy đủ: ca mới trên Chromium mobile từng chuyển trang trước khi đăng nhập hoàn tất, đã thêm điểm chờ giao diện/networkidle; assertion landing cũ từng coi vùng tab cuộn ngang là nội dung bị cắt, đã cho phép phần cuộn bên trong khi CSS là auto/scroll và vẫn kiểm tra biên ngoài khung. Không đổi hành vi cuộn của sản phẩm trong lượt này.
- Đã xem trực tiếp [bảng mười hình sáng](../artifacts/asset-scenes/gallery-light.png), [bảng tối](../artifacts/asset-scenes/gallery-dark.png) và ảnh tiêu đề WebKit ngang. Các cảnh phân biệt bằng vật thể/hình học, không chỉ đổi màu. Hình nằm trong viewBox; nhánh theme khác ẩn, hình trang trí không nhận focus và không hoạt ảnh.
- Rà soát/cập nhật catalog và bản dịch Anh, preview thành viên, README, UX, đặc tả Tiết kiệm/Đầu tư/theme/landing. Copy nghiệp vụ và trạng thái triển khai hiện có vẫn phù hợp; dữ liệu preview giữ cố định và không đọc API tài chính. Giữ toàn bộ lịch sử validation trước đó.

Môi trường: production build Next.js 16.4.1/Node 22.12.0 với PostgreSQL/Auth double và tài khoản thử nghiệm local cô lập. Không ghi/reset dữ liệu cloud, deploy hoặc xác minh Supabase Auth/email thật hay thiết bị vật lý.

## Nút thao tác và góc bo bảng Chi tiêu — 26/10/2026

- Bảng hũ căn giữa nhóm thao tác theo số nút thực tế; Dùng tiền dùng icon ví cùng kích thước 44px với nút sửa, khoảng cách 8px. Cả hai có tên truy cập và tooltip. Khung `expense-table-scroll` cắt nền theo góc bo cho bảng hũ, tổng kết, báo cáo và bảng dữ liệu biểu đồ; scroller con và popover chọn cột giữ hoạt động.
- `npm test`: **187/187** qua; `npm run typecheck` qua; `git diff --check` qua. Production build local dùng Next.js 16.4.1/Node 22.12.0, chạy `next start`; log `artifacts/expense-actions-next.log`. Bản build kiểm chứng chứa phần sửa CSS/handler/icon; catalog và copy landing bổ sung sau đó được kiểm bằng unit/TypeScript.
- Bộ có sẵn `expense-presentation.spec.ts` và ca `monthly balances` trong `expenses.spec.ts`: **12/12** qua trong một lượt sạch, Chromium desktop/mobile, Firefox desktop, WebKit iPhone mô phỏng. Gồm ghi sử dụng tích lũy, sáng/tối, cuộn bảng, chọn/khôi phục cột, popover phía trên dialog và Escape/focus. Output: `artifacts/expense-actions-browser/`, `.last-run.json` passed, danh sách lỗi rỗng.
- Kiểm tra trực tiếp trên dữ liệu review local: 18 hàng × sáng/tối × 1440/768px × Chromium/Firefox/WebKit; nhóm một/hai nút lệch tâm **0px**, nút tối thiểu 44×44px, icon có tên/tooltip, mở đúng form sử dụng tích lũy. Card ở 320/375px không gây tràn trang. Số đo: `artifacts/expense-actions-visual/measurements.json`.
- Đã xem ảnh bảng tối Chromium/WebKit và hàng tích lũy có hai nút. Nền tiêu đề nằm trong góc bo. WebKit hit-test ở điểm sát góc vẫn trả phần tử tiêu đề dù ảnh đã được cắt đúng; không dùng riêng hit-test để kết luận hình ảnh. Ảnh sáng/tối và hàng hai nút nằm trong `artifacts/expense-actions-visual/`.
- Rà catalog, landing/copy preview cố định, README, UX và đặc tả Chi tiêu/landing. Nhóm thao tác của các bảng khác đã dùng quy tắc căn giữa chung; không đổi chúng. Giữ toàn bộ lịch sử và thay đổi có sẵn của workspace.

Môi trường local cô lập, PostgreSQL và Auth double, dữ liệu tổng hợp và viewport mô phỏng. Không ghi/reset dữ liệu cloud hoặc xác nhận deploy, Supabase Auth thật hay thiết bị vật lý.

## Tỷ lệ minh họa và tiêu đề Chi tiêu/Quỹ an toàn — 26/10/2026

- Chi tiêu và Quỹ an toàn trước đó không render minh họa trong tiêu đề; các header còn lại dùng kích thước rời rạc 180–200px, nhỏ hơn trên điện thoại. Thêm cảnh hũ cho Chi tiêu và năm cảnh bảo vệ riêng của `SafetyScene` cho Quỹ. Minh họa Quỹ là trang trí tĩnh, không nhận số tiền hoặc phần trăm; các cảnh tiến độ thật trong thẻ giữ nguyên.
- Áp dụng `illustrated-heading` cho năm trang tài chính và bốn trang dự kiến. Khung hình 240–320px bên chữ trên desktop/tablet; <=700px thì chữ rộng toàn hàng, hình 216px nằm dưới. Tách hàng thao tác, giữ các điều kiện chỉ đọc/đã thiết lập. Rà soát Tổng quan (đã có khối hình lớn), Cài đặt/Hồ sơ (tiêu đề chức năng) và giữ bố cục phù hợp từng tác vụ.
- `TEST_FIREFOX=1 TEST_WEBKIT=1 TEST_BROWSER_LOG=artifacts/illustrated-headings-next.log npm run test:e2e -- illustrated-headings.spec.ts asset-scenes.spec.ts --workers=2 --max-failures=2 --output=artifacts/illustrated-headings-browser`: **8/8 browser tests qua trong một lượt sạch**, `.last-run.json` là `passed`, failedTests rỗng. Chromium desktop/mobile, Firefox desktop và WebKit iPhone mô phỏng. Production build Next.js 16.4.1/Node 22.12.0 qua trong runner cô lập.
- Ca header mới chạy cả chín trang × năm theme × sáng/tối, đo ở 320/375/768/1024/1440px với font-size gốc 125%; hình tối thiểu 210px trên điện thoại, >=238px trên desktop/tablet, không chồng chữ, không vượt khung/tràn trang. Kiểm tra SVG trang trí/không focus/không hoạt ảnh, nhánh theme ẩn đúng; mở/đóng Help trên cả chín trang, Phân loại ở Chi tiêu và Điều chỉnh mục tiêu ở Quỹ. Bộ cũ tiếp tục kiểm tra 320px/ngang, trạng thái trống và mười cảnh Tiết kiệm/Đầu tư riêng.
- Preview thành viên có minh họa ở cả năm tab, vẫn không gọi API tài chính; preview khách giữ marketing và dữ liệu cố định. Đã xem ảnh [Quỹ desktop](../artifacts/illustrated-headings/desktop-funds-1440.png), [Chi tiêu mobile](../artifacts/illustrated-headings/mobile-budgets-375.png) và [Tiết kiệm desktop](../artifacts/illustrated-headings/desktop-savings-1440.png). Ảnh tiêu đề các trang và năm cảnh bảo vệ sáng/tối trong `artifacts/illustrated-headings/`.
- `npm test`: **187/187** qua trên 22 file; typecheck, Prettier và `git diff --check` qua. Kiểm tra **112 liên kết local** trong mười tài liệu liên quan: không thiếu đích. Log: `artifacts/illustrated-headings-unit.log`, `artifacts/illustrated-headings-typecheck.log`, `artifacts/illustrated-headings-browser.log`, `artifacts/illustrated-headings-next.log`.
- Rà soát/cập nhật catalog và bản dịch Anh, preview, README, UX, đặc tả năm module/theme/landing và quy chuẩn phản hồi UI. Copy nghiệp vụ hiện có vẫn phù hợp, không đổi trạng thái triển khai, số liệu preview, API, dữ liệu tài chính hoặc quyền truy cập. Giữ lịch sử validation trước.

Môi trường: PostgreSQL/Auth contract double, tài khoản và dữ liệu tổng hợp local cô lập, trình duyệt mô phỏng. Không ghi/reset dữ liệu cloud, deploy, xác minh Supabase Auth/email thật hoặc thiết bị vật lý.

## Hoàn tất nút chevron ở mép sidebar — 26/10/2026

Theo lựa chọn sau khi xem phương án header, đặt chevron trái/phải trên đường phân cách bên phải sidebar, ngang tâm logo. Hình tròn 28px dùng nền surface và viền nhẹ, vùng bấm 44 × 44px; hover/focus tăng độ rõ, focus có vòng riêng và reduced motion tắt chuyển màu. Nút nằm ngoài phần tử sidebar cuộn, fixed theo chiều rộng 232/80px. `tabIndex=0` giữ điểm Tab rõ ràng cả trên WebKit; nhãn Việt/Anh, aria-expanded/aria-controls và lựa chọn trình duyệt được giữ. Menu mobile dưới 960px tiếp tục dùng menu riêng.

- Bản production Next.js 16.4.1/Node 22.12.0 build/typecheck đạt trong runner PostgreSQL/Auth double cô lập. Log `artifacts/sidebar-edge-verified-next.log`. Prettier các file code liên quan và `git diff --check` đạt. Hash bốn file sidebar hiện tại khớp snapshot đã build, ghi ở `artifacts/sidebar-edge-source.json`.
- `TEST_BASE_URL=<local review origin> TEST_FIREFOX=1 TEST_WEBKIT=1 npx playwright test interface-feedback.spec.ts landing.spec.ts --grep 'navigation, persistent appearance|public landing and preview|landing supports small' --output=artifacts/sidebar-edge-verified-browser`: **12/12 đạt trong một lượt sạch**, Chromium desktop/mobile, Firefox desktop, WebKit iPhone mô phỏng. `.last-run.json` passed, failedTests rỗng; log `artifacts/sidebar-edge-verified-browser.log`. Kiểm thu gọn/mở rộng, reload, theme, menu, preview độc lập API và landing responsive/zoom/reduced motion. Assertion tab preview đã được cập nhật trong đợt minh họa riêng, xem lịch sử cùng ngày; không sửa test đó trong phần việc nút này.
- Kiểm trực tiếp trên cùng production server: **105 tổ hợp bố cục đạt**. Có 96 tổ hợp desktop = ba engine × Việt/Anh × sáng/tối × 960/1440px × cao 720/900px × mở/thu gọn; thêm chín tổ hợp menu mobile = ba engine × 320/768/959px. Tâm nút lệch tối đa 1px so với mép sidebar và tâm logo; tên đầy đủ cách vùng bấm ít nhất 8px, target >=44px, hit-test cả hai phía tại tâm ±20px, không tràn ngang. Kiểm Tab/focus ring, Space, vị trí khi cuộn sidebar/trang và reload giữ lựa chọn. Kết quả: `artifacts/sidebar-edge-geometry.json`, script `artifacts/sidebar-edge-inspect.mjs`, log `artifacts/sidebar-edge-geometry.log`. Locale dùng cookie/storage rồi reload; mode đặt data-theme cho phép đo hình học cả hai chế độ.
- Đã xem ảnh Chromium mở/thu gọn và WebKit mở; ảnh cuối ở `artifacts/sidebar-edge-images/`. Các lượt dò phát hiện lớp header chặn nửa ngoài của nút, sai lệch do padding Zen và điểm Tab trên WebKit đã được sửa trước lượt sạch cuối. Lượt bị gián đoạn và lượt dò lỗi không được tính vào bằng chứng pass.
- Đã rà/cập nhật catalog, FAQ hai landing và ghi chú preview dùng chung, README, hướng UX, đặc tả landing và phản hồi giao diện. Không thay trạng thái module hoặc số liệu preview cố định; preview không đọc API tài chính. Bảo toàn các thay đổi song song và lịch sử validation trước.

Giới hạn: production local, PostgreSQL/Auth contract double và dữ liệu tổng hợp cô lập; viewport/trình duyệt mobile là mô phỏng. Không deploy, ghi dữ liệu cloud hoặc kiểm chứng thiết bị vật lý. Không chạy lại toàn bộ bộ kiểm thử nghiệp vụ.

### Xác minh lại trên workspace hiện tại — 26/10/2026

Sau khi workspace có thêm tiêu đề minh họa và chevron sidebar, đã build lại toàn bộ source hiện tại trong runner cô lập rồi chạy `expense-presentation.spec.ts` cùng ca `monthly balances` của `expenses.spec.ts`: **12/12 qua trong một lượt sạch** trên Chromium desktop/mobile, Firefox desktop và WebKit iPhone mô phỏng. Gồm dùng tiền tích lũy, sáng/tối, responsive, chọn cột và popover/dialog/Escape/focus. Production build và TypeScript qua; log `artifacts/expense-actions-current-next.log`, output `artifacts/expense-actions-current-browser/`, `.last-run.json` passed và không có failedTests.

Đã xem ảnh desktop tối của lượt mới, có cả hàng một/hai nút và góc bo tiêu đề bảng. Sáu file source liên quan Chi tiêu/catalog/preview/landing khớp byte với snapshot production mới (`artifacts/expense-actions-current-source.json`). Prettier và `git diff --check` qua; **81 liên kết tài liệu Markdown** trong năm file liên quan không thiếu đích (`artifacts/expense-actions-current-docs.json`). Giữ các bằng chứng trước để phân biệt lượt kiểm chứng. Không phát hiện lỗi cần sửa thêm trong phạm vi ba phản ánh.

Môi trường vẫn là production local với PostgreSQL/Auth double và dữ liệu tổng hợp cô lập; không deploy hoặc ghi dữ liệu cloud, không xác minh thiết bị vật lý.

## SEO landing công khai — 27/10/2026

- `npm test`: **223/223** qua, 24 file. Bao gồm cấu hình index mặc định/production/preview/development, kiểm tra origin HTTPS hợp lệ, canonical/JSON-LD, robots/sitemap và proxy không gọi Auth cho tài nguyên công khai. Log: `artifacts/seo-unit.log`.
- Ba production build **Next.js 16.4.1 webpack**, gồm bước TypeScript, qua trong thư mục cô lập: tắt index, bật index và Vercel preview. Không sao chép `.env` hoặc kết nối DB/Auth trong runner SEO. Log: `artifacts/seo-disabled-next.log`, `artifacts/seo-enabled-next.log`, `artifacts/seo-preview-next.log`.
- **24 ca SEO qua trên ba cấu hình**: mặc định noindex 16/16 (Chromium desktop/mobile, Firefox desktop, WebKit iPhone mô phỏng); production bật index 4/4 và preview bật cờ nhưng vẫn noindex 4/4 (Chromium desktop). Các cấu hình được hoàn tất bằng các lần chạy riêng sau gián đoạn. Output có `.last-run.json` passed, không failedTests: `artifacts/seo-disabled-browser/`, `artifacts/seo-enabled-confirmed-browser/`, `artifacts/seo-preview-browser/`. Log kiểm thử: `artifacts/seo-matrix.log`, `artifacts/seo-enabled-confirmed.log`, `artifacts/seo-preview-matrix.log`.
- Kiểm HTML gốc với user agent thường/Googlebot/Twitterbot; không JavaScript; một H1; canonical duy nhất bỏ query; metadata và JSON-LD đúng origin/ngôn ngữ; robots/sitemap public; ảnh Open Graph/Twitter trả PNG 1200 × 630. Đã đọc lại alt của cả hai ảnh (`artifacts/seo-enabled-metadata.json`). Next chuẩn hóa URL gốc có thể bỏ dấu `/` cuối; phép so sánh dùng URL chuẩn hóa. Ảnh Twitter dùng URL có mã băm do Next tạo từ Open Graph, không hard-code endpoint.
- Kiểm 320/390/768/1440px, không tràn trang hoặc câu dẫn/tiêu đề tính năng; chuyển tab preview không gọi `/api/v1/`. Đã xem ảnh desktop và 320px; ảnh trong các output SEO. Đối chiếu 9 file source SEO/landing/proxy của cả ba snapshot với workspace đều khớp byte (`artifacts/seo-source-snapshots.json`).
- Hồi quy landing/Auth: lượt đầu **32 qua, 4 lỗi** trong 36 ca, đều ở tình huống nhập sai OTP. Auth contract double thiếu header phiên bản nên SDK không đọc `error.code`. Đã bổ sung header và CORS expose vào bộ giả lập local; chạy lại nhóm sai OTP/Auth gián đoạn **8/8 qua** trên bốn cấu hình trình duyệt. Như vậy 36 ca được xác nhận qua lượt đầu và chạy lại, **không phải một lượt full-suite sạch**. Log/output giữ riêng: `artifacts/seo-landing.log`, `artifacts/seo-landing-browser/`, `artifacts/seo-landing-auth.log`, `artifacts/seo-landing-auth-browser/`. Không thay đổi logic Auth production trong phần sửa này.
- Production build ban đầu còn phát hiện khóa dịch “Ví liên quan” bị khai báo trùng trong thay đổi Tiết kiệm có sẵn. Đã bỏ bản khai báo trùng và giữ bản dịch đang có hiệu lực. Prettier các file code/script liên quan và `git diff --check` qua. Rà soát catalog, copy marketing, preview, README, kiến trúc, deployment và đặc tả landing cùng thay đổi; không đổi trạng thái module/số liệu minh họa hoặc truy cập API tài chính.

Giới hạn: toàn bộ bằng chứng là production local, viewport/trình duyệt mobile mô phỏng. Bộ SEO dùng Auth chưa cấu hình; hồi quy có PostgreSQL/Auth contract double cô lập. Không deploy, ghi dữ liệu cloud, dùng tài khoản Auth thật, kiểm thiết bị vật lý hoặc xác nhận Google đã index/thứ hạng. Hiện chưa có tên miền chính thức; giữ `SEO_INDEXABLE=false`, chỉ bật sau khi đặt `APP_ORIGIN` HTTPS công khai và build/deploy lại theo hướng dẫn deployment. Domain example.com trong bằng chứng chỉ là fixture.

## Đăng nhập bằng mã email — 27/10/2026

- Luồng mới: email → mã 6 chữ số → xác nhận phiên → đích đến hợp lệ. Tách Gửi lại mã/Đổi email, chờ gửi lại 60 giây theo địa chỉ trong biểu mẫu; lỗi mã không đúng/hết hạn/đã dùng, mạng và giới hạn gửi giữ email để thử lại. Ô mã có kiểm định 6 chữ số, giữ số 0 đầu, hỗ trợ dán/autocomplete và focus; giữ khóa trước hydration và chống submit trùng. Callback cũ và chính sách tạo tài khoản giữ nguyên.
- `npm run check` trên Node **22.12.0**: **223/223 unit test**, 24 file; `next typegen && tsc --noEmit` và production build **Next.js 16.4.1** qua. Log cuối: `artifacts/auth-otp-check-final.log`. Đây là kết quả toàn workspace hiện tại, gồm các thay đổi khác đang có sẵn.
- Bộ hồi quy gồm **76 ca duy nhất** (19 ca × Chromium desktop/mobile, Firefox desktop, WebKit iPhone mô phỏng): **75/76 qua ở lượt chính**, một ca Tab trên WebKit không đến nút vì khác hành vi điều hướng bàn phím macOS. Đổi thao tác trong test thành Option-Tab cho WebKit theo [Apple](https://support.apple.com/en-gb/guide/safari/cpsh003/mac); không sửa tabindex/logic production để ép hành vi trình duyệt. Chạy lại nhóm bố cục/bàn phím trên cả bốn cấu hình: **4/4 qua**. Như vậy 76 ca được xác nhận qua lượt chính và chạy lại, **không phải một lượt 76/76 sạch**. Log/output: `artifacts/auth-otp-verified.log`, `artifacts/browser-auth-otp-verified/` (giữ lỗi ban đầu); `artifacts/auth-otp-keyboard.log`, `artifacts/browser-auth-otp-keyboard/` (`.last-run.json` passed, failedTests rỗng).
- Trong 76 ca có **32 ca OTP**: mã thiếu/sai/hết hạn/đã dùng, số 0 đầu, gửi lại/đổi email, hạn 1.800 giây và rate limit của double, lỗi mạng/429, phục hồi, phản hồi thiếu phiên, chống gửi/xác nhận trùng, Việt/Anh, focus/bàn phím và không tràn 320/375/768/1440px với sáng/tối/reduced motion. Hồi quy còn lại bao gồm mọi page guard, đích đến/URL ngoài, callback PKCE cũ, refresh/reload, logout/hết phiên/Auth gián đoạn, hydration chậm và landing/preview không đọc API tài chính.
- Hai lượt thăm dò trước bị dừng sau timeout dọn browser context ở ca đồng hồ giả kết hợp đăng nhập/điều hướng. Trace cho thấy các assertion chức năng đã qua. Ca cooldown cuối dùng Date cố định để kiểm UI, xác nhận challenge gửi lại qua Auth contract double; ca đăng nhập/SSR dùng đồng hồ bình thường. Bài cooldown riêng cuối **4/4 qua** (`artifacts/auth-otp-cooldown.log`, `artifacts/browser-auth-otp-cooldown/`), sau đó qua trong lượt hồi quy chính. Không tăng timeout hoặc bật retry để che lỗi.
- Đã xem ảnh desktop và mobile chế độ tối; ảnh của cả bốn cấu hình nằm trong output chạy lại bàn phím. Kiểm dán xác nhận paste event không bị chặn và mô phỏng giá trị bằng Playwright; autocomplete kiểm thuộc tính `one-time-code`. Không coi đây là bằng chứng clipboard hệ điều hành hoặc tự điền mã từ email thật trên điện thoại vật lý.
- **10/10 file source** Auth/landing/catalog/Help khớp byte với snapshot production của lượt chính (`artifacts/auth-otp-source-verification.json`). Prettier code/script/template liên quan và `git diff --check` qua; **68 liên kết Markdown nội bộ** trong README và sáu tài liệu liên quan có đích hợp lệ (`artifacts/auth-otp-doc-links.json`). Đã cập nhật catalog, hai FAQ landing, README, Help và kiến trúc/deployment/cloud/localization/đặc tả Auth. Preview đã rà soát, giữ dữ liệu minh họa cố định và không đọc dữ liệu tài khoản.

Giới hạn: PostgreSQL và Auth contract double local cô lập, production build local; thiết bị mobile là mô phỏng. Mẫu `supabase/templates/email-otp.html` dùng Token cho Magic Link/OTP và Confirm sign up; cần áp dụng cấu hình **Email OTP expiration = 1800 giây**, 6 chữ số và khoảng cách gửi tối thiểu 60 giây trên đúng Supabase project theo [hướng dẫn OTP](features/email-otp.md). **Chưa đổi cấu hình cloud, gửi email thật, deploy hoặc kiểm chứng thiết bị vật lý**; thời hạn 30 phút trên cloud chưa được xác nhận.

## Bảng danh mục và giao dịch Tiết kiệm — 27/10/2026

Typecheck đạt; unit 223/223. Production build local (webpack) với PostgreSQL tạm/Auth contract double đạt 28/28 ca Tiết kiệm trên Chromium desktop/mobile, Firefox và WebKit. Kiểm bố cục ba bảng với bộ lọc, dòng trống, tên/ghi chú dài, số tiền lớn, che tiền, lưu cấu hình cột, thao tác và Anh/Việt; thêm 320px, tablet và landscape. Đã sửa tràn chú giải phân bố với số tiền dài ở 320px. Đợt đầu 27/28, đợt cuối sạch 28/28 sau dựng lại. Xem [biên bản và giới hạn bằng chứng](features/savings-ledgers-2026-10-27.md). Không xác nhận deploy, Auth thật hoặc thiết bị vật lý.

## Mã email 8 số, ô vuông và tự xác nhận — 27/10/2026

Yêu cầu mới thay thế độ dài 6 số và hành vi xác nhận thủ công của phần Auth phía trên: người dùng cung cấp ảnh email thực tế có **8 số**, yêu cầu 8 ô vuông và tự xác nhận khi nhập ô cuối hoặc dán đủ mã. Không dùng lại mã thật trong ảnh để kiểm thử hoặc đưa vào fixture.

- UI dùng 8 input riêng, focus ô đầu sau gửi/gửi lại, chuyển ô khi nhập; dán/tự điền đủ mã tự xác nhận. Giữ số 0 đầu, vị trí các số khi Backspace/Delete; hỗ trợ mũi tên/Home/End, sửa số đã có và Tab. Paste từ bất kỳ ô nào nhận đủ mã sẽ thay toàn bộ 8 số; mã thiếu/chứa chữ/quá dài không tự gửi. Nút xác nhận thủ công vẫn dùng để thử lại. Khóa đồng bộ ngăn gửi trùng; lỗi không tự lặp xác nhận.
- Đã sửa lỗi thực tế trên WebKit: click ô có số có thể làm caret mất selection, khiến số mới chèn cạnh số cũ và đẩy sang ô sau. Click chọn lại nội dung và sự kiện gõ một số được xử lý như thay số tại ô đó; các ca sửa/xóa được chạy lại trên cả bốn cấu hình.
- `npm run check` với Node **22.12.0** qua: **223/223 unit test**, 24 file; typegen/TypeScript và production build **Next.js 16.4.1** qua. Log: `artifacts/pin-eight-final-check.log`. Số unit test là toàn workspace hiện tại, bao gồm các thay đổi có sẵn khác.
- Lượt hồi quy production local cuối gồm **88 ca**, với **84 ca qua**, 4 lỗi ở bài dữ liệu mẫu do matcher còn tìm tháng `2025-12` trong khi bảng Tiết kiệm hiện hiển thị `Tháng 12/2025`. Đã sửa matcher thành rowheader đúng tháng/năm, chạy lại bài dữ liệu mẫu trên cả bốn cấu hình: **4/4 qua**. Như vậy **88 ca duy nhất được xác nhận qua lượt chính và chạy lại, không phải một lượt 88/88 sạch**. Log/output giữ riêng: `artifacts/pin-eight-final-browser.log`, `artifacts/browser-pin-eight-final/`; `artifacts/pin-eight-review.log`, `artifacts/browser-pin-eight-review/` (`.last-run.json` passed, failedTests rỗng).
- 84 ca Auth/UI bao gồm **40 ca OTP** (10 × Chromium desktop/mobile, Firefox desktop, WebKit iPhone mô phỏng) và 44 ca hồi quy: từng số/focus/auto-submit, paste có dấu phân cách, autofill, số 0 đầu, xóa/sửa/điều hướng, lỗi/mã đã dùng/hết hạn, cooldown/đổi email/gửi lại, chống trùng, thiếu phiên, Việt/Anh; thêm page guards/đích đến/callback cũ/phiên/logout, loading/hydration và landing/preview độc lập API. Đã cập nhật tất cả helper đăng nhập sang fixture **12345678**, đưa các hook lấy owner lên trước khi điền mã để phù hợp auto-submit; bài review read-back xác nhận đúng owner sau đăng nhập tự động.
- Lượt thăm dò trước ghi nhận 82/84 qua, hai lỗi là sửa ô trên WebKit nói trên và test reload ngay sau URL commit khi tài liệu đích chưa tải xong. Test reload đã chờ biểu mẫu hồ sơ và load trước khi reload, không thêm retry hoặc tăng timeout. Giữ log/trace cũ tại `artifacts/pin-eight-browser.log`, `artifacts/browser-pin-eight/`.
- Kiểm ô vuông cùng hàng, mỗi ô rộng ít nhất 24 CSS px, không tràn tại **320/375/768/1440px**, sáng/tối và reduced motion. Ảnh sáng/tối 320/768/1440px trong output cuối; đã xem ảnh 320px sáng và 1440px tối. Paste kiểm sự kiện DOM có clipboardData; autofill mô phỏng qua input event, chưa phải clipboard/đề xuất mã email trên thiết bị vật lý.
- Prettier Auth/CSS/fixture và toàn bộ browser spec, `git diff --check` qua. **83 liên kết tài liệu nội bộ** có đích hợp lệ (`artifacts/pin-eight-doc-links.json`). **9/9 file source** Auth/catalog/landing khớp snapshot production của lượt chạy lại (`artifacts/pin-eight-source-verification.json`); so với lượt chính chỉ khác sửa ngữ pháp “an 8-digit” trong bản dịch catalog. Logic Auth, input và CSS khớp cả hai snapshot.

Đã rà soát/cập nhật catalog, hai landing, README, kiến trúc, UI/UX, cloud/deployment, dữ liệu preview và đặc tả OTP. Mẫu email Token hiện có không ép độ dài; giữ nội dung và cấu hình 8 số đang gửi, không yêu cầu đổi về 6. Preview tài chính vẫn dùng dữ liệu minh họa cố định và không đọc tài khoản/API.

Giới hạn: toàn bộ test của agent dùng Auth double/PostgreSQL local cô lập và trình duyệt/viewport mô phỏng. Ảnh email 8 số là bằng chứng do người dùng cung cấp; agent chưa xác minh đăng nhập bằng Auth/email thật, thiết bị vật lý, thời hạn cloud hoặc deployment. Không thay cấu hình Supabase, schema, tài khoản hoặc dữ liệu tài chính cloud trong thay đổi này.

## Trang chủ giữ đúng trạng thái đăng nhập từ HTML đầu tiên — 27/10/2026

- Root layout xác minh `pageSession()` và khởi tạo `UserProvider` bằng user đã xác minh; chia sẻ kết quả request-scoped với public layout và page guards. Không truyền access/refresh token, không gọi lại getUser khi hydrate user đã xác minh. Proxy refresh cookie trên `/` và đặt `private, no-store`; trang chủ vẫn công khai khi chưa đăng nhập hoặc Auth lỗi. Liên kết noscript đến hồ sơ hoặc đăng nhập theo kết quả server.
- `npm test`: **221/221 qua**, 24 file (`artifacts/home-session-unit.log`). Hai trường hợp `/` chuyển từ nhóm tài nguyên crawler sang nhóm refresh cookie, nên tổng giảm hai so với 223 lịch sử, không xóa phạm vi kiểm homepage. Sau khi bổ sung assertion cache, nhóm proxy **4/4 qua** (`artifacts/home-session-proxy-unit.log`). Typecheck đạt (`artifacts/home-session-typecheck.log`); production build Next.js 16.4.1 webpack/Node 22.12.0 đạt trong runner cô lập (`artifacts/home-session-verified-next.log`).
- Landing + OTP: **80/80 qua trong một lượt sạch** trên Chromium desktop/mobile, Firefox và WebKit iPhone mô phỏng (`artifacts/home-session-verified.log`, `artifacts/home-session-verified-browser/.last-run.json`). Ca mới kiểm HTML thành viên khi tắt JavaScript, `no-store`, liên kết hồ sơ, trì hoãn bundle JS, giữ Water/Dark, không marketing/spinner tài khoản trong lúc chờ, chỉ có audience `member` suốt hydration và menu hoạt động sau đó. Hồi quy gồm guest/no-JS, login/logout, đích đến/PKCE, Auth gián đoạn/thu hồi phiên, viewport 320–1440px, sáng/tối/reduced motion và preview độc lập API tài chính.
- Loading/hồ sơ: **8/8 qua** trên cùng bốn cấu hình trình duyệt, dùng chính server production của lượt trên, output riêng (`artifacts/home-session-loading.log`, `artifacts/home-session-loading-browser/.last-run.json`). Các workspace vẫn báo tiến độ khi API chậm; hồ sơ hiển thị user từ server mà không gọi getUser phía browser khi mở trang. Cập nhật bài kiểm profile cũ vốn chờ spinner của lookup đã được loại bỏ.
- Lượt thăm dò đầu **38/40**, hai lỗi thuộc bài kiểm mới: Firefox bị kẹt khi khôi phục localStorage bằng `storageState` vào context không JS; WebKit chờ font trong screenshot khi bundle JS đang bị giữ. Đã đối chiếu trace/error-context, chuyển context no-JS sang chỉ copy cookie và chụp ảnh sau khi giải phóng bundle; assertions trước hydration vẫn giữ nguyên. Không tăng timeout/retry. Lượt cuối 80/80 ở trên dùng bài kiểm đã sửa, không cộng dồn thành một lượt pass giả.
- Đã xem ảnh desktop và WebKit Water/Dark sau hydration, cùng ảnh Chromium mobile trước hydration của lượt thăm dò. Ảnh HTML không JS và ảnh sau hydration của cả bốn cấu hình nằm trong output lượt cuối. **10/10 file source** khớp snapshot production (`artifacts/home-session-source-verification.json`).
- Rà catalog, copy hai landing và preview: mô tả/trạng thái vẫn phù hợp, giữ dữ liệu minh họa cố định. Cập nhật README, kiến trúc, UX và đặc tả landing để bỏ mô tả cũ “luôn marketing trước”. Bảo toàn lịch sử và các thay đổi có sẵn của workspace.

Giới hạn: toàn bộ bằng chứng dùng PostgreSQL/Auth contract double local cô lập, production build local và viewport/trình duyệt mobile mô phỏng. Không deploy, ghi dữ liệu cloud, xác minh Supabase Auth/email thật hoặc thiết bị vật lý. Xác minh phiên server có thể ảnh hưởng thời gian chờ HTML của phiên đăng nhập khi Auth chậm; Auth lỗi vẫn trả nội dung công khai, không cấp quyền workspace.

## Đổi ngôn ngữ toàn bộ trang chủ — 28/10/2026

Bổ sung select Tiếng Việt/English cạnh đăng nhập/tài khoản, dùng chung `fm-locale` với Cài đặt và login. Hai landing khách/thành viên, navigation/footer, CTA/FAQ, nội dung theo theme, accessibility và preview đều đổi ngay; số minh họa dùng chuỗi nguyên chuẩn với vi-VN/en-GB, vẫn VND. Layout công khai có một provider chung, giữ bản nháp email, tab preview và trạng thái che tiền. Header hẹp xuống dòng; select giữ chiều cao 44px trên WebKit và toast xác nhận nằm phía dưới để không che bộ chọn. HTML lang, title, metadata và JSON-LD theo locale; canonical/indexing gate và các page guard giữ đúng phạm vi đã duyệt.

- `npm test`: **222/222 qua**, 24 file, gồm kiểm tra từ điển/tham số, Help, số tiền chính xác và metadata English cùng canonical. `npm run typecheck` đạt (`artifacts/landing-language-typecheck.log`). Production build Node 22.12.0/Next.js 16.4.1 webpack đạt trong runner cô lập (`artifacts/landing-language-verified-next.log`).
- Bộ landing-language + landing + auth-otp + localization: **128/128 qua trong một lượt sạch**, Chromium desktop/mobile, Firefox và WebKit iPhone mô phỏng (`artifacts/landing-language-verified.log`, `artifacts/landing-language-verified-browser/.last-run.json`). Bao phủ hai audience, năm theme/từng tab preview, không còn copy tiếng Việt ngoài tên riêng/nhãn ngôn ngữ trong bản English, giữ tab/che tiền, tải lại, đồng bộ nhiều tab/Cài đặt, đăng nhập, bản nháp email, storage bị chặn, cả cookie và localStorage bị chặn, HTML không JS, keyboard/focus và viewport 320/390/1440px. Hồi quy tiếp tục kiểm quyền server, Auth/OTP, Help, giữ bản nháp tiền/bộ lọc, lỗi mạng và kết quả lưu chưa chắc chắn.
- SEO: **30/30 qua**; disabled **20/20** trên bốn cấu hình trình duyệt, enabled **5/5** và preview **5/5** trên desktop (`artifacts/seo-disabled-browser`, `artifacts/seo-enabled-browser`, `artifacts/seo-preview-browser`). Crawler/user-agent và context không JS nhận metadata Việt/Anh theo cookie; canonical/robots/JSON-LD đúng cấu hình, không thêm hreflang. Các production build SEO đều đạt; ảnh chia sẻ hiện có vẫn tiếng Việt như phạm vi đã chốt.
- Đã đối chiếu **213/213 file nguồn** với snapshot production của lượt 128 ca, tất cả khớp (`artifacts/landing-language-source-verification.json`). Đã xem ảnh English Chromium desktop/320px và WebKit 320px, cùng trang thành viên theo theme. Ảnh lượt cuối cuộn tức thời về đầu trước khi chụp để CSS smooth-scroll không làm sai vị trí minh chứng.
- Giữ lịch sử thăm dò: lượt đầu **118/124**, gồm nhãn tài khoản trong test chưa khớp, assertion focus chưa thiết lập bàn phím trên Firefox và select native WebKit bỏ qua min-height. Đã sửa test và chiều cao select. Lượt tiếp theo **127/128**: trace cho thấy test rời Cài đặt ngay sau OTP khi fetch kiểm tra dữ liệu chưa kết thúc, WebKit phát pageerror lúc document bị hủy. Helper nay chờ response thành công và trạng thái kiểm tra hoàn tất trước navigation; giữ nguyên kiểm tra lỗi JavaScript, không thêm retry hoặc lọc lỗi này. Lượt focused trung gian **20/20** (`artifacts/landing-language-focused-browser`) không được cộng dồn thành kết quả lượt sạch; kết quả cuối là 128/128 ở trên.
- Đã rà và cập nhật catalog, copy hai landing, dữ liệu preview, README, kiến trúc, UX, Help và đặc tả landing/localization. Giữ các đoạn lịch sử, chỉ rõ cập nhật thay thế giới hạn trang giới thiệu chỉ có tiếng Việt.

Giới hạn: bằng chứng dùng production build, PostgreSQL/Auth contract double và dữ liệu tổng hợp local; điện thoại là viewport/trình duyệt mô phỏng. Không deploy, ghi dữ liệu cloud, xác minh Supabase Auth/email thật hoặc thiết bị vật lý. Preview không đọc API tài chính hoặc dữ liệu tài khoản. Không đổi schema, backup hoặc tiền tệ.

## Phản hồi Chi tiêu và rà lỗi dùng chung — 28/10/2026

- Unit: **222/222**. PostgreSQL local: **68/68**, có test mới xác nhận một sửa phương thức trong sổ 20 hũ chỉ có **4 câu lệnh ghi SQL** và đọc lại đủ lịch sử; giữ RLS, retry/version conflict, rollback, schema compatibility và backup/restore.
- Typecheck qua. Hai build production webpack trong browser runner qua, dùng bản sao source riêng; không tác động server dev, Auth hoặc database cloud.
- Bộ browser source cuối gồm `expense-feedback`, `expense-presentation`, `dialogs`, `ui-feedback`, `interface-feedback`: **62/64 qua trong lượt chạy chính** trên Chromium desktop/mobile, Firefox desktop và WebKit iPhone giả lập. Hai ca desktop/mobile còn lại là selector `getByLabel` exact trong harness; ảnh/trace xác nhận combobox đang có và operable. Sau đổi sang role/name, toàn bộ tập mới **12/12 qua**, gồm cả hai ca đó. Tổng **64 ca riêng biệt đã được xác nhận qua lượt chạy chính và chạy lại**, không ghi nhận đây là một lượt sạch 64/64. Lượt đầu trước sửa harness đo cả tab hidden có 60/64; giữ artifact để truy nguyên.
- Evidence source cuối: `artifacts/expense-feedback-final/`, `artifacts/expense-feedback-focused/`; production logs `artifacts/expense-feedback-final-next.log`, `artifacts/expense-feedback-review-next.log`. Screenshot trước/sau phân loại ở `artifacts/feedback-labels-before.png`, `artifacts/feedback-labels-after-*.png`; đã xem ảnh hai tab, sáng/tối và preview ở các engine.
- Inspector app đã đăng nhập qua Auth double ở **1440/768/390px**, **0 findings sau allowance** cho thiết kế shell/theme có sẵn và tiêu đề nền bị modal cố ý che. Allowance và giới hạn ghi rõ trong [ma trận rà soát](features/expense-feedback-2026-10-28.md); không coi đây là thiết kế mới hoặc bỏ qua lỗi tương tác.
- Đã rà/cập nhật README, catalog, landing/preview, đặc tả Chi tiêu, kiến trúc và UX/UI; liên kết tài liệu mới hợp lệ. `git diff --check` và Prettier qua.

Mọi phép thử dùng PostgreSQL local riêng, Auth contract double và trình duyệt/thiết bị mô phỏng. Không chứng minh cloud deployment, Supabase Auth thật, thiết bị vật lý hoặc thời gian lưu thực tế trên cloud. GET vẫn đọc toàn sổ; tối ưu xác nhận ở số lần ghi SQL, không tuyên bố mức tăng tốc theo giây/phần trăm trên mạng thật.

Kiểm tra liên kết phân biệt tài liệu và ảnh tạo bởi test: liên kết tài liệu hiện tại/mới đều hợp lệ. Tám liên kết ảnh lịch sử dưới `artifacts/browser/` hiện không có file trong checkout local sau các lượt runner dùng thư mục mặc định; giữ nguyên mốc lịch sử, không thay bằng ảnh mới mang nhãn cũ. Các bằng chứng đợt này dùng thư mục riêng nêu trên để tránh ghi đè tiếp.

## Menu, chú thích bắt buộc và toast — 28/10/2026

- Lượt xác nhận cuối: **16/16** trên Chromium desktop/mobile, Firefox desktop và WebKit iPhone mô phỏng, gồm `feedback-polish.spec.ts` và ca `income network retry` trong `income.spec.ts`. Chạy bằng PostgreSQL local tách biệt, Auth contract double và Next production build `--webpack`; log build: `artifacts/feedback-polish-confirmed-next.log`, ảnh: `artifacts/feedback-polish-confirmed/`.
- Kiểm menu ở 1440×480 (mở/thu gọn), 375×400, sáng/tối; Tab tới mục cuối và kiểm toàn bộ link nằm trong viewport. WebKit cần `tabIndex=0`; Firefox chỉ tự hiện dòng đầu của link có nhãn trạng thái, đã bổ sung cuộn tối thiểu sau native focus. Firefox headless macOS trả `scrollbar-width: none` cả với fixture chỉ có `thin`, nên kiểm thêm gutter và cuộn thật; không suy thành bằng chứng scrollbar trên máy/thiết bị khác.
- Kiểm chú thích mới trên đăng nhập, hồ sơ và năm editor tài chính; bản dịch Required trên hồ sơ. Toast lỗi 400, mất kết nối dùng warning, giữ bản nháp/thử lại, success, nút đóng 44px, nội dung dài không tràn, không đè header/body dialog, reduced motion và timeout dừng khi focus dù chuột đã rời. Đã xem ảnh sáng/tối desktop/mobile.
- Lượt hồi quy 44 ca trước đó đạt 40/44: ba lỗi do ca hai phiên chưa reset cooldown gửi OTP của Auth double, một lỗi Firefox chỉ cuộn hiện một phần link cuối. Sau chỉnh test fixture và focus menu, các ca liên quan đã đạt ở lượt 16/16. Các ca landing song ngữ/giữ state, hồ sơ giữ bản nháp và lost-response sau commit trong lượt 44 đều đạt. Không diễn giải thành một lượt toàn bộ 44/44.
- `npm run typecheck`, build production của runner, định dạng source, `git diff --check` và kiểm link tài liệu nội bộ đạt. Không thay backend hoặc schema; không chạy lại toàn bộ unit/database suite cho tinh chỉnh giao diện này.
- Skill UI/UX: lint ba component dùng chung đạt 0 FAIL/0 WARN; inspector trang đăng nhập ở 1440/768/390 đạt sau allowance cho button shadow, micro-label, palette cream và kích thước tiêu đề public login — đây là đặc điểm Zen hiện có ngoài phạm vi ba tinh chỉnh. Không dùng kết quả allowance để khẳng định toàn bộ app đạt bộ tiêu chí thiết kế.
- Đã rà catalog, landing copy và preview: không thêm khả năng nghiệp vụ hoặc đổi trạng thái module; preview tiếp tục dùng hằng số, không đọc API tài chính. README, kiến trúc, hướng UX, đặc tả landing và phản hồi UI được cập nhật.

Bằng chứng chỉ thuộc môi trường local và trình duyệt mô phỏng, chưa kiểm Supabase Auth/cloud thật hoặc thiết bị vật lý; không thực hiện ghi dữ liệu cloud.

## Vị trí trợ giúp chỉ số Tổng quan — 28/10/2026

- Nút Đọc các chỉ số tháng chuyển vào cụm tiêu đề tháng: bên phải trên desktop/tablet, hàng riêng với gap 16px ở màn hình không quá 639px. Số hũ/trạng thái chuyển xuống dưới tên tháng.
- Script kiểm tra tạm `artifacts/verify-overview-help.mjs` đạt **24/24** trường hợp: Chromium, Firefox, WebKit × 1440/768/390/320px × chưa có hũ/có hũ. Đo khoảng cách với dung sai số thập phân 0,1px, vùng bấm ít nhất 44px và không tràn ngang; kiểm mở đúng mục terms bằng Enter, Escape đóng và trả focus về nút. Thêm bản tiếng Anh 320px trên cả ba engine; không có pageerror. 390px dùng dark mode, các chiều rộng còn lại light mode, reduced motion bật.
- Đã xem ảnh desktop, tablet, mobile sáng/tối và bản tiếng Anh. Ảnh và số đo ở `artifacts/overview-help/`, gồm `geometry.json` và ảnh `*-heading.png`. Lượt cuối qua toàn bộ sau khi sửa script kiểm tra: tăng thời gian chờ compile dev, thêm phân loại bắt buộc cho hũ mẫu, đổi locale bằng cả cookie/storage và chấp nhận sai số dấu phẩy động; không sửa sản phẩm để đáp ứng các lỗi harness này.
- `npm run typecheck`, Prettier hai file source và `git diff --check` đạt. Không chạy lại unit/database suite hoặc production build cho thay đổi bố cục nhỏ này. Browser dùng Next dev webpack trong bản sao source tách biệt, PostgreSQL local riêng, Auth contract double và dữ liệu tổng hợp; không ghi cloud và chưa có bằng chứng thiết bị vật lý.
- Skill lint component: 0 FAIL, 2 WARN cho eyebrow Zen có sẵn. Inspector chạy trên bản chụp HTML đã render có đăng nhập, bỏ script, ở 1440/768/390px; bản chụp này có giới hạn font khác origin. Allowance trong `inspection-scoped/report.json` giữ các đặc điểm có sẵn ngoài phạm vi nút: micro-label, emoji, button-fx, icon-chips, tiny-text, palette-cream, rainbow-chart, panel-void, app-title-size; font-fallback là giới hạn bản chụp HTML, không dùng làm bằng chứng font của app thật. Ảnh và số đo app đang chạy là bằng chứng chính cho thay đổi; không diễn giải inspector có allowance thành đánh giá toàn ứng dụng.
- Rà `src/features/catalog.ts`, copy landing và `product-preview.tsx`: vị trí nút trong app không đổi mô tả, trạng thái Tổng quan `partial`, tab preview hoặc số liệu minh họa cố định; không cần đổi nội dung quảng bá. README, hướng UX và đặc tả Help được cập nhật cùng thay đổi.

## Bộ chọn kỳ Thu nhập — 28/10/2026

- Bỏ nút tháng trước/sau và logic chuyển kỳ, giữ trực tiếp select Năm/Tháng cùng hàng như Chi tiêu. Rà toàn bộ workspace: không tìm thấy nút chuyển tháng tương tự còn lại; Tiết kiệm dùng input tháng, Đầu tư dùng input ngày.
- Ba ca browser liên quan chạy trên Chromium desktop/mobile, Firefox desktop và WebKit iPhone mô phỏng: lượt đầu **11/12** đạt. Ca hình học Firefox dừng ở vùng bấm nhập thiếu có sẵn, đo `43.9998779296875px` thay cho CSS 44px; thêm dung sai 0,01px cho assertion đó, chạy lại đúng ca Firefox đạt **1/1**. Không gọi đây là một lượt 12/12. Logs: `artifacts/income-period-next.log`, `artifacts/income-period-firefox-next.log`; kết quả/ảnh/trace: `artifacts/income-period/`, `artifacts/income-period-firefox/`.
- Kiểm hai select không kèm button, cùng hàng ở 320/375/768/1024/1440/1920px, vùng bấm ít nhất 44px, thứ tự Tab/Shift+Tab, chọn biên năm 2000/2099. Ca bố cục bổ sung 390/430px, tiếng Việt/Anh, nhãn không cắt, hàng có/thiếu dữ liệu và giữ tab/bộ lọc. Ca qua năm chọn trực tiếp Năm/Tháng và xác nhận tháng tương lai chỉ xem. Đã xem ảnh desktop sáng/mobile tối và báo cáo tiếng Anh.
- `npm run typecheck`, production build webpack của runner, Prettier các file source/test thay đổi và `git diff --check` đạt. Không đổi backend/schema và không chạy lại toàn bộ unit/database suite cho tinh chỉnh này. Runner dùng PostgreSQL riêng, Auth contract double và dữ liệu tổng hợp local; không ghi cloud, không chứng minh Supabase Auth thật hay thiết bị vật lý.
- Skill lint hai file Thu nhập: 0 FAIL, 2 WARN cho `padStart` của tháng chuẩn và eyebrow Zen hiện có. Inspector trên HTML đã render từ production ở 1440/768/390px có 0 FAIL/0 WARN sau allowance giới hạn cho phong cách sẵn có ngoài phạm vi bộ chọn: `micro-label`, `gradient`, `button-fx`, `tiny-text`, `palette-cream`, `app-title-size`. Đã xem toàn bộ sáu ảnh scoped; báo cáo `artifacts/income-period/inspection-scoped/report.json`. Bản chụp đóng băng HTML/CSS/font, không giữ state select động hoặc chứng minh tương tác; ảnh và assertions từ app đang chạy là bằng chứng chính. Không suy kết quả scoped thành đánh giá toàn ứng dụng.
- Đã rà catalog, copy landing và preview: mô tả/trạng thái module còn đúng; preview giữ kỳ minh họa 06/2026, không có nút tháng và không đọc API tài chính. README, hướng UX, đặc tả Thu nhập và landing được cập nhật; giữ lịch sử bố cục có mũi tên ngày 23/10.

## Refactor source để bảo trì — 28/10/2026

- Baseline bắt đầu ở `d795ad7` với working tree sạch; unit 222/222 và PostgreSQL 68/68 đạt trước thay đổi. Source refactor hiện ở commit `acebb0c`; tài liệu được cập nhật cùng đợt. Không thay HTTP API, schema/migration, dữ liệu tài khoản hoặc capability/status module.
- Lượt `npm run check` trên Node 22.12 đạt: ESLint không warning, kiểm kiến trúc 249 file/0 vi phạm, Prettier, 29 file/253 unit test, TypeScript và production build Turbopack. PostgreSQL integration đạt 11 file/68 test. Logs: `artifacts/refactor/final-check.log`, `final-unit.log`, `final-db.log`. CI hiện có nhận các gate mới qua cùng npm script; chưa xác minh lượt chạy trên GitHub.
- Đối chiếu phần thực thi của 61 hàm domain với baseline sau khi bỏ type/comment/format: 61/61 giống nhau, gồm các hàm đã chuyển model/replay và CSV. Đây là so sánh thân hàm, được bổ sung bằng kiểm thử nghiệp vụ/API/RLS, không phải chứng minh hình thức toàn chương trình. Kết quả: `artifacts/refactor/domain-equivalence.json`.
- So sánh cascade của stylesheet tương tác sau khi mở các import: 172 rule/at-rule theo đúng thứ tự (175 node nếu tính comment), declaration và specificity không đổi. Kết quả: `artifacts/refactor/css-equivalence.log`. Đã xem ảnh dialog Chi tiêu desktop, toast Income mobile tối và cặp Quỹ mobile; 9/10 ảnh editor của năm module trên desktop/mobile trùng byte với baseline. Ảnh Quỹ mobile còn lại lệch 176 pixel mép viền (0,0076%, tối đa 5/255 mỗi kênh), không thấy khác bố cục/nội dung. JSON và ảnh đối chiếu ở `artifacts/refactor/`.
- Lượt browser đầy đủ dùng production build webpack, PostgreSQL/Auth double riêng, Chromium desktop/mobile, Firefox desktop và WebKit iPhone mô phỏng: **579 đạt, 2 bỏ qua, 3 WebKit timeout** trong một lượt 584 ca với 2 workers. Hai ca bỏ qua là service worker offline ở Firefox/WebKit theo cấu hình test hiện có. Không gọi lượt này là 584/584 đạt. Log: `artifacts/refactor/final-browser.log`; ảnh/trace: `artifacts/refactor/final-browser/`.
- Trace của các timeout WebKit có những thao tác nhỏ kéo dài bất thường: navigation khoảng 578 giây và phép đọc hình học khoảng 925 giây; các assertions trước đó vẫn đạt. Chạy lại đúng ba ca với worker mặc định 1, không tăng timeout, bỏ assertion hoặc sửa source: **3/3 đạt**. Preview cuộn/focus 3,1 giây; English/Help 18,8 giây; đủ năm theme trên workspace/Help/chart/dialog 2,3 phút. Rerun tổng 2,7 phút; log `artifacts/refactor/webkit-rerun.log`, production build `webkit-rerun-next.log`, output `webkit-rerun/`. Tổng cộng xác nhận 582 ca khác nhau qua lượt chính và rerun, còn 2 bỏ qua; không diễn giải thành một lượt 584/584 sạch.
- Bản source, CSS, public assets và cấu hình được so với bản sao dùng cho lượt browser đầy đủ: 312 file/0 khác biệt, hash trong `artifacts/refactor/source-snapshot.json`. Các ca bao phủ draft/filter, preview/commit, retry và lost response, Auth/origin/owner/RLS, tiền lớn/decimal vàng, CSV/backup, locale/theme, keyboard/focus, scroll và hình học responsive.
- Baseline browser đã phát hiện các fixture có trước: nhiều phiên xin OTP trong cooldown của Auth double và thông báo giả lập “Mạng…” bị bộ dịch thành “Tạng…”. Helper test mới chỉ reset quyền gửi lại trên double local cho các ca nhiều phiên; auth-otp vẫn kiểm cooldown. Fixture foreground refresh đổi sang chuỗi “Kết nối kiểm thử tạm gián đoạn”, giữ các assertions bảo toàn draft/dữ liệu/Auth. Vấn đề dịch chuỗi tùy ý được ghi riêng trong [hướng dẫn bảo trì](11-source-maintenance.md), không sửa kèm refactor.
- Đã rà catalog, landing copy/preview và trạng thái module: giữ nguyên vì capability không đổi; preview vẫn dùng hằng số, không gọi API tài chính. README, kiến trúc, hướng UX, domain README, Help, UI feedback và tài liệu năm module được cập nhật. Lịch sử validation trước đây được giữ nguyên.

Bằng chứng chỉ thuộc local PostgreSQL/Auth doubles và trình duyệt mô phỏng; không ghi cloud, áp migration, deploy hoặc kiểm trên thiết bị vật lý.

## Dialog phân loại, emoji riêng và thương hiệu Chi tiêu — 28/10/2026

Môi trường: Node 22.12.0; production build local; PostgreSQL riêng với migration thật và Auth contract double; profile Chromium desktop/mobile, Firefox và WebKit iPhone giả lập. Không ghi cloud, không xác nhận Supabase Auth thật hay thiết bị vật lý.

- `npm run check`: lint, architecture (249 source files, 0 violations), Prettier, **255/255 unit tests**, typecheck và production build đạt.
- `npm run test:db`: **68/68** đạt, gồm lưu emoji gia đình ghép qua PostgreSQL với idempotency và giữ nguyên inputs/số tiền.
- Bộ focused `expense-presentation.spec.ts` và các ca emoji trong `zen.spec.ts`: **20/20** trên bốn profile. Kiểm tra cột bảng dùng chung vẫn giữ vị trí, danh sách phân loại với tên dài, phân trang, tìm kiếm, tab bàn phím, focus quay về sau form con; emoji tùy nhập, lỗi nhiều emoji, thay đổi sau preview, tải lại, xuất backup và chọn/lưu thương hiệu mới.
- Sau rà hình ảnh, thay favicon WordPress của SHB bằng biểu trưng SHB từ PNG nhúng chính thức; TPBank/VNPT Money dùng phần biểu trưng gốc. Ca emoji/brand chạy lại trên asset cuối: **4/4** đạt, kiểm tra tải đủ 14 logo mới và lưu Viettel Money.
- Sau sửa chuẩn hóa chữ `Đ/đ`, ca emoji/brand cuối chạy lại **4/4**: tìm `dau tu` ra “Đầu tư”, trạng thái không có kết quả và đủ 90 gợi ý khi xóa từ khóa.
- Ca danh sách phân loại cuối chạy lại **4/4**, bổ sung trạng thái tìm kiếm rỗng và màn hình ngang 844×390; footer vẫn trong viewport, dialog không tràn ngang.
- UI kiểm tra tại 320/390/768/1440px, sáng/tối, nút sửa/xóa tối thiểu 44px và không tràn ngang dialog. Bằng chứng hình ảnh/nhận xét tại `artifacts/expense-labels-2026-10-28/`, ảnh brand cuối `expanded-brands-review-final.png`; hình UI cuối tại `artifacts/expense-labels-final-browser/`. Các favicon độ phân giải thấp giữ giới hạn nguồn gốc.

Đã rà và cập nhật catalog, preview/landing cố định, README, Help và bản dịch Việt/Anh, hợp đồng API/backup, kiến trúc và UX trong cùng thay đổi. Preview tiếp tục dùng số liệu minh họa cố định, không đọc API tài khoản. Không cần migration database.

## Chuẩn hóa nội dung và trải nghiệm toàn ứng dụng — 28/10/2026

Đặc tả/phạm vi: [usability consistency](features/usability-consistency-2026-10-28.md). Giữ nguyên các kết quả có ngày trước đó.

- `npm test`: **260/260**, gồm giới hạn kỳ tháng/năm, lỗi phổ thông và lỗi dịch nhầm mẫu tháng vào chuỗi tự do.
- `npm run test:db`: **68/68** trên PostgreSQL local riêng; kiểm tra owner/RLS, lịch sử, transaction, conflict/retry và backup/restore hiện có.
- Lint, kiểm kiến trúc (**253 source files, 0 violations**), Prettier, typecheck và production build Webpack trong runner riêng đạt. Không ghi đè server dev hoặc Auth thật.
- Hồi quy mở rộng **376 ca** trên Chromium desktop/mobile, Firefox và WebKit: lượt rộng ban đầu **361 đạt, 15 lỗi**. Các lỗi tập trung ở geometry/focus menu, kỳ vọng Help cũ và các test usability còn thay đổi trong quá trình sửa. Không trình bày đây là một lượt chạy sạch 376/376.
- Lượt acceptance trên source đã sửa: **55/56 đạt** (`artifacts/usability-acceptance/`); ca WebKit còn lại đo trước sự kiện `visualViewport.resize`. Harness được sửa để chờ chính resize listener cập nhật; không nới giới hạn geometry hoặc bỏ assertion.
- Lượt cuối `tests/browser/usability.spec.ts`: **20/20 đạt trong 2,2 phút**, cả bốn project, source production hiện tại. `artifacts/usability-final-proof/.last-run.json` có `status: passed`, không có failed tests. Tất cả 15 ca thất bại trong lượt rộng được bao phủ và xác nhận lại bằng lượt acceptance/lượt cuối; bằng chứng hồi quy được tổng hợp qua các lượt chạy lại.
- Bộ mới bao phủ menu chạm ngoài/focus/Escape/resize/chuyển trang và màn hình ngang thấp; form và Help của năm module ở 390×844, 320×568, 844×390 và 390×360; dialog lồng nhau, dữ liệu mẫu, 5 chủ đề, 2 ngôn ngữ, chữ 200%; chọn kỳ trong workspace/form, giới hạn thời gian và lưu thật qua API local; cỡ chữ và overflow của 12 route; lỗi hạ tầng không lộ thông tin cấu hình.
- Đã đọc 36 ảnh production ở 390/768/1440px và contact sheets, form/Help; không có tràn ngang trong số đo. Lỗi toolbar Chi tiêu ở tablet được tìm qua ảnh dù không tràn: sau sửa, cặp select rộng lần lượt 136px tại 320px, 171px tại 390px và 188px tại 768/959/1440px; cao 44px, cùng hàng. Ảnh thay thế và số đo: `artifacts/usability-reviewed/budgets-period-final-*.png`, `period-final.json`. Manifest source/test: `artifacts/usability-source-manifest.json`.

Tài liệu đã rà/đồng bộ: catalog và trạng thái module, landing copy, preview minh họa, README, kiến trúc/UX, đặc tả năm module, Help, hồ sơ, bản địa hóa, backup và bảo trì source. Preview giữ số liệu minh họa cố định; trạng thái module không thay đổi.

Môi trường: production build local, PostgreSQL riêng, Auth double và browser/device profiles mô phỏng. Không chứng minh cloud deployment, Auth/PKCE thật hoặc thiết bị vật lý. Chưa thử bàn phím/thanh địa chỉ/vùng an toàn và chế độ màn hình chính trên iOS/Android thật; viewport 390×360 chỉ kiểm tra vùng hiển thị thấp.

## Responsive landing và phần mở rộng toàn ứng dụng — 29/10/2026

Phạm vi và hành vi: [đặc tả responsive/disclosure](features/responsive-disclosures-2026-10-29.md). Giữ các kết quả có ngày trước đó.

- `npm test`: **261/261**. Bộ HTTP client giữ loại lỗi, mã và status, đồng thời kiểm thông báo phản hồi không đọc được bằng ngôn ngữ phổ thông.
- Lint, Prettier, typecheck, `git diff --check` và kiểm liên kết tài liệu source mới đạt; architecture **255 TypeScript source files, 0 violations**.
- Production build Webpack thành công trong thư mục app và PostgreSQL/Auth local riêng. Manifest xác nhận **285 source files** khớp snapshot production đang kiểm tra, không thay source ứng dụng giữa lượt hồi quy.
- Hồi quy rộng **332/332** trong một lượt sạch (**15,8 phút**) trên Chromium desktop/mobile, Firefox và WebKit: landing/ngôn ngữ, layout/scroll, Help, usability, interface feedback, Thu nhập, Chi tiêu, Tiết kiệm, Đầu tư, Quỹ và backup. Bao phủ dữ liệu mẫu, dialog lồng nhau, năm theme, hai ngôn ngữ, chữ 200%, conflict, retry và mất phản hồi sau khi ghi. Log: `artifacts/landing-refinement/final-browser.log`.
- Acceptance cuối **20/20** trên Chromium desktop/mobile, Firefox và WebKit. Gồm tên tài khoản dài, header cùng hàng ở 320/390/600/768/1440px, hai ngôn ngữ, preview đủ năm mục, cuộn tới cuối, che tiền độc lập, bàn phím, FAQ nhiều câu, vị trí trung gian khi mở, bấm nhanh, nội dung tăng trong animation, `inert` khi đóng, giảm chuyển động, năm theme và no-JavaScript. Lượt này chạy riêng sau khi siết helper chờ đúng pathname đăng nhập và thêm tên dài; không cộng như 20 ca khác biệt với bộ hồi quy.
- Đo riêng header/hero/preview ở 320–1440px, chữ 100%/200%: không có khối được đo vượt khung hoặc cắt nội dung. Xem `artifacts/landing-refinement/final-geometry.json`.
- Đã mở **36 ảnh** của 12 route ở 390/768/1440px với tài khoản local trống, cùng ảnh preview/FAQ khách và thành viên. Không tràn ngang hoặc cắt tiêu đề trong số đo `final-app-headings.json`; dữ liệu mẫu, bảng và dialog lồng nhau được kiểm riêng trong regression usability/layout và các module.
- **100 phép đo** chữ FAQ trên năm theme sáng/tối: tương phản nhỏ nhất **4,55:1**, không mẫu nào dưới 4,5:1 (`faq-contrast.json`).
- Inspector cuối ở 1440/768/390px đạt **0 FAIL / 0 WARN với danh sách ngoại lệ nhận diện được ghi rõ**. Bản mặc định trước đó có 14 FAIL / 6 WARN theo heuristic gallery về palette, slogan, nhãn, thẻ, ảnh/video và mật độ motion; không coi đây là bằng chứng thiết kế mới đạt toàn bộ quy tắc mặc định. Đã xem đủ tám ảnh fold/sheet cuối. Tự chấm thị giác 7,1/10 theo rubric skill, có giới hạn do giữ thiết kế hiện tại. Xem `artifacts/landing-refinement/visual-review.md` và `inspection-final/report.json`.

Hai lỗi trong lượt thăm dò đầu tiên là harness: helper tìm nút tiếng Việt sau khi đã đổi sang English, và kiểm chart trong viewport khi cả khung điện thoại còn nằm một phần bên dưới màn hình. Đã sửa helper/ngữ cảnh cuộn và chạy lại; lượt landing/ngôn ngữ trước hồi quy rộng đạt 80/80. Không đổi nghiệp vụ để làm test đạt.

Tài liệu đã rà/đồng bộ: catalog, hai landing và preview, README, kiến trúc, hướng UX, UI feedback, Help, bản địa hóa, Thu nhập, Chi tiêu, Tiết kiệm, Đầu tư, Quỹ và backup. Trạng thái module, số liệu mẫu và quyền truy cập không đổi.

Môi trường: production local, PostgreSQL riêng, Auth double và browser/device profiles mô phỏng. Không ghi cloud và không chứng minh deployment, Supabase Auth/PKCE thật hoặc thiết bị vật lý. Chưa thử bàn phím, thanh địa chỉ thu/phóng, vùng an toàn và cảm giác cuộn lồng trên iOS/Android thật.

Bốn liên kết ảnh Zen trong các mục validation lịch sử không còn file tương ứng trong output cache `artifacts/browser/` sau lượt chạy này. Giữ nguyên ghi nhận có ngày; không thay bằng ảnh mới rồi coi đó là bằng chứng của lượt cũ. Các liên kết tài liệu source vừa bổ sung đều trỏ tới file hiện có.

### Đối chiếu thay đổi workspace trong lúc kiểm thử

Trong khi lượt 332 ca chạy trên snapshot production cố định, workspace có thêm thay đổi về vị trí tag trạng thái, accessory của bộ chọn tháng/năm và heading trang dự kiến. Các thay đổi được giữ nguyên; kết quả 332 ca không được coi là bằng chứng cho phần source thêm sau snapshot đó.

Đã build production mới và chạy bổ sung **36/36** trên bốn cấu hình trình duyệt: acceptance landing, tag trạng thái, dữ liệu mẫu/nested dialog/chữ 200% và typography/lỗi phổ thông của 12 route. Log và ảnh riêng tại `artifacts/landing-refinement/integration-browser*`, giữ bộ 332 ca độc lập. Các ca bổ sung có giao nhau với acceptance/hồi quy, không cộng như số ca khác biệt.

Lượt chốt sau các tinh chỉnh tag cuối đạt **10/10** trên Chromium mobile và WebKit (production build mới): header với tên dài, preview điện thoại, tag trên các module/trang dự kiến, onboarding Quỹ và luồng Đầu tư đầy đủ. Log: `artifacts/landing-refinement/latest-browser.log`. Typecheck, lint và format check đã đối chiếu lại; `latest-manifest.json` ghi snapshot cuối và các khác biệt nếu có.

## Thu nhập: xóa danh mục và bố trí tag — 29/10/2026

- Quy tắc đã chốt: chỉ chặn Xóa danh mục khi còn bản ghi số thu ở bất kỳ tháng/năm nào, kể cả 0 đồng. Khi đã xóa hết số thu thì được xóa danh mục bằng cờ deleted; audit và command vẫn được giữ. UI và server dùng chung hasMonthlyIncome, kiểm tra trong transaction và giữ version conflict/idempotency. Không đổi API/schema/backup hoặc cần migration.
- Tag dùng StatusBadge chung: nền nhẹ, viền rõ, chữ đậm, icon trang trí, sắc thái semantic sáng/tối. Bổ sung theo feedback 29/10: trạng thái nguồn đi cùng tên; ngày bắt đầu riêng; trạng thái Tiết kiệm gắn nhãn kỳ; ngày/phạm vi báo cáo và tag cùng nhóm, câu giải thích riêng; ngày/tag trong ô xếp có gap; tag tổng kỳ ngắn; footer tag căn phải theo tiền. Không thay dữ liệu hoặc phép tính tài chính.
- Gate cuối `npm run check` bằng Node 22.12 đạt: ESLint 0 warning, kiến trúc 255 source files/0 vi phạm, Prettier, 30 file/261 unit tests, TypeScript và production build Turbopack. Log: `artifacts/badge-placement/check.log`. PostgreSQL integration ở pha đổi quy tắc xóa đạt 11 file/70 tests trên cluster local riêng, gồm xóa sau clear toàn bộ, chặn 0 ở năm khác, audit và stale deletion; pha bố trí chỉ đổi UI.
- Lượt browser cuối: **44/44 đạt trong một lượt**, production build webpack riêng, Chromium desktop/mobile, Firefox desktop, WebKit iPhone mô phỏng, 1 worker. Chạy `income.spec.ts`, `status-badges.spec.ts`, `usability.spec.ts` với grep `income|status badges|status labels|status placement|shared month-year`. Gồm 28 ca Thu nhập, 12 ca màu/nhãn/vị trí và 4 ca bộ chọn kỳ dùng chung. Output/ảnh: `artifacts/browser-badge-placement/`; build log: `artifacts/badge-placement-next.log`; `.last-run.json` ghi passed, không có failedTests.
- Màu và geometry: năm visual themes, sáng/tối, Việt/Anh, 320/375/1440px; phép đo bố trí thêm 768px và tên nguồn dài. Kiểm tra label/badge không đè nhau, ngày nằm dưới nhóm tên, tag không chen vào số tiền/thao tác, status kỳ nằm trong legend và controls có khoảng cách, giải thích báo cáo không chứa tag giữa câu. Các cặp token tag có tương phản tối thiểu 6,035:1; `artifacts/status-badge-contrast.json`. Kiểm tra phần tử render yêu cầu tối thiểu 4,5:1, font >=12px, border >=1px và không tràn trang.
- Đã xem ảnh crop Thu nhập, bộ chọn kỳ Tiết kiệm, phạm vi báo cáo Đầu tư và tiêu đề trang dự kiến ở 320/1440px, cả sáng/tối. Nhóm tên dài xuống dòng cùng tag nguyên khối, ngày và actions giữ tách biệt. Ghi chú review: `artifacts/badge-placement/critique.md`. Đối chiếu 340 file source/public/config với bản dùng cho lượt browser cuối: 0 khác biệt; manifest `artifacts/badge-placement/source-manifest.json`.
- Lịch sử lượt trước được giữ: hồi quy module/Help/landing/locale/keyboard có 114/116 đạt, hai ca Tiết kiệm dùng selector cũ `.pill`; sau cập nhật selector sang `.status-badge`, lượt tập trung Tiết kiệm và tag trên bốn browser profiles đạt 12/12. Bộ test tag mới cũng đã sửa việc đọc Auth response sau chuyển trang, fixture thiếu trạng thái và selector summary có subline trước lượt cuối 44/44. Không dùng các lượt lỗi harness làm bằng chứng app đã đạt.
- Đã rà/đồng bộ catalog, Help Việt/Anh, README, đặc tả Thu nhập, quy chuẩn tag và bảo trì source; landing copy/preview vẫn phản ánh quy tắc hiện tại, số minh họa cố định và không đọc API tài chính tài khoản. Giữ các thay đổi khác đang có trong workspace.

Môi trường là PostgreSQL local, Auth double và trình duyệt mô phỏng. Không triển khai/ghi cloud, không chứng minh Supabase Auth/PKCE thật hoặc thiết bị vật lý. Xem [quy tắc và vị trí tag](features/income-tags-2026-10-28.md).

## Tổng quan cá nhân hóa — 29/10/2026

Môi trường: Node 22.12, PostgreSQL local do runner sở hữu, Supabase Auth contract double, Next.js production build. Không ghi cloud, không coi browser emulation là kiểm chứng thiết bị vật lý.

- Unit: **267/267**; PostgreSQL: **72/72**, gồm cấu hình mặc định không tạo dữ liệu, FORCE RLS/cách ly owner, revision xung đột và hai lần lưu đầu đồng thời. Cấu hình widget không ảnh hưởng tài khoản trống/backup.
- Browser chấp nhận cuối: **28/28** qua Chromium desktop/mobile, Firefox và WebKit tại `artifacts/overview-acceptance-browser`; build log `artifacts/overview-acceptance-next.log`. Số liệu Tổng quan được đối chiếu với API của cả năm module, response không chứa book/audit.
- Bao phủ thêm/ẩn/đổi thứ tự bằng bàn phím, chọn tối đa 5 hũ, xem thử/Hủy/khôi phục mặc định/Lưu, tài khoản trên trình duyệt thứ hai, lỗi lưu và xung đột, lỗi từng nguồn, giữ số lần tải trước, hết phiên, short/stale foreground, retry có spinner/aria-busy và không đổi vị trí nội dung khi refresh.
- UI: 320/390/768/1440px, năm theme, sáng/tối, Việt/Anh, Privacy Mode và reduced motion. Dialog cấu hình tại 320px được đo toàn viewport, hỗ trợ Escape và trả focus về nút tùy chỉnh. Screenshots gồm `customize-320.png`, `overview-mobile.png`, `overview-desktop.png` trong từng project của thư mục chấp nhận.
- Kiểm tra hồi quy landing public/preview độc lập, đăng nhập, Help preview, loading và cuộn preview điện thoại cũng đã qua trên bốn project trong vòng kiểm tra trước; nguồn preview luôn cố định, không gọi API tài chính.
- Lint, architecture (**267 source files, 0 violations**), format check và typecheck qua. Production Webpack build trong runner qua; `npm run build` mặc định với Turbopack cũng qua (compile, TypeScript, static generation và tối ưu hóa).
- Inspector trên bản production với fixture local: **0 FAIL, 1 WARN** tại 1440/768/390. Giữ palette ứng dụng có sẵn bằng exception `palette-claude`; cảnh báo còn lại là nhãn sidebar hiện hữu. Đã mở cả sáu ảnh để review. Critique hai vòng: **7.6/10**, tại `artifacts/overview-review/critique.md`; số đo/ảnh tại `artifacts/overview-review/final-inspect/`.

Các lỗi phát hiện trong quá trình kiểm chứng đã được sửa: serialization JSON của cấu hình, CSS dialog mobile bị luật dùng chung ghi đè, khoảng cách danh sách cũ và tiến độ quỹ mặc định của trình duyệt, trả focus WebKit, refresh đẩy nội dung và trạng thái chờ của nút thử lại. Kết quả chấp nhận nêu trên được lấy sau các sửa liên quan.

Đã rà soát/cập nhật catalog, Help Việt/Anh, README, landing khách/thành viên và preview mẫu, tài liệu Tổng quan, kiến trúc, UX, khám phá tính năng và triển khai. Migration `202610290001_overview_layouts.sql` mới chỉ áp dụng vào database kiểm thử local; cloud/deployment và thiết bị thật chưa được xác nhận cho thay đổi này.

## Dialog Đầu tư và tùy chọn cột — 29/10/2026

Môi trường: Node 22.12, production Next.js, PostgreSQL và Supabase Auth double local do runner sở hữu. Không seed/migrate/reset cloud, không deploy và không kiểm chứng thiết bị thật.

- Tái hiện baseline: hàng tùy chọn cột ~89px/công tắc 44px, select form 57–142px so với input 46px; submit trống hiện JSON Zod/UUID. Ảnh `artifacts/investment-feedback-before-*.png`.
- Form chia nhóm, input/select mặc định 46px, tăng chiều cao theo cỡ chữ. Tách kiểu checkbox/radio và hàng chọn cột khỏi CSS form Đầu tư/Tiết kiệm/Quỹ. Lỗi schema dùng thông báo tại trường và toast tóm tắt; số tiền không bị bọc trong khối cảnh báo lớn.
- Bỏ browser confirm, dùng Modal ứng dụng có Tiếp tục nhập/Bỏ thay đổi; bảo vệ cả raw numeric draft không hợp lệ. Thêm initialFocusRef, giữ focus khi cha/xác nhận đóng cùng lúc, sửa chiều cao dialog-confirm mobile theo nội dung.
- `npm test`: **271/271**; PostgreSQL local: **76/76**. Typecheck, ESLint, format check, architecture (**268 source files, 0 violations**) và `git diff --check` qua. `npm run build` mặc định Turbopack qua; runner browser dùng production Webpack.
- Probe của design-taste chạy trong phiên Playwright đã đăng nhập: 1440/768/390, **0 FAIL / 4 WARN** sau các exception đã nêu tại `artifacts/investment-feedback-review/critique.md`: palette sẵn có, emoji là metadata danh mục, phản hồi/focus của nút và bóng của modal/toast thực sự nổi. Cảnh báo còn lại ở shell nền. Static app lint vẫn nhận diện năm emoji preset có sẵn; giữ vì đây là dữ liệu có thể sửa, không thêm biểu tượng trang trí.
- Đã rà/cập nhật catalog và bản dịch, Help của preview cố định, README, UX, đặc tả Đầu tư, dialog, Help và bản địa hóa. Các copy landing còn lại tiếp tục phù hợp. Kiểm tra **115 liên kết / 6 file**, không có đường dẫn hỏng. Giữ lịch sử và chỉnh sửa tài liệu không liên quan có sẵn.

Hai test cũ được đối chiếu lại với source hiện tại: no-JavaScript landing vẫn mong tiêu đề preview trước lần bổ sung Tổng quan; test cảnh báo kết quả ghi chưa rõ vẫn mong bản dịch Anh cũ. Cập nhật assertion theo nội dung hiện hành, không đổi hành vi sản phẩm để khớp test. Các giả định sai ban đầu của test mới (thời điểm áp dụng giới hạn 24 chữ số, chờ cuộn kết thúc, mở tab báo cáo trước khi tìm picker) cũng được sửa trước lượt chấp nhận.

Kết quả chấp nhận:

- Hồi quy rộng **196/196** trong một lượt sạch (**11,2 phút**) trên Chromium desktop/mobile, Firefox và WebKit: Đầu tư, dialog, Help, feedback, layout/scroll, landing và localization. Log `artifacts/investment-feedback-accepted.log`.
- Sau bổ sung duy nhất bản dịch `Mua → Buy`, chạy lại nhóm dialog **20/20** (**1,3 phút**) trên production build mới. Lượt này xác nhận đầy đủ tám nhãn loại giao dịch ở vi/en và focus trở về nút mở sau khi Bỏ thay đổi. Log `artifacts/investment-feedback-final-label.log`.
- Đo đủ tám loại × năm kích thước (320/390/768/1440 và 812×375) trên bốn project; chụp 160 trạng thái vi/en × năm theme × sáng/tối × desktop/mobile. Kiểm tra chữ 200%, lỗi thiếu trường/24–25 chữ số, không có JSON kỹ thuật, đóng bằng X/nút/Escape/backdrop, tiếp tục nhập, bỏ thay đổi, raw draft lỗi, chọn cột giữa các module và đổi route. Các luồng sửa/hủy, bán hết, Privacy Mode, conflict/retry và mất phản hồi sau ghi tiếp tục qua.
- Đối chiếu **354 file source/public/config** với snapshot của lượt chốt: **0 khác biệt**; manifest `artifacts/investment-feedback-review/source-manifest.json`. Ảnh sau sửa, probe và critique nằm trong cùng thư mục; ma trận ảnh từng trình duyệt có sheet riêng. Bằng chứng browser là local/emulation, không thay cho Supabase Auth cloud, deployment hoặc thiết bị vật lý.

## Tối ưu tải Tổng quan — 29/10/2026

Môi trường: Node 22.12.0, production build Next.js 16.4.1, PostgreSQL 14.2 cô lập do runner sở hữu và Auth contract double local. Không dùng dữ liệu tài khoản/cloud. Không suy ra Supabase Auth/RLS trên cloud, tốc độ Vercel, email thật hoặc thiết bị vật lý từ kết quả này.

- Unit: **272/272**, gồm projection tháng Chi tiêu đối chiếu reader đầy đủ với chuyển số dư qua năm đã chốt/chưa chốt.
- PostgreSQL: **80/80**, gồm đối chiếu năm nguồn với reader module, revision sửa/hủy, dữ liệu khác owner, đọc Chi tiêu dùng chung với Quỹ, Quỹ khi Chi tiêu bị ẩn và giữ nguyên bố cục sáu widget đã lưu. `scripts/test-postgres.mjs` chỉ tạo cluster local; runtime vẫn dùng `expense_api`/RLS.
- Browser: **208 ca hiện hành được chọn đã qua**, trên Chromium desktop, Chromium mobile, Firefox và WebKit. Gồm Tổng quan, foreground refresh, loading, Zen/privacy, backup, Help và landing. Bản cuối riêng Tổng quan đạt **52/52**: 0/2/8 widget đúng ngay lần hiển thị đầu, một request dữ liệu, không tải mặc định khi lỗi cấu hình, tùy chỉnh không tải thừa, bỏ cảnh báo module ẩn, làm mới danh sách phụ, giữ bản nháp và hết phiên khi lưu.
- Cách tính browser: vòng mở rộng ghi nhận 200 ca qua; bốn ca còn đòi gợi ý khôi phục cũ được thay bằng luồng đã chốt và chạy riêng đạt 4/4. Vòng Tổng quan cuối đạt 52/52, gồm 48 ca chạy lại và bốn ca mới về hết phiên khi lưu. Tổng là 208 ca hiện hành khác nhau; không cộng 48 lần chạy lại thành ca mới, không coi vòng mở rộng ban đầu là một lần chạy xanh toàn bộ. Hai worker của vòng đang chạy báo không tìm thấy tên ca cũ vì test đã được đổi tên; ca thay thế được kiểm chứng riêng trên cả bốn cấu hình.
- Kiểm tra source: lint, format, architecture (**269 files, 0 violations**), typecheck, unit, production build và `git diff --check`. Catalog, landing/preview cố định, README, Help, đặc tả Tổng quan/backup, kiến trúc và UX đã được rà soát/cập nhật.

### Đo đọc dữ liệu trước/sau

Đối chiếu reader/DTO trước tối ưu với projection mới trên cùng dữ liệu mẫu năm module và cùng bố cục. Warm cả hai đường đọc rồi chạy xen kẽ **12 mẫu mỗi đường**. Số câu lệnh gồm transaction và thiết lập owner; byte DB là kích thước JSON tuần tự hóa các hàng trả về cho ứng dụng, không phải số hàng DB đã quét. JSON response gồm bố cục và số liệu. Thời gian chỉ đo service đọc DB và tính số liệu, **không gồm HTTP/Auth**.

| Chỉ số local               |    Trước |     Sau |
| -------------------------- | -------: | ------: |
| Câu lệnh DB                |       69 |      31 |
| Byte dữ liệu trả từ DB     |  240.751 | 117.333 |
| Byte JSON bố cục + số liệu |    4.672 |     823 |
| Thời gian trung vị         | 12,98 ms | 4,93 ms |
| p95 trong mẫu local        | 15,32 ms | 6,12 ms |

Mức giảm tương ứng khoảng 55% số câu lệnh, 51% byte DB và 82% byte response. Đây là benchmark mẫu local, không phải cam kết độ trễ cloud. Danh sách hũ/phân bổ/đáo hạn chỉ tính và trả khi bật widget; các revision cần tính đúng số dư vẫn được đọc.

Bằng chứng: `artifacts/overview-performance/database.json`, `db-final.log`, `final-check.log`, `acceptance-check.log`, `browser-final.log`, `backup-final.log`, `overview-accepted.log` và screenshots/traces trong output browser tương ứng. Không thêm migration hoặc thực hiện deploy cloud.

## Khôi phục có chẩn đoán và làm trống có sao lưu — 29/10/2026

Đã hoàn thành source cho trạng thái chặn theo 5 phân hệ/35 bảng, thao tác làm trống riêng có backup và xác nhận bắt buộc, snapshot chống xóa dữ liệu chưa sao lưu, transaction/RLS/trigger chuyên biệt, receipt retry và generation chặn tab/lệnh/import cũ. Đã rà soát/cập nhật README, catalog vi/en, landing copy vi/en, Help, kiến trúc, UX, triển khai và troubleshooting. Preview tài chính không có màn Cài đặt; dữ liệu minh họa giữ cố định và các kiểm thử xác nhận không gọi API tài chính.

Bằng chứng cuối trên Node **22.12.0**, PostgreSQL cô lập và Auth double local; browser chạy production Next.js **16.4.1**:

- `npm run check`: lint, format, architecture **275 source files / 0 violations**, **274/274 unit**, typecheck và production build đều qua. Kiểm tra kiểu cuối cũng qua sau khi mở rộng fixture Fund trong test.
- `npm run test:db`: **87/87** qua. Fixture reset có dữ liệu cả 5 phân hệ, kỳ Chi tiêu đã chốt và giao dịch Fund đã hủy. Kiểm chứng backup/restore khớp, xóa sạch 35 bảng, giữ bố cục/tài khoản khác; stale/expired/cross-owner, rollback khi lỗi ở bảng giữa luồng; concurrent retry không xóa dữ liệu mới; receipt/generation cũ bị chặn ở cả 5 repository; xóa lịch sử trực tiếp, nâng role và gọi RPC từ session ngoài runtime bị từ chối. Migration Fund chưa tồn tại trong một bài kiểm thử được dựng có chủ đích; bài này bỏ migration reset phụ thuộc Fund.
- `reset.spec.ts`, `backup.spec.ts`, `landing.spec.ts`, `help.spec.ts`: **120/120** qua trên Chromium desktop/mobile, Firefox và WebKit. Gồm **24 ca reset**, **28 backup**, **40 landing**, **28 Help**. Kiểm tra giữ bản nháp/tab khác nhưng command trả 409 sau reset, command mới từ UI gửi generation mới, restore lại file đã tải, backup/xác nhận/phrase bắt buộc, snapshot thay đổi, mất phản hồi và retry cùng request, vi/en, focus Hủy và dialog không tràn tại 320px. Landing/Help kiểm tra thêm theme, zoom, reduced motion và biên Auth/public preview.
- Request JSON backup hợp lệ với whitespace padding **11 MiB** đi qua Next proxy đến preview đầy đủ, trả 200; request vượt ngưỡng vẫn 413. Đây là bằng chứng đường truyền local vượt mặc định proxy 10 MB, không phải benchmark restore dữ liệu tài chính 20 MiB hoặc xác minh giới hạn hosting.
- `git diff --check` qua.

Bằng chứng ở `artifacts/financial-reset-validation/{check-final,database-final,types-final,browser-final}.log`, ảnh `reset-confirm-320-{desktop,mobile,firefox,webkit}.png` và `source-manifest.json`. Lượt browser trước có lỗi locator dùng tên region tiếng Việt sau khi đổi English; đã đối chiếu screenshot/error context, sửa locator theo tên đã dịch, rồi chạy lại đủ ma trận với các assertion nghiệp vụ giữ nguyên.

**Giới hạn:** không migrate/reset dữ liệu cloud, không deploy, không xác minh Auth cloud/hosting hay thiết bị vật lý. Cloud cần migration `202610290002_financial_data_reset.sql` sau schema đủ 5 phân hệ/data_imports; kết nối migration phải có quyền tạo role và chuyển owner hàm. Chưa xác minh quyền migration trên tài khoản quản trị Supabase đích. Khi thiếu migration, reset bị khóa và backup vẫn hoạt động.

### Kiểm tra migration biên nhận trước reset — 29/10/2026

Sau lỗi `42P01: public.data_imports does not exist` do chạy migration reset trước migration biên nhận, đã thêm preflight đầu file reset, trước mọi DDL. Thiếu biên nhận trả `FINANCIAL_RESET_PREREQUISITE_MISSING` kèm hướng dẫn chạy toàn bộ `202610180002_data_imports.sql` trước. Regression dựng database local không có biên nhận: xác nhận migration dừng mà chưa tạo bảng/hàm reset; áp dụng migration biên nhận rồi reset thành công, giữ nguyên bản ghi tài chính đã có.

`npm run test:db`: **88/88** qua; lint cho test mới, typecheck và `git diff --check` qua. Log: `artifacts/financial-reset-validation/prerequisites-database.log`, `prerequisites-types.log`. Không đổi UI/API, catalog, landing hoặc preview; đã cập nhật hướng dẫn triển khai và troubleshooting. Không áp dụng migration hoặc thay đổi dữ liệu cloud.

### Ownership migration với tài khoản không phải superuser — 29/10/2026

Đã sửa lỗi `42501` khi ALTER FUNCTION OWNER cần SET ROLE trên Supabase. ACL được cấu hình trước ownership transfer. Một DO block cấp quyền SET tạm cho migration actor nếu thiếu, chuyển owner và chỉ thu hồi phần quyền đã thêm; grant bootstrap/admin có sẵn được giữ nguyên. Không cấp quyền role reset cho runtime ứng dụng.

Regression dùng kết nối LOGIN NOSUPERUSER CREATEROLE NOINHERIT NOBYPASSRLS, sở hữu schema tài chính trong database cô lập và có quyền grant cần thiết trên Auth. Trên PostgreSQL 16 dựng membership bootstrap ADMIN=true/SET=false/INHERIT=false giống trường hợp Supabase: bản migration cũ tái hiện đúng lỗi `must be able to SET ROLE`, transaction không để lại bảng reset. Bản mới áp dụng thành công; xác minh owner SECURITY DEFINER đúng role, ACL authenticated/anon đúng, quyền SET sau chạy vẫn false, membership trước/sau khớp và bản ghi tài chính được giữ.

**89/89 kiểm thử PostgreSQL qua trên PostgreSQL 14.2 và 16.4**. PostgreSQL 16.4 được dựng từ source release chính thức, kiểm SHA-256, cài riêng dưới `artifacts/postgresql-16-ownership-check/` để kiểm thử; không thay PostgreSQL đang dùng hoặc cấu hình hệ thống. Lint test, typecheck và diff check qua. Log: `artifacts/financial-reset-validation/ownership-database.log`, `ownership-postgres16.log`, `ownership-types.log`; build PG16 ở `artifacts/postgresql-16-ownership-check/build.log`. Không đổi giao diện/API/catalog/landing/preview; tài liệu deployment/troubleshooting đã cập nhật. Không thao tác migration/schema/dữ liệu cloud; kiểm chứng local không thay bằng chứng áp dụng trên Supabase đích.

## Bố cục Quỹ an toàn — 30/10/2026

Đã tinh chỉnh giao dịch, nơi giữ tiền, lịch sử, card Nền tảng sinh hoạt và bước chọn nguồn khi Điều chỉnh. Thành phần chung áp dụng cả ba quỹ và danh sách ngoài trang. Đã rà soát/cập nhật README, đặc tả Quỹ, UX, kiến trúc, catalog và phần giải thích preview vi/en. Số liệu public preview vẫn cố định và API-free.

Kiểm tra trên Node **22.12.0**, PostgreSQL cô lập và Auth double local:

- **274/274 unit test** qua, gồm kiểm tra đủ bản dịch literal và nội dung catalog/preview; lint, format, typecheck và architecture **276 source files / 0 violations** qua.
- **44/44 browser test** qua trên production build Next.js **16.4.1**: Chromium desktop/mobile, Firefox và WebKit, với `funds.spec.ts` và `fund-review.spec.ts`. Kiểm chứng chọn/giữ nguồn sinh hoạt, mô tả trợ năng, khóa/mở danh sách hũ, bộ lọc đóng vẫn giữ tác dụng, căn cột số tiền, Sửa có chữ, dialog con giữ tab, lịch sử trước/sau và hủy, nơi đã ngừng, privacy, vi/en; thêm cả ba tab ở **320px, dark mode và font 125%**, không tràn ngang. Các ca chuyển tiền, phân trang, conflict/retry và nguồn đổi chờ xác nhận tiếp tục qua. Log cuối: `artifacts/fund-layout-after/browser-final.log`, `production-build.log`, `unit-final.log`; ảnh 320px ở `artifacts/browser/fund-layout-*-320-dark-*.png`.
- Chụp và xem trực tiếp ba tab ở **1440/768/375px** trước/sau. Chiều rộng client/scroll lần lượt **910/910**, **702/702**, **309/309px** ở cả hai bản: không tràn ngang. Ảnh mobile sau tinh chỉnh cho thấy tìm kiếm và dòng giao dịch đầu xuất hiện trong vùng đọc ban đầu.
- App-style source scanner không có FAIL; WARN ở eyebrow và shadow có sẵn trong hệ thống theme được giữ. Chạy `probe`/`app` của skill trong phiên Playwright đã đăng nhập; standalone inspector không hỗ trợ luồng đăng nhập. Ảnh, phép đo, đối chiếu và manifest source ở `artifacts/fund-layout-before/` và `artifacts/fund-layout-after/`.

Không thay schema/công thức tài chính hoặc thao tác dữ liệu cloud. Production build trong runner là build local riêng; kết quả không xác minh deployment, Auth/RLS cloud hoặc thiết bị vật lý.

## Reset trên hosted Auth schema — 30/10/2026

Đã xác định bằng query catalog read-only trên database cấu hình (PostgreSQL 17.11): role financial_data_reset có EXECUTE auth.uid nhưng thiếu USAGE auth; reset SECURITY DEFINER gọi auth.uid ngay ở khai báo owner. Không đọc số liệu tài chính/owner của tài khoản, không gọi reset hoặc ghi schema/data cloud. Bằng chứng đã lược bỏ thông tin kết nối tại `artifacts/financial-reset-validation/cloud-auth-access-readonly.json`.

Đã thêm forward migration `202610300001_reset_owner_claims.sql`: helper SECURITY INVOKER đọc owner từ JWT context server, không cần Auth schema; sửa các policy/trigger/hàm của reset theo cùng identity. DDL chỉ cập nhật định nghĩa/quyền, không gọi xóa. Runtime/owner/RLS không được nới. File hỗ trợ chạy lại và bảo toàn quyền SET/CREATE/membership trước đó. API phân loại SQLSTATE 42501 thành RESET_PERMISSION_REQUIRED sau rollback; UI hiển thị dữ liệu chưa bị xóa và cho đóng, còn lỗi mất phản hồi tiếp tục giữ cùng request.

Kiểm chứng cuối:

- **91/91 PostgreSQL** qua trên 14.2 và 16.4. Test mới dựng Auth không cho custom role USAGE, admin NOSUPERUSER/NOINHERIT có USAGE nhưng không có GRANT OPTION Auth, schema public không cấp CREATE cho PUBLIC. Tái hiện lỗi trước sửa, apply repair hai lần, xác minh quyền/membership khôi phục, reset/retry bằng request cũ rồi import lại backup khớp. Test riêng thu hồi DELETE ở một bảng giữa luồng, xác nhận rollback cả các bảng đã xóa trước đó và thông báo lỗi quyền chắc chắn.
- **56/56 browser** qua trên Chromium desktop/mobile, Firefox, WebKit, chạy production Next.js và PostgreSQL 16.4/Auth double. Gồm luồng giữ nguyên dữ liệu khi lỗi quyền và đóng dialog; mất xác nhận vẫn retry đúng request; restore cùng tài khoản, tab cũ, vi/en, backup/layout/API guards.
- `npm run check` qua: **274/274 unit**, lint, format, architecture **276 files / 0 violations**, typecheck và build. `git diff --check` qua. Bản test cuối chỉ thêm mô phỏng hạn chế CREATE mặc định của PG14 để khớp hosted schema; không đổi code sản phẩm sau lượt browser/gates đã qua.

Log: `artifacts/financial-reset-validation/auth-access-{check,browser,postgres14,postgres16}.log`. Đã cập nhật README, backup, architecture, UX, deployment và troubleshooting. Catalog/landing/preview cố định/Help đã rà soát; phạm vi nghiệp vụ và dữ liệu minh họa không đổi nên giữ copy hiện tại. Việc áp dụng repair trên database đích vẫn cần SQL Editor/admin; chưa kiểm chứng reset dữ liệu thật hoặc thiết bị vật lý.

## Mục tiêu — 31/10/2026

Hoàn tất triển khai bắt đầu 30/10. Node 22.12.0; PostgreSQL cô lập do runner tạo, Auth double local; không dùng tài khoản thật, không ghi cloud. Các thay đổi chưa commit đã có của luồng reset/owner-claims được giữ và tích hợp.

- npm run check: PASS; lint, architecture (292 source files, 0 violations), format, 287/287 unit, typecheck và production build. Log: artifacts/goals-check-release.log.
- npm run test:db: 100/100 PASS trên trạng thái source cuối. Gồm phân bổ/khóa, nguồn cùng owner và FK chống xóa nguồn, Tiết kiệm/Đầu tư/Quỹ, V3 round-trip, reset và generation, replay sửa/hủy, retry và kiểm tra 26 biên nhận không nhân bản toàn bộ lịch sử. Log: artifacts/goals-db-release.log.
- Lượt trình duyệt cuối: 84/84 PASS, gồm goals.spec.ts, backup.spec.ts, reset.spec.ts; Chromium desktop/mobile, Firefox desktop và WebKit mobile. Riêng Goals 28/28; số 84 đã gồm 28, không cộng lại. Log: artifacts/goals-browser-release.log; traces/failures nếu có ở artifacts/goals-browser-release.
- Lượt tích hợp trước khi làm gọn payload biên nhận: 114/116 PASS với năm spec Goals/backup/reset/landing-language/status-badges. Hai ca status cũ còn đòi badge tại Tổng quan; thay bằng trang planned Tài khoản theo contract hiện tại, giữ Goals bằng mục tiêu thật trong fixture. Rerun toàn bộ bốn cấu hình của ca đó: 4/4 PASS (artifacts/goals-status-rerun.log). Các số này là lượt trước/focused, không phải một lượt 116/116 sạch trên source cuối. Landing và trình bày badge không đổi trong bước làm gọn biên nhận.
- Ảnh Goals: 320/768/1440px, năm theme, sáng/tối, cả bốn project. Ví dụ artifacts/goals-firefox-forest-light-1440.png và artifacts/goals-webkit-earth-dark-320.png. Dữ liệu giả do test tạo: Mua xe 40/100 triệu; thứ tự ưu tiên, tiến độ, số tiền, ngày và điều khiển được kiểm tra. Luồng còn bao gồm bỏ nháp, lỗi nguồn sau preview, mất phản hồi lưu, che tiền và vi/en.
- Design skill lint: 0 FAIL, 1 WARN về dấu gạch ngang. Các dấu này biểu diễn dữ liệu chưa có/không áp dụng, phù hợp quy tắc app; không dùng thay văn xuôi. Hướng Achromatic ledger, seed 1650097295, giữ palette/type/shell hiện tại; không thay thương hiệu.

Đã rà và cập nhật catalog, public summary và preview minh họa, Help Goals/Funds, README cùng tài liệu sản phẩm, dữ liệu, kiến trúc, UX, backup và deployment. Preview không gọi API tài chính tài khoản; không thêm Goals vào Tổng quan.

Giới hạn: chưa áp migration 202610300002_goals.sql hoặc triển khai cloud, chưa xác minh Supabase Auth/RLS thực qua triển khai này, không phải bằng chứng iPhone/Android vật lý. Kiểm thử RLS dùng PostgreSQL local và danh tính Auth double.

## Đầu tư: tài sản đang giữ và ví riêng — 02/11/2026

Source chuyển sang ví sở hữu riêng từng danh mục, tổng giá trị gồm tài sản và tiền chờ; lãi/lỗ chỉ trên phần tài sản còn giữ. Bỏ chỉ số đã bán/kết quả kỳ khỏi UI và CSV; cập nhật Help vi/en, catalog, landing preview, README, kiến trúc, UX và dữ liệu mẫu.

- `npm run check`: lint, architecture (293 source files, 0 vi phạm), Prettier, **297/297 unit**, typecheck và production build thành công.
- `npm run test:db`: **103/103** trên PostgreSQL local cô lập. Có kiểm tra mua/bán nguyên tử, nhiều ví, chống cộng trùng, giữ nguồn Mục tiêu độc lập, backup/restore quan hệ ví, từ chối backup Đầu tư cũ trước ghi, thay mock đúng owner, chặn liên kết Mục tiêu và rollback cả dữ liệu/trigger khi lỗi muộn.
- Browser trên production build local + PostgreSQL/Auth double: **112/112** (`investments.spec.ts`, `investment-dialogs.spec.ts`, `landing.spec.ts`, `help.spec.ts`), chia đều 28 ca trên Chromium desktop, Chromium mobile, Firefox và WebKit/iPhone mô phỏng. Chạy đầy đủ trên snapshot source sau các sửa cuối; không dùng kết quả các lượt đang sửa trước đó làm bằng chứng hoàn tất. Có luồng UI thực 10/7/3/8, ví bổ sung, bán hết/rút/mua lại, vi/en, 5 theme, sáng/tối, form hẹp, Privacy Mode, network retry, version/idempotency, Auth/Origin và public preview API-free.
- Trường hợp 10 triệu nạp, mua 7 triệu, định giá thành 8 triệu: ví còn 3 triệu, tổng 11 triệu, lãi 1 triệu. Bán hết về ví 12 triệu rồi rút 4 triệu: tổng 8 triệu, vốn/lãi lỗ bằng 0. Mua lại chỉ tính phần mới.
- Kiểm tra cloud chỉ đọc qua `expense_api`/RLS, xác nhận bộ Đầu tư cũ còn hiện hữu và không có liên kết Mục tiêu. Đã xuất snapshot sáu bảng và chuẩn bị SQL admin chỉ thay Đầu tư; **0 cloud writes**, chưa chạy SQL này hoặc deploy. Không dùng reset toàn tài khoản.

Log local nằm tại `artifacts/investments-current-holdings/`. Kiểm tra PostgreSQL/Auth double và trình duyệt mô phỏng không xác nhận Supabase Auth thật, deploy hay thiết bị vật lý. Giữ nguyên các kết quả có ngày trước đây ở phía trên.

## Quỹ an toàn: cột tiền và nút giao dịch — 02/11/2026

Đổi nút sửa/hủy sang icon 44×44px có tên trợ năng và tooltip `title` vi/en; cột thao tác desktop còn 96px, tiền và thao tác giữa dọc hàng. Responsive dùng chung cho danh sách ngoài trang và dialog cả ba quỹ; không đổi HTTP/schema hoặc dữ liệu tài khoản.

- Lint toàn repo, typecheck, Prettier các file source/test thay đổi và architecture check: PASS, 293 source files, 0 vi phạm kiến trúc. Sau khi bổ sung kiểm thử cuối, ESLint các file liên quan và `tsc --noEmit` tiếp tục PASS; `git diff --check` sạch.
- Unit tập trung: **27/27 PASS**, gồm `funds.test.ts`, `fund-review-data.test.ts`, `i18n.test.ts`.
- Lượt browser cuối: **72/72 PASS**, gồm 52 ca Funds (`funds.spec.ts`, `fund-review.spec.ts`) và 20 ca landing đa ngôn ngữ (`landing-language.spec.ts`), trên Chromium desktop/mobile, Firefox desktop, WebKit mobile mô phỏng. Chạy trên production build local với PostgreSQL cô lập/Auth double. Sáu file ứng dụng/ngôn ngữ thay đổi đã được đối chiếu byte với snapshot production được chạy; hash source/test lưu trong manifest.
- Hai ca layout vi/en được chạy ở cả bốn cấu hình, kiểm tra danh sách ngoài trang và dialog Emergency/Rainy Day/Sinking tại 320/390/768/1440px; thêm container 479/480/481/699/700/701px. Đo căn giữa dọc, mép phải tiền, hai nút cùng hàng, vùng bấm tối thiểu 44px và khoảng cách 8px; kiểm tra ghi chú dài, chuyển tiền, tiền 24 chữ số, bàn phím mở form sửa/hủy, sáng/tối, 125% cỡ chữ và che/hiện tiền.
- Bản trước sửa có lượt baseline desktop 1/1 PASS để lưu ảnh so sánh. Kết quả 72/72 phía trên là lượt cuối riêng, không cộng baseline hoặc các lượt focused vào tổng.
- Design lint chế độ app: 0 FAIL, 4 WARN từ ba selector eyebrow và một khai báo bóng thẻ đã có ngoài vùng sửa; giữ phong cách ứng dụng hiện tại. Ảnh element dài có thể chứa header/footer cố định; dùng ảnh để đối chiếu nội dung hàng và phép đo browser để xác nhận hình học, không coi chúng là bản xuất toàn màn hình.

Log build/browser, ảnh trước/sau, manifest và ghi chú review nằm tại `artifacts/fund-transactions-2026-11-02/`. Đã cập nhật đặc tả Funds, README, hướng UX, catalog và copy/Help preview vi/en; preview giữ số liệu cố định và không gọi API tài chính tài khoản. Không áp migration, không ghi cloud hoặc deploy; kiểm chứng này không đại diện Supabase Auth thật hay thiết bị vật lý.

## Bố cục nhóm nút toàn ứng dụng — 02/11/2026

Đã tái hiện trên production build local trước sửa: trạng thái trống Mục tiêu có khoảng cách mô tả/nút 0px và footer Hủy/Xem trước có khe 0px tại 320/390/768/1440px. Sau sửa, các ca hình học xác nhận lần lượt 16px và 12px; cặp icon trong cột Quỹ 96px giữ 8px. Xem [quy tắc và phạm vi](features/action-layout-2026-11-02.md).

- `npm run check` trên source cuối (`artifacts/action-layout-release-check.log`): lint, architecture (293 source files, 0 violations), format, **297/297 unit**, typecheck và production build đều qua. Sau cập nhật fixture browser, đã chạy lại lint, format và TypeScript, đều qua.
- `npm run test:db`: **103/103** trên PostgreSQL tạm riêng. Không dùng DATABASE_URL/cloud của tài khoản.
- Lượt tập trung được chấp nhận: **48/48** trên Chromium desktop và WebKit, gồm bảy ca bố cục mới cùng Backup, Dialogs, Expense feedback và Interface feedback. Log `artifacts/action-layout-fixtures.log`.
- Lượt hồi quy rộng `artifacts/action-layout-accepted.log`: **808 passed, 10 failed, 2 skipped** trong 820 ca được chọn. Hai skip là service worker trên Firefox/WebKit theo cấu hình sẵn có. Đây không phải full-clean pass: có timeout tạo context, race assertion đọc lưu Tổng quan, fixture thiếu chọn hũ, radio WebKit chưa chuyển ở lượt này, phép đo cuộn ghi cả bước chuẩn bị và một lỗi Help thực tại chữ 200% (tràn 31px, đã tái hiện riêng rồi giảm về 0px bằng giới hạn chiều rộng).
- Sau sửa Help/header và fixture/chờ lưu, lượt chọn lọc `artifacts/action-layout-final-rerun.log`: **63/64** qua bốn cấu hình. Ca còn lại là phép đo scroll reduced-motion Firefox; đã tách việc đưa liên kết vào viewport khỏi bằng chứng cuộn thực, giữ ngưỡng và kiểm tra đích. Lượt xác nhận sau đó `artifacts/action-layout-final-navigation.log`: **24/24** qua Chromium desktop/mobile, Firefox và WebKit, gồm menu/Hồ sơ, header/chữ lớn và reduced-motion. Không nới ngưỡng đo cuộn.
- Bộ bố cục mới trên source cuối `artifacts/action-layout-release-browser.log`: **28/28** qua cả bốn cấu hình, gồm ảnh mới ở desktop/mobile và các trang có dữ liệu. Đây là lượt clean riêng của bộ mới, không đổi tên lượt rộng 808/10/2 thành full-clean 820.
- Snapshot browser cuối có **376 file source/public**, đối chiếu 0 khác biệt với workspace; chi tiết tại `artifacts/action-layout-review/source-comparison.json`.
- Ca mới đo footer 1/2/3/4 nút, mô tả/nút, lỗi/thử lại/hồi phục, ưu tiên Quỹ, giữ bản nháp/focus, bàn phím (WebKit/macOS dùng Option-Tab cho nút), dữ liệu local có sẵn trên các trang, 320/390/768/1440px và 844×390, vi/en, năm theme, sáng/tối, chữ 125%; header/menu được đo thêm tại 200%.
- Đã xem ảnh render desktop/mobile và lưu đối chiếu tại `artifacts/action-layout-review/index.html`. Static design lint giới hạn ba file Modal/footer/action-layout: **0 FAIL, 0 WARN**, không phải audit mọi quy tắc hình ảnh của toàn sản phẩm.

Lượt thăm dò đầu phát hiện footer bỏ qua fragment, thiếu focus WebKit và giới hạn cột icon Quỹ; đã sửa source. Các lượt hồi quy rộng thăm dò dừng khi gặp fixture/selector cũ: ví Đầu tư không còn được tạo thiếu danh mục sở hữu, tên danh mục mẫu đã đổi, phân loại là danh sách compact và Mục tiêu đã implemented; preview có thêm tab và widget hũ Tổng quan cần bật chủ động. Đồng thời giữ nguyên test typography ngưỡng 16px và sửa CSS chung khi phát hiện ô ngày Đầu tư chỉ còn 14px. Chỉ cập nhật test theo contract/source hiện tại; không nới nghiệp vụ hoặc bỏ kiểm tra. Những lượt bị dừng hoặc test còn lỗi không được cộng vào lượt được chấp nhận ở trên.

Đã cập nhật README, kiến trúc, UX, đặc tả phản hồi/Mục tiêu/landing, catalog, copy landing và Help preview vi/en. Dữ liệu preview giữ cố định và không đọc API tài chính tài khoản. Không thay API/schema/migration và không ghi/reset cloud. Toàn bộ bằng chứng browser dùng production build tách riêng, PostgreSQL/Auth double local; không chứng minh Supabase cloud, gửi email thật, deployment hoặc thiết bị vật lý.

## Select dùng chung và bộ lọc Đầu tư — 02/11/2026

Đã tái hiện trước sửa trên production build local: select Đầu tư chỉ cao **27px** trong profile WebKit/iPhone tại viewport 1440px; Chrome khoảng 46px. Sau sửa, cả hai ô ngày và hai select cùng cao **46px** ở cỡ chữ chuẩn. Grid dùng 4/2/1 cột theo chiều rộng nội dung 900/560px, checkbox ở hàng riêng với nhãn bấm tối thiểu 44px. Quy tắc appearance/mũi tên/font dùng chung phủ các module và dialog, giữ native picker. Xem [đặc tả](features/select-controls-2026-11-02.md).

- `npm run check`: lint, architecture (**293 source files, 0 violations**), Prettier, **297/297 unit**, typecheck và production build đều PASS. Log: `artifacts/select-controls-release-check.log`. Sau chỉnh fixture cuối và thêm project WebKit desktop, ESLint/Prettier các file test/config cùng `tsc --noEmit` tiếp tục PASS.
- Lượt hồi quy cuối **104/104 PASS**: `select-controls.spec.ts`, `investments.spec.ts`, `investment-dialogs.spec.ts`, `usability.spec.ts`, `landing-language.spec.ts`; Chrome desktop/mobile, Firefox desktop và WebKit/iPhone mô phỏng. Log: `artifacts/select-controls-accepted.log`; ảnh/trace tại `artifacts/select-controls-accepted/`. Đây là một lượt sạch riêng, không cộng các lượt thăm dò.
- Lượt riêng **5/5 PASS** của `select-controls.spec.ts` trên project `webkit-desktop`, bật bằng `TEST_WEBKIT_DESKTOP=1`: không có user agent/touch/mobile emulation của iPhone. Log: `artifacts/select-controls-webkit-desktop.log`; ảnh tại thư mục cùng tên. Không gộp hai lượt thành một lượt 109 ca.
- Bộ mới đo chiều cao/căn hàng/khe checkbox ở 320/390/768/1440px và 844×390; container 559/560/561/899/900/901px; vi/en, năm theme, sáng/tối, chữ 125%/200%, forced colors, chuyển route và dialog. Luồng kiểm tra lọc ngày/ví/loại, giao dịch đã hủy, chọn native bằng type-ahead, nhãn/Space cho checkbox và read-back book không đổi sau lọc. Suite hiện có xác minh bản nháp, lỗi/disabled, preview/xác nhận, phiên bản, retry, nghiệp vụ ví/giá vốn, chọn Năm/Tháng, Auth và preview không đọc tài khoản.
- Tái hiện riêng chữ 200%/English tại 320px cho thấy tiêu đề “Investments” tràn 2px. Bổ sung ngắt từ cho tiêu đề dùng chung; kiểm tra lại không tràn. Không nới ngưỡng hình học.
- Hai snapshot browser cuối đều khớp **377 file source/public**, 0 khác biệt với workspace. Manifest: `artifacts/select-controls-review/manifest.json`. Đã xem ảnh Chrome và WebKit desktop/mobile, sáng/tối; trang đối chiếu: `artifacts/select-controls-review/index.html`.
- Design lint giới hạn CSS control, CSS/markup Đầu tư: **0 FAIL, 1 WARN** từ eyebrow đã có ngoài bộ lọc. Hai tam giác CSS tạo chevron là ngoại lệ hình học có chú thích; không thêm gradient cho bề mặt. Giữ palette, typography và phong cách hiện có.

Các lượt thăm dò trước đó có lỗi selector label/URL Hồ sơ, giả định nhầm lọc danh mục cha cho giao dịch nằm trong ví và thao tác mũi tên native popup trên macOS. Đã đối chiếu source/trace, sửa fixture theo dữ liệu hiện tại và dùng type-ahead native cho kiểm tra bàn phím; không đổi logic tài chính để làm test qua. Kết quả các lượt này giữ riêng tại `artifacts/select-controls-before.log`, `select-controls-after.log`, `select-controls-release.log`, `select-controls-functional.log`; không dùng làm bằng chứng lượt cuối.

Đã rà/cập nhật catalog, hai landing qua nội dung chung, Help preview vi/en, README, đặc tả Đầu tư, UX và kiến trúc. Preview giữ số liệu minh họa cố định. Các runner tạo PostgreSQL/Auth double riêng và production build tách biệt; không thay API/schema/migration, không ghi/reset cloud hoặc deploy. Bằng chứng WebKit local không đại diện Safari/thiết bị vật lý, Supabase Auth thật hoặc gửi email thật.

## Báo cáo chung — 02/11/2026

Đã triển khai `/reports` và hai GET API `/api/v1/reports`, `/api/v1/reports/details`, không thêm migration hoặc ghi tài chính. Tab Tổng hợp/Thu–chi/Tiết kiệm/Đầu tư/Quỹ an toàn dùng kỳ tháng/quý/năm; Mục tiêu luôn là tiến độ hiện tại. Năm cũ Chi tiêu đọc snapshot nếu đã chốt. So sánh kỳ chưa kết thúc với cả kỳ trước có nhãn rõ; không cộng các sổ thành tài sản ròng.

- `npm run check` trên source cuối: **PASS**, gồm ESLint, architecture **308 source files / 0 violations**, Prettier, **314/314 unit**, TypeScript và production build. Log `artifacts/reports-check-final.log`.
- `npm run test:db`: **107/107 PASS**, PostgreSQL local cô lập, runtime role/RLS. Bốn ca mới đối chiếu projection với sổ chuẩn qua mọi tab, kiểm owner khác, GET không khởi tạo sổ, source thiếu schema/savepoint và chi tiết stale sau đổi version/generation. Log `artifacts/reports-database.log`.
- Lượt browser cuối: **25/25 PASS** riêng, gồm **20 ca Báo cáo + 5 ca Help toàn bộ trang**, qua Chromium desktop/mobile, Firefox desktop, WebKit desktop và WebKit/iPhone mô phỏng. Log `artifacts/reports-browser-verified.log`.
- Bộ Báo cáo kiểm CSV bằng đúng response đang hiển thị, chi tiết chỉ đọc và focus trở về, URL/kỳ sau reload, tooltip bàn phím và che tiền, guest 401, bộ lọc sai 422/private-no-store, thiếu dữ liệu khác nguồn lỗi, stale detail, retry, đổi tab nhanh, tiến độ Mục tiêu hiện tại, sắp xếp phần trăm Quỹ đúng số, vi/en, năm theme và bố cục 390/768/1440px. Ảnh tại `artifacts/reports/screenshots/`, gồm ảnh riêng biểu đồ và viewport để tránh nhầm header cố định trong ảnh toàn trang dài.
- Lượt hồi quy rộng trước đó: **44/45 PASS**, gồm thêm ngôn ngữ/SSR, Help preview và phone preview công khai không gọi API tài chính. Một ca Help trên WebKit desktop báo lỗi native khi full navigation hủy RSC prefetch. Lượt xác nhận trước sửa fixture vẫn **24/25**, không gọi các lượt này là full-clean. Fixture cuối chờ network idle sau đăng nhập/đóng Help trước `page.goto`, giữ nguyên assertions và timeout; ca này qua trong lượt sạch 25/25 kể trên. Log cũ giữ tại `artifacts/reports-browser-final.log` và `artifacts/reports-browser-confirm.log`.
- Snapshot production dùng trong lượt browser cuối khớp **393 file source/public**, **0 khác biệt** với workspace. Manifest/hash: `artifacts/reports/source-comparison.json`. Không cộng các lượt snapshot/focused thành một lượt rộng 45/45.
- Unit mới kiểm kỳ trước qua năm/quý/năm nhuận, số vượt độ chính xác Number, số 0/chưa nhập/nguồn lỗi, thiếu định giá vàng và giá tương lai, định giá Đầu tư cũ, bán hết còn tiền chờ, snapshot Chi tiêu, góp hũ không phải thực chi, Quỹ trước khi bắt đầu theo dõi khác số 0, sửa/hủy trước lọc thời gian, ranh giới ngày Việt Nam, chuyển nội bộ, Mục tiêu hiện tại độc lập kỳ cũ, version/generation và CSV an toàn/bản dịch động.
- Hướng Achromatic ledger, seed **1459982955**; giữ shell/font/palette sản phẩm. Design source lint **0 FAIL / 3 WARN**: hai regex bóng là khai báo tắt bóng panel và đường viền inset của tab, không phải bóng trang trí; dấu gạch ngang dùng cho ô thiếu dữ liệu. Ảnh browser và phép đo overflow là bằng chứng màn hình có đăng nhập; không coi inspector chưa đăng nhập là nghiệm thu trang Báo cáo.

Đã rà/cập nhật catalog/menu, Help vi/en, hai landing qua nội dung chung và preview Báo cáo cố định, README, đặc tả Báo cáo, kiến trúc và UX. Preview tính chênh lệch từ 28.500.000 thu trừ 12.000.000 chi; không đọc API tài chính tài khoản. Giữ nguyên các thay đổi đã có trong workspace.

Tất cả bằng chứng trên là local, dùng PostgreSQL cô lập và Auth contract double. Không seed/reset/ghi dữ liệu cloud, không áp migration hoặc deploy; không chứng minh Supabase Auth/RLS cloud, gửi email thật hoặc thiết bị vật lý.

## Quote theo trang và kiểu chữ riêng — 02/11/2026

Đã thay bảy lời nhắn theo ngày bằng 200 câu tự viết Việt/Anh, tám nhóm bằng nhau, mỗi bản tối đa 35 từ và không emoji. Một lượt xáo trộn dùng hết kho trước khi lặp, tránh trùng ở ranh giới lượt. Chuyển pathname/reload đổi câu; thao tác trong trang và đổi ngôn ngữ/theme giữ ID. SessionStorage theo tab, dữ liệu hỏng/phiên bản cũ có phục hồi, chặn storage dùng bộ nhớ document. Bfcache đọc lại tiến độ mới nhất khi có storage, giữ bộ nhớ sẵn có khi storage bị chặn.

- `npm run check` cuối: **329/329 unit tests**, **312 source files / 0 architecture violations**; lint, Prettier, typecheck và production build PASS. Log `artifacts/quotes-check-final.log`. Fixture browser được lint lại sau điều chỉnh selector cuối, 0 warnings.
- Lượt browser cuối sạch: **120/120 PASS** gồm **30 ca quote, 65 ca Tổng quan, 25 ca landing/ngôn ngữ**, trên Chromium desktop/mobile, Firefox desktop, WebKit desktop và WebKit/iPhone mô phỏng. Log `artifacts/quotes-browser-final.log`; `.last-run.json` trong `artifacts/quotes-browser-final/` có `status: passed`, không failed tests.
- Các ca quote kiểm điều hướng thực qua mọi module (kể cả planned), profile, SPA Back/Forward và reload tiêu thụ đúng một câu; đổi ngôn ngữ/theme/privacy/query/hash, dialog và foreground giữ ID. Kiểm bố cục Tổng quan có/không peace, bố cục rỗng, xem thử/Hủy, tải chậm/lỗi/retry, không ghi layout để đặt câu và không hiện trùng.
- Câu dài nhất được đo ở **500 tổ hợp** qua năm profile: 5 theme × 2 mode × 2 locale × 5 chiều rộng (320/375/390/768/1440px). Chữ/caption đạt tương phản ít nhất 4.5:1; nội dung hiển thị đầy đủ, không tràn ngang. Có kiểm chữ phóng 125% và reduced motion. Không coi mô phỏng iPhone là kiểm thiết bị vật lý.
- Đã xem ảnh ứng dụng có đăng nhập ở desktop/tablet/mobile và widget quote riêng: `artifacts/quotes-review/`. Ảnh/test logs tự động tại `artifacts/quotes-browser-final/`. Snapshot browser cuối khớp **398 file src/public, 0 khác biệt**; manifest `artifacts/quotes-review/source-comparison.json`.
- Design direction **Pastel consumer, seed 1677430530**, giữ shell, Nunito UI và palette hiện có, chỉ tạo giọng serif nghiêng cho quote. Source design lint **0 FAIL / 0 WARN**. Inspector specimen tách riêng **0 FAIL / 3 WARN**: cream là theme sản phẩm sẵn có; khoảng trống và nhận định canvas thuộc fixture hai mẫu ngắn. Không dùng fixture này thay bằng chứng giao diện ứng dụng. Review tại `artifacts/quotes-review/design-review.md`.
- Lượt thăm dò trước: **114/120 PASS**, hai ca gặp native WebKit khi full navigation hủy RSC prefetch, bốn ca quote trên mobile do fixture đòi menu vẫn visible sau khi đã đóng. Đã đọc trace/error context, chờ prefetch trước full navigation và kiểm aria-current dù menu đóng, không lọc lỗi hoặc nới assertions sản phẩm. Rerun hai ca WebKit desktop **2/2 PASS** trên snapshot trước; sau đó build mới và chạy sạch 120/120 ở trên. Các log/thăm dò giữ riêng, không cộng gộp thành lượt sạch.

Đã rà/cập nhật catalog, Help vi/en, README, kiến trúc/UX, tài liệu theme/Tổng quan và đặc tả quote. Preview dùng chung cho landing khách/thành viên có một câu cố định, không thay khi chuyển tab hoặc reload và không tham gia session quote; caption giải thích rõ dữ liệu minh họa. Không thay API/schema/migration hay bố cục tài khoản đã lưu.

Tất cả kiểm chứng là local; browser dùng production build tách riêng, PostgreSQL cô lập và Auth contract double. Không ghi/reset dữ liệu cloud, không deploy hoặc gửi email thật. Các bằng chứng này không xác nhận Supabase Auth/RLS cloud hoặc thiết bị vật lý.

## Font quote cho tiếng Việt — 04/11/2026

Thay chuỗi Iowan/Palatino/Book Antiqua/Georgia theo hệ điều hành bằng Noto Serif được next/font tải và phục vụ cùng ứng dụng. Chỉ dùng italic 400 thật, preload latin/vietnamese, font-synthesis none; bỏ khoảng chữ âm và tăng line-height từ 1.5 lên 1.65. Áp dụng qua QuoteCard ở dải đầu trang, widget peace và preview cố định, giữ nền/theme/SVG và cơ chế đổi câu.

- Nguồn font: [metadata chính thức Google Fonts](https://raw.githubusercontent.com/google/fonts/main/ofl/notoserif/METADATA.pb) xác nhận italic, weight 400 và bộ vietnamese. API font đối chiếu với tài liệu Next.js trong bản đã cài trước khi sửa.
- `npm run check`: **329/329 unit tests**, **312 source files / 0 architecture violations**, lint/format/typecheck/production build PASS trên snapshot của lượt này. Log `artifacts/quote-font-check-2026-11-04.log`.
- Browser: **30/30 PASS**, sáu ca quote qua Chromium desktop/mobile, Firefox desktop, WebKit desktop và WebKit/iPhone mô phỏng. Log `artifacts/quote-font-browser-2026-11-04.log`; last-run có status passed và không failed tests. Giữ toàn bộ kiểm tra điều hướng, quote ID, placement, persistence và preview trước đây.
- Kiểm typography đã được nâng từ kiểm tên Georgia trong CSS sang tải font thật bằng document.fonts.load với đủ nội dung 200 cặp Việt/Anh: ít nhất hai face latin/vietnamese trả trạng thái loaded, style italic và family Noto Serif. Không chỉ suy luận từ font-family được khai báo.
- Kiểm đủ 500 tổ hợp theme/mode/locale/viewport như bộ quote trước; text/caption đạt tương phản 4.5:1, nội dung không cắt/tràn, cỡ chữ tối thiểu 18px. Có chữ phóng 125% và reduced motion. Đã xem ảnh mới ở 390/768/1440px và WebKit mobile; ảnh trong `artifacts/quote-font-browser-2026-11-04/`, bản chọn `artifacts/quote-font-vietnamese-2026-11-04.png`.
- Source design lint của card/CSS: 0 FAIL / 0 WARN. Không dùng lại inspector specimen font hệ thống cũ làm bằng chứng font mới.
- Đối chiếu 398 file src/public với production snapshot: các file quote khớp. Bốn file Settings thay đổi đồng thời sau lúc tạo snapshot (`settings.css`, `restore-status.tsx`, `workspace.tsx`, `messages/settings.ts`), nằm ngoài thay đổi quote; không coi lượt này là kiểm chứng tích hợp toàn bộ workspace mới nhất. Report `artifacts/quote-font-source-2026-11-04.json`.

Đã cập nhật README, đặc tả quote, kiến trúc/UX và tài liệu theme; rà catalog/copy landing không có mô tả font cần sửa, preview tự nhận font từ card chung. Các kiểm tra là local với PostgreSQL cô lập/Auth double; không deploy hoặc thay dữ liệu cloud, không kiểm thiết bị vật lý. Lịch sử kiểm chứng quote ngày 02/11 được giữ nguyên.

## Cài đặt: Help trước mô tả và trạng thái khôi phục — 04/11/2026

Đợt spacing trước còn sót nút **Điều kiện khôi phục** đứng trước mô tả. Đã tái hiện trên production local: phép đo đầu tiên vi/1440px/100% nhận **0px**, thay vì yêu cầu tối thiểu 15,5px; lượt baseline cố ý thất bại **1/1**. Sau sửa, tiêu đề/Help là một cụm có wrap, cách mô tả **16px**. Trạng thái từng module được ưu tiên; tổng bản ghi và sổ/lịch sử mở khi cần, có giải thích đây không phải số giao dịch. Xem [đặc tả và phạm vi rà](features/settings-restore-layout-2026-11-04.md).

- `npm run check`: **329/329 unit**, **312 source files / 0 architecture violations**, lint/format/typecheck/production build qua. Log `artifacts/settings-restore-check-2026-11-04.log`.
- Lượt hồi quy Settings/backup/reset: **72/72 browser** qua trên Chromium desktop/mobile, Firefox, WebKit/iPhone mô phỏng, PostgreSQL local cô lập và Auth double. Bao gồm kiểm UI mới, roundtrip backup/restore, reset/xác nhận/retry và ranh giới API hiện có. Log `artifacts/settings-restore-browser.log`, source snapshot `artifacts/browser-app-dcNj9Y`. Lượt này trước các cập nhật copy catalog/Help/landing cuối cùng; không coi là full regression của source cuối.
- Sau khi đồng bộ vi/en catalog/Help/FAQ hai landing: **28/28 browser** qua trên bốn cấu hình trên; gồm bốn ca Settings, Help của 12 trang, Help preview và landing không gọi API tài chính. Log `artifacts/settings-restore-final-browser.log`, build log `artifacts/settings-restore-final-browser-next.log`, snapshot `artifacts/browser-app-rFEKTw`.
- Các phép đo mới kiểm vi/en tại 1440/1100/768/390/320px, chữ 100%/200%, khoảng cách >=15,5px và nút >=44px; kiểm không tràn ngang, mở Help/Escape/trả focus, Enter mở module, chi tiết mặc định đóng, refresh giữ mục đang mở, trạng thái trống và hệ thống chưa sẵn sàng độc lập. Ảnh desktop/mobile cùng chi tiết khi mở đã được xem; ảnh trước/sau và trang đối chiếu tại `artifacts/settings-restore-review/`.
- **11/11 file source** của Cài đặt và product copy khớp snapshot của lượt 28 ca tại thời điểm đối chiếu; báo cáo hash `artifacts/settings-restore-review/source-comparison-28-tests.json`. Workspace có thay đổi editor dùng chung từ công việc khác sau snapshot; các thay đổi đó nằm ngoài lượt kiểm chứng này. Không khẳng định toàn bộ workspace hiện tại có một full regression sạch.

Đã cập nhật README, kiến trúc, UX, backup, Help, landing, checklist feedback/action layout; giữ lịch sử kiểm chứng trước. Preview công khai không có Cài đặt/khôi phục nên giữ nguyên dữ liệu minh họa, không thêm thao tác giả hay nguồn API tài khoản. Không đổi API/schema/migration, áp migration, ghi cloud hoặc deploy. Auth double và mobile mô phỏng không chứng minh Supabase Auth/RLS cloud hay thiết bị vật lý.

Lượt bổ sung sau đó chỉ đổi cách chụp ảnh trong test: cuộn tức thời về đầu trang trước full-page screenshot để header cố định không nằm giữa ảnh WebKit. Hai ca hình học/nội dung chạy lại **8/8** trên bốn cấu hình; log `artifacts/settings-restore-screenshot-browser.log`, snapshot `artifacts/browser-app-0G8rZE`. Lint/format của test qua. Lượt này đồng thời nhận source sắp xếp lại các section Cài đặt từ công việc khác; giữ nguyên thay đổi đó. **11/11** file Cài đặt/copy khớp snapshot mới tại thời điểm đối chiếu, hash trong `artifacts/settings-restore-review/final-source-comparison.json`. Trang ảnh trước/sau giữ cặp ảnh của lượt 28 ca; ảnh kiểm chứng WebKit mới lưu riêng `verification-webkit-390.png`. Đây là focused rerun, không thay thế suite backup/reset hoặc kiểm chứng tích hợp các thay đổi đồng thời khác.

## Tối ưu tải dữ liệu và phản hồi sau lưu — 04/11/2026

Đã triển khai theo [đặc tả hiệu năng](features/performance-2026-11-04.md): cookie API tự xác thực/refresh tại handler; sáu sổ dùng projection, GET/preview đọc snapshot không lấy advisory write lock; command tùy chọn `return=view` trả view/generation sau commit mà không lưu vào receipt. Workspace bỏ GET tải lại trong luồng lưu thông thường, chặn response đọc cũ và giữ ngữ cảnh. Báo cáo tải chi tiết theo metric, giữ vector version toàn bộ nguồn; Tiết kiệm/Đầu tư memoize và chỉ tính báo cáo khi cần. Cài đặt dùng foreground controller chung. `FINANCIAL_TIMING` mặc định tắt, bật để đo các pha/count mà không log dữ liệu tài chính.

- `npm run check`: **335/335 unit**, **321 source files / 0 architecture violations**, lint/format/typecheck/production build PASS; `artifacts/performance/check.log`. Sau thêm ca browser late-GET, tsc/lint/format của test và component menu được kiểm lại và PASS. Không thêm package hoặc migration.
- PostgreSQL cuối: **114/114 PASS**, 18 files; `artifacts/performance/postgres-final.log`. Test mới đối chiếu view/receipt của cả sáu module, tùy chọn năm/ngày lịch sử, retry cũ sau lần ghi mới, RLS, snapshot đồng nhất book/generation khi đổi đồng thời, đọc không chờ khóa ghi. Toàn bộ tab báo cáo qua tháng/quý/năm đối chiếu summary và chi tiết hai trang với builder chuẩn; đổi nguồn khác/schema/generation vẫn bị phát hiện. Các module lỗi giữ đường dựng chuẩn và nhận biết phục hồi.
- Fixture cùng mốc 04/11/2026: SQL Chi tiêu **14 → 7**, Thu nhập **12 → 7**, Tiết kiệm **13 → 7**, Đầu tư **12 → 7**, Quỹ **22 → 9**, Mục tiêu **34 → 12**. Luồng Mục tiêu preview + save + cập nhật màn hình **108 → 36**, gồm 13 preview và 23 save kèm view, **2 request**. SQL gồm transaction/RLS/generation/khóa. Baseline là audit trước tối ưu; evidence mới `artifacts/performance/database.json`, `goal-save.json`. Duration từng sample local chỉ phục vụ chẩn đoán; các runner build/browser chạy đồng thời nên không dùng chúng làm benchmark latency hoặc p95.
- Hồi quy browser sạch: **96/96 PASS**, Chromium desktop/mobile, Firefox desktop và WebKit/iPhone mô phỏng; `artifacts/performance/browser-final.log`, output `artifacts/performance/browser-final/`. Bao gồm sáu sổ, CSV/chi tiết Báo cáo, lost-response retry, conflict, backup/restore, reset và nháp tab khác, foreground failures, một Auth user lookup/API cookie, refresh cookie hết hạn, phiên bị thu hồi, lưu chỉ preview/command và menu mobile.
- Auth/landing/Help/i18n: **20/20 PASS** trên cùng bốn cấu hình; `artifacts/performance/browser-public.log`, output `browser-public/`. Xác nhận từng trang vẫn yêu cầu page access, Auth gián đoạn không làm mất phiên, preview không gọi tài chính và English bao phủ workspace/Help/public home.
- Bổ sung race độc lập: **4/4 PASS** trên bốn cấu hình; `artifacts/performance/browser-race.log`, output `browser-race/`. Giữ một GET nền cũ, lưu từ bản nháp thành công rồi mới trả GET cũ; màn hình giữ view đã commit. Đây là lượt bổ sung, không cộng thành một suite chạy sạch duy nhất 120 ca.
- **408/408 file src/public, 0 khác biệt** giữa workspace cuối và từng production snapshot của ba lượt browser. Manifest `artifacts/performance/source-comparison.json` và `source-final.json`, `source-public.json`, `source-race.json`; snapshot hồi quy `artifacts/browser-app-FaInrI`.

Các lượt thăm dò được giữ riêng: lần browser đầu **11/12**, ca đếm Auth Firefox bị lẫn route prefetch; đổi sang identity probe API riêng. Lượt hồi quy trước sửa fixture/menu **84/92**: bốn waitForResponse reset còn so URL không có query, hai filter mobile chưa mở trong fixture, hai nút Tải lại lệch viewport. Đã đọc error context/trace/screenshot; cập nhật predicate theo pathname và mở bộ lọc như người dùng; sửa component menu chung để giới hạn theo viewport. Không force click hoặc giảm kiểm tra tiền/nháp. Logs `browser-auth-exploratory.log`, `browser-exploratory.log`; artefact thăm dò ở `artifacts/browser/`. PostgreSQL thăm dò phát hiện thứ tự book trả từ bộ nhớ khác dữ liệu persisted: view sau ghi nay được đọc bằng một projection trong cùng transaction; log `postgres-exploratory.log`.

Menu chung được kiểm tại 320/390px ở Tiết kiệm, Đầu tư và Báo cáo; giữ Escape, focus và thao tác tải lại. Đã xem ảnh sau sửa `artifacts/performance/menu-after-320.png` và đối chiếu ảnh lỗi trước; bounds tại 320px là x=20, width=280, tại 390px là x=20, width=290 (`menu-review.json`). Áp dụng checklist viewport/touch/focus của ui-ux-pro-max, giữ token/theme hiện có.

Đã rà/cập nhật catalog, copy vi/en hai landing, Help preview cố định, README, kiến trúc, UX, deployment và các tài liệu module liên quan. Giữ lịch sử kiểm chứng cũ và các thay đổi workspace có trước. Các bằng chứng trên là production build **local**, PostgreSQL cô lập và Supabase Auth contract double; không chứng minh Supabase Auth/RLS cloud, tốc độ hosting hoặc thiết bị vật lý. Không ghi/migrate/reset cloud hay deploy trong đợt triển khai này.

## Giữ mạch thao tác và bố cục làm việc — 04/11/2026

Thực hiện [thiết kế đã thống nhất](features/workspace-comfort-2026-11-04.md): giữ theme/quote đầy đủ, thu gọn đầu trang, bảo vệ nháp ở bốn editor còn thiếu, nhớ trạng thái xem theo owner trong phiên, menu chia nhóm, Cài đặt đổi thứ tự, bộ lọc/thao tác phụ trên mobile và ledger Quỹ 10 dòng/trang. Báo cáo đặt trạng thái/cảnh báo gần chỉ số, nguồn trống có liên kết để bắt đầu. Popup phụ giữ đủ khoảng ngang khi đổi ngôn ngữ/khung nhìn và trả focus về nút mở khi đóng dialog.

### Kết quả cuối và nguồn bằng chứng

- `npm run check` đạt: lint, kiểm tra kiến trúc **321 tệp / 0 vi phạm**, format, **335/335 unit**, typecheck và production build. Log cuối: `artifacts/ux-implementation-2026-11-04/check-final.log`.
- `npm run test:db` đạt **114/114** trong **18** tệp trên PostgreSQL riêng do runner tạo. Log: `artifacts/ux-implementation-2026-11-04/database.log`.
- Bộ production desktop/mobile đạt **68/68**: `workspace-comfort`, `quotes`, `overview`, `reports`, `usability`, `illustrated-headings`. Bao gồm lưu bằng giao diện, nháp, lịch sử điều hướng, bố cục Tổng quan đã lưu 0/2/8 widget, preview cố định không gọi API tài chính, năm theme, Việt/Anh, 320/390/768/1440px và chữ phóng 200% trong các ca tương ứng. Báo cáo: `results-release.json`, ảnh/trace trong `browser-release/` dưới thư mục artifact của đợt này.
- Vòng Firefox/WebKit có **9/10 đạt**, một ca WebKit báo lỗi khi phép đo đổi viewport rồi điều hướng toàn bộ document, làm hủy lượt RSC prefetch vừa xuất hiện. Trace xác định lỗi ở thời điểm điều hướng, không phải lỗi lưu/đọc số tiền. Chỉ sửa phép chờ: theo dõi request thực sự đã kết thúc và một khoảng yên mới thay vì tái dùng load-state networkidle đã đạt trước đó; giữ nguyên kiểm tra pageerror, không chặn request hay bỏ qua lỗi. Chạy lại đúng ca trên WebKit đạt **1/1**. Báo cáo giữ riêng: `results-engines.json` và `results-webkit-final.json`.
- Kiểm tra bổ sung popup trên source mới nhất đạt **4/4**, gồm Chromium desktop/mobile, Firefox và WebKit; kiểm tra Tiết kiệm/Đầu tư/Báo cáo, Việt/Anh, 320/390/768px, bounds và Escape/focus. Báo cáo: `results-menus.json`; ảnh ở `artifacts/workspace-comfort/`.
- Các lượt cuối tạo **82 ca riêng biệt đã đạt** theo các suite và rerun nêu trên; đây không phải một lần chạy sạch 82/82 duy nhất. Các lượt đầu còn lỗi selector do disclosure lồng nhau và thao tác phụ mới đã được giữ trong artifact, rồi cập nhật test để đi qua đúng điều khiển đang hiển thị.

Các báo cáo JSON/log nằm trong `artifacts/ux-implementation-2026-11-04/`. `source-final.json` và `snapshot-final.json` ghi dấu source cùng đối chiếu snapshot. Ảnh/geometry ban đầu ở `artifacts/ux-audit-2026-11-04/`; một bản đo sau đợt bố cục tại 390×844 đưa khối số Chi tiêu/Tiết kiệm/Báo cáo từ khoảng y=995/1003/1230px lên khoảng y=556/648/663px. Vị trí thay đổi theo câu quote, ngôn ngữ và dữ liệu; đây không phải cam kết pixel cho mọi trạng thái.

### Phạm vi và giới hạn

Nguồn kiểm chứng là production build riêng, PostgreSQL local, Auth double và browser emulation. Các thay đổi backend song song trong workspace được giữ; đối chiếu snapshot cuối tách khỏi bằng chứng audit cũ. Không triển khai cloud, không ghi dữ liệu tài chính tài khoản thật, không reset dữ liệu và không xác nhận RLS/Auth cloud từ kết quả này. Chưa kiểm chứng bàn phím iOS/Android, thanh địa chỉ và vùng an toàn trên thiết bị vật lý. Catalog, Help, FAQ hai landing, preview minh họa, README và tài liệu feature/kiến trúc/UX đã được đối chiếu cùng thay đổi; preview giữ số liệu cố định.

## Dialog làm trống dữ liệu tài chính — 04/11/2026

Email đích có khối riêng; phạm vi xóa/số bản ghi/thông tin giữ lại được chia nhóm. Tiến trình hai bước luôn hiện trên cùng vùng cuộn, tự chuyển bước và focus tiêu đề sau khi tạo backup. Footer bước 1 tải JSON, bước 2 mới hiện nút xóa; checkbox đã lưu và cụm xác nhận vẫn bắt buộc. Input một dòng có border/nền/padding/focus riêng. Cảnh báo bao gồm mọi phân hệ, kể cả Mục tiêu.

- **52/52 browser đạt trong một lượt chạy sạch cuối**: `reset.spec.ts` và `settings-restore-layout.spec.ts`, mỗi bộ trên Chromium desktop/mobile, Firefox và WebKit/iPhone giả lập. Đã kiểm năm theme × sáng/tối, email dài, 320/390px, màn hình ngang 844×390, chữ phóng 200%, focus và cuộn. Input chưa focus đạt tương phản border ≥3:1, chữ ≥4.5:1; chiều cao ≥44px, chữ ≥16px và outline focus ≥3px.
- Luồng backup lỗi, tải lại JSON, checkbox/cụm xác nhận, tạo backup mới, hết hạn, dữ liệu thay đổi, lỗi quyền, reset/restore và retry cùng request khi mất phản hồi đều qua. Các bài API trong bộ browser chạy trên dữ liệu tổng hợp local.
- **16/16 Help/i18n** trên source cuối qua. Lint/Prettier cho phạm vi thay đổi, typecheck, kiểm tra kiến trúc **324 source / 0 vi phạm**, `git diff --check` và production build riêng đều qua. Không chạy lại toàn bộ unit hoặc suite database độc lập cho thay đổi giao diện này.
- Log cuối: `artifacts/reset-dialog-verified.log`, `artifacts/reset-dialog-verified-build.log`; ảnh trong `artifacts/reset-dialog-verified/`. `artifacts/reset-dialog-source-manifest.json` ghi hash của hai bộ browser và xác nhận năm file sản phẩm khớp snapshot đã build. Các lượt trước phát hiện kỳ vọng bản dịch cũ modules/sections và khoảng cuộn cắt input trên Chromium landscape; đã đối chiếu ảnh/trace rồi sửa và chạy lại đủ ma trận, không bỏ assertion.

Đã cập nhật README, backup, UX và Help Việt/Anh; đối chiếu catalog, cả hai landing và preview cố định, giữ copy năng lực/dữ liệu minh họa vì phạm vi chức năng không đổi. Chi tiết ở [đặc tả dialog](features/settings-reset-dialog-2026-11-04.md). Kiểm chứng dùng PostgreSQL cô lập/Auth double/production snapshot, không ghi/reset tài khoản thật, không migrate/deploy và không chứng minh Auth/RLS cloud hay thiết bị vật lý. Các thay đổi khác trong workspace được giữ nguyên.

## Khoảng cách workspace — 04/11/2026

Đã sửa khoảng cách 0px giữa thống kê và bộ lọc Chi tiêu, lề cộng trùng ở các trang grid, khoảng cách chú thích/nút giải thích với bảng và biểu đồ, thứ bậc chữ thống kê Chi tiêu/Thu nhập và trigger mobile hiện thừa trên desktop.

- **15/15 browser đạt trong một lượt chạy sạch cuối**: `workspace-spacing.spec.ts` trên Chromium desktop/mobile, Firefox, WebKit desktop và WebKit/iPhone giả lập; 2,2 phút. Bộ lọc Chi tiêu/Tiết kiệm/Đầu tư được đo khi thu gọn, mở, đang lọc và đặt lại. Chi tiêu kiểm ở 320/390/768/1440px, sáng/tối; số tiền rõ hơn nhãn, không tràn ngang/cắt nội dung.
- Rà 11 trang: Tổng quan, Thu nhập, Chi tiêu, Tiết kiệm, Đầu tư, Quỹ an toàn, Mục tiêu, Báo cáo, Cài đặt, Tài khoản dự kiến và Hồ sơ. Đã xem ảnh render desktop/tablet/mobile, kiểm khoảng cách nội dung và trigger responsive.
- ESLint/Prettier phạm vi thay đổi, `git diff --check`, production build kèm TypeScript và kiến trúc **324 source / 0 vi phạm** đạt. Không chạy lại toàn bộ unit/database suite cho thay đổi CSS này.
- Log: `artifacts/spacing-verified-tests.log`, `artifacts/spacing-verified-next.log`; ảnh: `artifacts/workspace-spacing/`; manifest `artifacts/spacing-source-manifest.json` xác nhận hai file CSS sản phẩm khớp production snapshot `browser-app-NS8GkC`.
- Lượt trước đạt 14/15: Firefox trả khoảng cách 16px thành 15.999969px; đã đối chiếu lỗi/ảnh và cho phép sai số hình học 0,1px. Một lượt trung gian dừng để đưa sửa trigger desktop vào snapshot cuối; không tính lượt đó là bằng chứng hoàn tất.

Đã cập nhật README, kiến trúc, UX và [đặc tả spacing](features/workspace-spacing-2026-11-04.md); đối chiếu catalog, cả hai landing và preview dữ liệu cố định. Kiểm chứng dùng PostgreSQL cô lập/Auth double/production snapshot, không ghi tài khoản thật, không deploy và không chứng minh cloud hoặc thiết bị vật lý. Các thay đổi khác diễn ra trong workspace được giữ nguyên; bằng chứng trên thuộc snapshot và phạm vi spacing đã nêu.

## Bố cục minh họa landing — 05/11/2026

Đưa tên module và thứ tự nội dung về sát workspace, bỏ các đoạn giải thích dài dưới sidebar, dùng nền/border rõ cho năm thẻ Tổng quan, đưa che tiền lên chrome và thêm Mở sang từng tab mẫu. Menu lấy chung thứ tự từ `navigationModules`; nút Mở có tên truy cập chứa hành động + tên sổ Việt/Anh.

- **35/35 browser đạt trong một lượt sạch cuối, 2,2 phút**: các ca chọn từ `landing`, `landing-refinement`, `landing-language` trên Chromium desktop/mobile, Firefox, WebKit desktop và WebKit/iPhone giả lập. Bao gồm bố cục khách/thành viên Water/Dark ở 1440/768/390px, khung điện thoại 320/390/600px, cuộn đến cuối, che tiền độc lập, focus khi Mở sổ, chuyển tab bàn phím, Việt/Anh và không JavaScript. Các ca public xác nhận không gọi API tài chính.
- Production build riêng kèm TypeScript đạt; ESLint/Prettier phạm vi thay đổi và kiến trúc **324 source / 0 vi phạm** đạt. Không chạy lại toàn bộ unit/database suite cho tinh chỉnh preview này.
- Log cuối: `artifacts/preview-layout-final-tests.log`, `artifacts/preview-layout-final-next.log`, `artifacts/preview-layout-static.log`. Ảnh: `artifacts/preview-layout-final/`; ảnh đối chiếu Water/Dark: `artifacts/landing-preview-water-dark-1440.png` và `artifacts/landing-preview-water-dark-390.png`.
- Manifest `artifacts/preview-layout-source-manifest.json` xác nhận sáu tệp sản phẩm khớp production snapshot `browser-app-mcnT3h`. Lượt đầu phát hiện ngưỡng chiều cao test desktop áp nhầm tablet (1013px so với 1000px); đã xem trace/ảnh, giới hạn tablet riêng và chạy lại sạch trên source cuối. Không tính các lượt trước thành kết quả cuối.

Đã cập nhật README, UX, đặc tả landing/Tổng quan và copy hai landing vi/en; rà catalog, giữ tên/scope/trạng thái triển khai hiện có. Dữ liệu mẫu cố định; kiểm chứng dùng PostgreSQL cô lập và Auth double, không dùng dữ liệu tài chính tài khoản thật, không migrate/deploy và không chứng minh cloud/thiết bị vật lý.

## Nội dung cho người dùng phổ thông — tổng hợp 05/11/2026

Triển khai [bảng đối chiếu nội dung và tác vụ](features/friendly-content-2026-11-04.md): tên gọi Việt/Anh gần gũi, hướng dẫn bắt đầu/đọc số liệu tại chỗ, Help mở đầu bằng mục đích rồi các bước và ý nghĩa số liệu, trạng thái trống có hành động cụ thể, Tổng quan ưu tiên số liệu và việc tiếp theo. Giữ các nghiệp vụ, ID, bố cục đã lưu, bản nháp và bước xác nhận ghi tiền.

### Kết quả và nguồn bằng chứng

- `npm run check` đạt: lint, kiến trúc **324 tệp / 0 vi phạm**, Prettier, **336/336 unit**, typecheck và production build. Log: `artifacts/friendly-content-2026-11-04/check-complete.log`.
- Lượt browser chính có **242/244 đạt**, trên Chromium desktop/mobile, Firefox và WebKit/iPhone giả lập; kết quả ở `results.json`, log `regression.log`. Hai ca desktop dùng selector cũ: lọc quỹ chưa mở phần mở rộng và nút xuất còn tên Export CSV. Đã sửa test đi qua đúng điều khiển, cập nhật tên quỹ trong kỳ vọng báo cáo; chạy lại hai ca trên bốn cấu hình đạt **8/8**, ở `focused-results.json` và `focused.log`.
- Kiểm tra bổ sung trạng thái Chi tiêu trống đạt **4/4**: phân biệt chưa có hũ với không có kết quả lọc; đặt lại bộ lọc không ghi dữ liệu; tạo hũ mở đúng biểu mẫu. Kết quả cuối: `empty-verified-results.json`, `empty-verified.log`. Các lượt xây dựng test trước đó dùng sai locator cho select có nhãn bọc option; đã sửa dùng role/name và giữ các artifact cũ, không tính chúng là lượt đạt.
- Sau khi hoàn thiện phần mở đầu Help, chạy lại các ca người mới, Help lồng trong hai biểu mẫu, màn hình hẹp/phóng chữ và toàn bộ nội dung English trên bốn cấu hình: **16/16**, ở `help-final-results.json`, `help-final.log`.
- **248 tình huống riêng biệt có kết quả cuối đạt** khi hợp nhất các lượt trên theo file, tên ca và cấu hình trình duyệt. Đây **không phải một lượt sạch 248/248 trên một snapshot duy nhất**. `verification-summary.json` ghi từng kết quả cuối cùng và lượt nguồn; không còn tình huống chưa được chạy lại đạt trong tập này.

Các đường dẫn artifact ở trên thuộc `artifacts/friendly-content-2026-11-04/`. Ảnh mặc định và mở hướng dẫn ở 390/768/1440px, năm theme tối, ẩn tiền và phóng chữ nằm theo thư mục từng cấu hình. Đã xem ảnh thực tế, kiểm tràn ngang, nháp/focus, bản dịch và bố cục Tổng quan 0/2/8 thẻ; không hạ ngưỡng hình học hoặc bỏ kiểm tra lỗi để làm xanh bộ test.

### Snapshot và giới hạn

`source-manifest.json` ghi đối chiếu source ở thời điểm lượt chính; `source-final-manifest.json` đối chiếu toàn bộ source với snapshot Help cuối `browser-app-vEGeqf`. Khi tổng hợp, bốn file landing/preview đã có thay đổi song song sau snapshot: `marketing-landing.tsx`, `product-preview.tsx`, `themed-landing.tsx` và `i18n/messages/landing.ts`. Chúng được giữ nguyên; bằng chứng hồi quy nêu trên không xác nhận các thay đổi landing mới đó. Các file source còn lại khớp snapshot Help cuối tại thời điểm đối chiếu.

Đã rà/cập nhật catalog, landing và preview minh họa, README, Help cùng tài liệu chức năng/kiến trúc/UX trong đợt nội dung này. Preview dùng dữ liệu cố định và không đọc API tài chính. Các thay đổi song song về reset, spacing và landing giữ báo cáo riêng, không cộng vào kết quả của đợt nội dung.

Kiểm chứng sử dụng production snapshot, PostgreSQL cô lập, Auth contract double và browser emulation. Không chạy migration/deploy, không ghi hoặc reset dữ liệu tài khoản thật. Chưa chứng minh Supabase Auth/RLS cloud, thiết bị vật lý hoặc mức độ dễ dùng qua nghiên cứu với khách hàng thực.

## Bố cục Mục tiêu — 05/11/2026

Phạm vi: bộ lọc/thẻ, tiến độ/kế hoạch, nguồn/giao dịch/lịch sử, form/xem trước và hộp sắp xếp nhiều mục. Giữ API/schema/tiền, bản nháp, năm theme, Việt/Anh và dữ liệu review đang có. Catalog, Help, landing/preview, README, kiến trúc và tài liệu UX/Goals được rà soát/cập nhật cùng thay đổi. Xem [đặc tả và ảnh](features/goals-layout-2026-11-05.md).

- `npm run check`: lint, architecture (326 source files, 0 violations), format, **338/338 unit tests**, typecheck và production build đạt. Log: `artifacts/goals-layout-verified-check.log`.
- `npm run test:db`: **116/116**, 18 file, trên PostgreSQL local tách biệt; log `artifacts/goals-layout-db.log`.
- Browser liên quan: **195/195**, 11 phút, một lượt sạch trên production snapshot cuối; gồm Goals, review data, action-layout, Help, landing-refinement và landing trên Chromium desktop/mobile, Firefox desktop, WebKit desktop và WebKit iPhone. Bao phủ 320/390/768/1440px, năm theme sáng/tối, Việt/Anh, bố cục footer với chữ lớn và giảm chuyển động; điều kiện/xung đột/lưu lại được kiểm tra qua API local. Log: `artifacts/goals-layout-verified.log`, build: `artifacts/goals-layout-verified-next.log`.
- Trước thay đổi: `goal-review-data.spec.ts --project=desktop` đạt 1/1; ảnh giữ trong `artifacts/goals-layout-2026-11-05/before/`.
- Probe/judge thiết kế chạy trong phiên Playwright đã đăng nhập vào Auth double: 18 lượt đo, bốn bề mặt × 1440/768/390/320px và hai trường hợp English ở 320px (tiền 24 chữ số/tên dài, che tiền, reduced motion). Không có FAIL sau những ngoại lệ giữ nguyên thiết kế chung đã nêu trong đặc tả; bốn WARN cùng chỉ nhãn sidebar “KHÔNG GIAN CÁ NHÂN” ở desktop. Không tràn ngang; bàn phím chuyển tab và Home, che tiền được kiểm tra trực tiếp. Báo cáo/ảnh: `artifacts/goals-layout-2026-11-05/inspection/`.
- `source-manifest.json` ghi 509 file source/test/script/config; `snapshot-comparison.json` đối chiếu 365 file trong `src/` với bản production dùng cho browser: 0 khác biệt. Không đưa `.env.local`, cookie hoặc dữ liệu tài khoản thật vào bằng chứng.

Các log `goals-layout-browsers.log` và `goals-layout-final.log` thuộc lượt bị dừng để điều chỉnh bố cục; không dùng làm kết quả tổng cuối. Lượt đầu phát hiện khoảng cách empty state 10px (đã chỉnh 16px) và selector Quỹ dùng tên cũ (đã đối chiếu DOM và sửa test). Không sửa quy tắc tài chính để làm test qua.

Giới hạn: browser dùng PostgreSQL local, Auth double, production snapshot và giả lập thiết bị; không chứng minh Auth/RLS cloud, gửi email thật, triển khai Vercel hoặc thiết bị vật lý. Không chạy import/reset/migration cloud hay đổi dữ liệu review của tài khoản.

## Căn giữa nút trạng thái Chi tiêu trống — 05/11/2026

- CSS căn giữa lưới và hàng hành động bên trong `.expense-empty`, gồm thêm hũ và đặt lại bộ lọc. Không thay đổi nghiệp vụ/dữ liệu.
- Production build qua runner PostgreSQL/Auth double cục bộ: `friendly-empty.spec.ts` đạt **2/2** trên Chromium desktop/mobile; phân biệt chưa có dữ liệu và lọc rỗng, reset không ghi dữ liệu, nút thêm hũ mở đúng dialog. Build log: `artifacts/browser-next.log` (tệp dùng chung, có thể bị thay ở lượt sau).
- Probe component riêng trên Firefox dùng markup tương ứng `EmptyState` và hai stylesheet thực tế (expenses/friendly-content), với font/token mô phỏng: 320/390/768/1440/2048px, sai lệch tâm nút <0.02px, cao 44px, không tràn ngang. Đã xem ảnh `artifacts/expense-empty-centered.png`. Đây là bằng chứng căn hàng của component, không phải ảnh toàn ứng dụng hay kiểm chứng theme đầy đủ.
- Prettier CSS và `git diff --check` đạt. Không chạy lại toàn bộ unit/database suite cho thay đổi CSS này. Đã rà catalog, landing/preview và hợp đồng UX/kiến trúc; cập nhật README và tài liệu nội dung. Không deploy hay kiểm chứng thiết bị vật lý/cloud.

## Căn giữa nút trạng thái Đầu tư trống — 05/11/2026

- Hai quy tắc CSS giới hạn trong `.investment-empty` căn giữa lưới nội dung và hàng nút “Tạo danh mục đầu tiên”.
- Probe component render trực tiếp `Garden` và `EmptyState` hiện hành bằng React server rendering, dùng CSS thực tế (globals, expenses, zen, experience và các import, visual-themes, investments), font mặc định của môi trường thay cho Nunito được Next tải. **30/30** tổ hợp đạt trên Chromium/Firefox/WebKit × 320/390/768/1440/2048px × sáng/tối, với theme Water như ảnh phản hồi. Sai lệch tâm lớn nhất <0.001px, cao tối thiểu 44px, nút dưới mô tả, không tràn ngang.
- Đã xem ảnh component desktop/mobile: `artifacts/investment-empty-1440.png`, `artifacts/investment-empty-390.png`. Kết quả: `artifacts/investment-empty-results.json`; script: `artifacts/investment-empty-probe.mjs` và `artifacts/investment-empty-loader.mjs`.
- Prettier CSS và `git diff --check` đạt. Đã rà catalog/landing/preview và hợp đồng UX/kiến trúc, cập nhật README, tài liệu Đầu tư và nội dung. Đây là kiểm chứng component cục bộ với font thay thế; chưa chạy lại toàn ứng dụng, production build, Auth/RLS cloud hay thiết bị vật lý. Không đổi dữ liệu, migration hoặc deploy.

## Dialog phân loại, đơn giá vàng và Báo cáo Đầu tư — 05/11/2026

- `npm run check` đạt: lint, architecture, Prettier, **338/338 unit**, typecheck và production build. Log: `artifacts/feedback-check-final.log`. Sau chỉnh sửa đồng bộ fixture browser, Prettier các file liên quan và `git diff --check` tiếp tục đạt.
- `npm run test:db` đạt **120/120**, PostgreSQL cô lập do runner tạo; không dùng database cloud. Bao gồm schema legacy, giữ nguyên version/receipt khi từ chối metadata, lưu metadata sau migration, và SQL bổ sung chạy hai lần ở trạng thái đủ/thiếu từng cột/cả hai cột, giữ dữ liệu phân loại. Log: `artifacts/feedback-db-final.log`.
- Production snapshot qua Auth double local: **32/32 browser** ở lượt xác nhận cuối, Chrome desktop/mobile, WebKit desktop (`TEST_WEBKIT_DESKTOP=1`) và Firefox (`TEST_FIREFOX=1`). Nhóm ca thuộc `expense-feedback.spec.ts`, `savings.spec.ts`, `select-controls.spec.ts`: lỗi migration cả method/group, X/Hủy/Escape và tiếp tục nhập, sửa rồi lưu, bỏ dialog con giữ hũ cha, mất phản hồi rồi retry cùng ID không nhân đôi, Archive/Restore có icon/title/hit area và thao tác bàn phím, CRUD vàng, nhãn theo chỉ/lượng trong Việt/Anh, báo cáo cùng xuất CSV.
- Báo cáo được đo ở 320/390/768/1440px, sáng/tối, Việt/Anh, khoảng ngày/tháng/quý/năm và toàn bộ lựa chọn biểu đồ. Kiểm tra grid theo vùng chứa, nhãn/select cách nhau ít nhất 8px (sai số 0.1px), native select và không tràn ngang. Đã xem ảnh desktop/mobile Chrome và desktop WebKit. Log: `artifacts/feedback-browser-confirm.log`; build log: `artifacts/feedback-browser-confirm-next.log`; ảnh: `artifacts/browser-feedback-confirm/`.
- Lượt browser trước có lỗi fixture: dùng label selector thay vì accessible role của select, emoji mẫu rỗng, kiểm tra version trước khi form lưu đóng, và thao tác với filter/tab khi popover mobile chưa được đóng hoặc bộ lọc chưa mở. Đã sửa fixture theo giao diện thật, giữ nguyên nghiệp vụ; kết quả cuối 32/32 thay thế các lượt trước, không gộp lượt lỗi thành toàn bộ xanh.
- Đã rà và cập nhật catalog, nội dung landing/preview, README, tài liệu tính năng, kiến trúc, UX, triển khai và troubleshooting. [SQL bàn giao](operations/label-visuals-repair.sql) do chủ website chạy trên đúng project Supabase theo [hướng dẫn](features/feedback-2026-11-05.md). Không chạy migration online, deploy, kiểm chứng Auth/RLS cloud hoặc thiết bị vật lý; đây là kiểm chứng local cho nhóm phản hồi này.

## Căn hàng ba bước khôi phục — 05/11/2026

- Chỉ sửa `src/features/settings/settings.css`: override margin của thanh bước, không sửa CSS danh sách chung hoặc logic tài chính. CSS trong snapshot `artifacts/browser-app-hZOTOZ/` khớp source sau sửa (`cmp`).
- Production build local đạt, gồm TypeScript và sinh trang. Log: `artifacts/settings-steps-2026-11-05-production.log`. PostgreSQL cô lập và Auth double; không dùng tài khoản cloud.
- Đo trực tiếp trên trang Cài đặt production: **60/60** tổ hợp Chrome/Firefox/WebKit × vi/en × 1440/1100/768/390/320px × cỡ chữ 100%/200% đạt. Margin từng bước bằng 0; các bước trên cùng hàng thẳng nhau, số ở giữa chiều cao từng bước, không tràn ngang. Tạm bỏ declaration margin qua CSSOM tái hiện margin 16px từ `.panel li + li`; sau đó khôi phục ngay. Bằng chứng: `artifacts/settings-steps-2026-11-05/geometry.json`, `geometry.log` và ảnh từng engine ở 1440/390px; đã xem ảnh Chrome desktop/mobile và WebKit mobile.
- Suite hiện có `settings-restore-layout.spec.ts`: **20/20** đạt ở Chrome desktop/mobile, WebKit desktop/mobile và Firefox. Log: `artifacts/settings-steps-2026-11-05/suite.log`; output: `production-suite/` cùng thư mục. Prettier CSS và `git diff --check` đạt.
- Lượt thử trên dev trước đó không được tính là kiểm chứng: hai script Chrome timeout khi chờ tải trang; suite WebKit có lỗi chờ Help rồi các ca tiếp theo mất server khi môi trường dev được dừng để chuyển sang production. Không sửa sản phẩm theo các lỗi của lượt này; lượt production hoàn tất ở trên là bằng chứng cuối.
- Đã rà catalog, FAQ hai landing, bản dịch, preview cố định và tài liệu kiến trúc; nội dung vẫn phù hợp. Cập nhật README, đặc tả sao lưu và UX. Không cần SQL/migration; bản online cần build/deploy lại. Chưa deploy, kiểm Auth/RLS cloud hoặc thiết bị vật lý.

## Bố cục và thao tác Ví tiền chờ — 05/11/2026

- Bản production Next.js webpack local + PostgreSQL cô lập và Auth contract double: **10/10** qua trên Chromium desktop/mô phỏng iPhone, Firefox, WebKit desktop/mô phỏng iPhone. Log cuối `artifacts/wallet-actions-complete-browser.log`; build `artifacts/wallet-actions-complete-next.log`.
- Ca bố cục kiểm tra 1440/768/390/320px, số dư đến 24 chữ số, nút thêm nằm trước danh sách, chỉ bốn nút thường trực mỗi ví, không tràn ngang, vùng bấm ≥44px; tooltip gắn đúng icon khi focus/Escape; mở/thu gọn thao tác phụ và trả focus; VI/EN và ảnh sáng/tối. Kiểm tra nút Nạp/Rút/Chuyển/Mở đầu vẫn mở đúng loại giao dịch. Ca nghiệp vụ hiện có tiếp tục đối soát nạp → mua → định giá → bán hết → rút → mua lại.
- Đã xem ảnh desktop/tablet/điện thoại, gồm `artifacts/wallet-actions-desktop-{1440,768,390,320}.png` và bản `-dark.png` ở 1440/390px. Giữ phong cách Nunito/năm theme hiện có; không chạy inspector CLI lên màn đăng nhập để thay cho chi tiết đã xác thực. Dùng đo DOM và ảnh Playwright trong phiên local có đăng nhập để kiểm chứng vùng sửa.
- TypeScript, ESLint/Prettier các file source/test thay đổi, architecture **328 files / 0 violations**, lint app của design-taste **0 FAIL / 0 WARN**, `git diff --check` qua. Lượt đầu phát hiện test nhấn Escape thừa/selector tên nút đóng sai và con trỏ còn hover khi đổi viewport; đã sửa điều khiển test, giữ nghiệp vụ. Chỉ log cuối 10/10 là kết quả xác nhận.
- README, đặc tả Đầu tư, UX và kiến trúc đã cập nhật; catalog, landing copy, Help và preview đã rà, giữ nguyên phạm vi/trạng thái và dữ liệu minh họa cố định. Không migration/SQL hoặc ghi cloud. Chưa deploy, kiểm chứng Supabase Auth cloud hoặc thiết bị vật lý; bản online cần redeploy.

## Một nguồn cho toàn bộ danh mục Đầu tư trong Mục tiêu — 05/11/2026

- Nguồn mới gom tài sản và toàn bộ ví thuộc danh mục thành một dòng: giá trị hiện tại = giá trị tài sản + tiền chờ; vốn hiện còn = giá vốn còn lại + tiền chờ. Tỷ lệ chỉ áp một lần. Liên kết cũ tiếp tục tính theo phần đã lưu, giữ snapshot hoàn thành, thứ tự snapshot lịch sử và khả năng replay; đổi sang tổng danh mục qua chọn lại/xem trước/xác nhận.
- **345/345 unit**, **120/120 PostgreSQL** đạt. Ca mới đối soát nhiều ví, mua/bán hết/mua lại, hai cơ sở tính, tiền vượt giới hạn một position với BigInt, định giá cũ, báo cáo cũ/mới, giới hạn phần chia giữa nguồn cũ và tổng danh mục, sao lưu/khôi phục V3 qua runtime/RLS local. Log: `artifacts/goal-portfolio-unit-final.log`, `artifacts/goal-portfolio-postgres-final.log`.
- **45/45 browser** đạt trên Chromium desktop/mô phỏng iPhone, Firefox desktop, WebKit desktop/mô phỏng iPhone. Ví dụ 8 triệu tài sản + 3 triệu tiền chờ = một dòng 11 triệu; chia 40% cho tiến độ 4,4 triệu, bán hết về ví vẫn giữ tổng. Có lưu thực qua API, nguồn thay đổi sau preview, giữ nháp, retry, riêng tư, Việt/Anh, thứ tự, năm theme và form hẹp. Log cuối `artifacts/goal-portfolio-final-browser.log`; output riêng `artifacts/goal-portfolio-final-browser/`; build production webpack `artifacts/goal-portfolio-final-next.log`.
- Đã xem ảnh nguồn và chi tiết trên desktop/mobile: `artifacts/goal-portfolio-source-{desktop,mobile}.png`, `artifacts/goal-portfolio-{desktop,mobile}.png`. So sánh 14 file source liên quan với snapshot production `artifacts/browser-app-jIp55S/` không khác; manifest `artifacts/goal-portfolio-source-manifest.json`.
- Lint, Prettier, architecture **329 source files / 0 violations**, typecheck và `git diff --check` đạt. Production build Turbopack ngoài sandbox đạt (`artifacts/goal-portfolio-build.log`); snapshot webpack cuối cũng biên dịch/TypeScript/sinh trang đạt. Lượt `npm run check` đầu bị kẹt ở build trong sandbox, không tính là full gate hoàn tất. Lượt browser đầu 17/18 do ENOENT khi ghi trace chung thư mục với lượt khác; chỉ dùng lượt cuối 45/45 với output riêng làm bằng chứng.
- Đã cập nhật catalog, landing copy/bản dịch, hướng dẫn Help, README, đặc tả Goals/Đầu tư, kiến trúc và UX. Preview Mua xe vẫn dùng số cố định của sổ riêng, không gọi API tài chính. Không migration/SQL, reset hoặc chuyển dữ liệu tài khoản. Local cần khởi động lại; online cần redeploy source cùng phiên bản. Chỉ kiểm chứng PostgreSQL cô lập/Auth double và trình duyệt local; chưa deploy, kiểm Supabase Auth/RLS cloud hoặc thiết bị vật lý.

## Phân tách bảng Báo cáo — 05/11/2026

- `/reports` bỏ card bao toàn bộ bảng; mỗi bảng dùng card riêng, tên/đơn vị cùng hàng, header nền theo theme và chữ đậm. Cùng component áp dụng cho dialog đối chiếu. Sửa căn phải cột số bị quy tắc phân loại cột dùng chung ghi đè; giữ sắp xếp, cột đã lưu, phân trang và chế độ che tiền.
- **20/20 browser** Báo cáo đạt trên Chromium desktop/mô phỏng iPhone, Firefox desktop, WebKit desktop/mô phỏng iPhone; thêm **1/1** lượt đo giao diện trên Chromium ở 1440/768/390px, năm theme × sáng/tối = 30 tổ hợp. Bốn lượt đo trùng trên các project khác được chủ động skip. Đối soát CSV/nguồn chi tiết, thay nguồn/lỗi tải, bộ lọc, riêng tư, vi/en và sắp xếp vẫn đạt. Log `artifacts/reports-table-browser.log`; production webpack `artifacts/reports-table-next.log`.
- Đo từng bảng: viền riêng 1px, khoảng cách ≥24px, header đậm hơn row, cột số căn phải, cuộn nằm trong card, trang không tràn ngang. Tương phản chữ header nhỏ nhất **7,62:1** trong 30 tổ hợp. Kết quả `artifacts/reports-table-review/measurements.json`; ảnh `artifacts/reports-table-review/`. Lượt chụp đầu có topbar/skip-link đè lên ảnh phần tử dài do cơ chế screenshot; lượt chụp riêng ẩn hai thành phần này trong ảnh để xem rõ vùng bảng, không thay CSS sản phẩm; **1/1** đạt (`artifacts/reports-table-visual.log`). Đã xem ảnh desktop/tablet/điện thoại ở sáng/tối.
- **17/17 unit Báo cáo**, ESLint, TypeScript, Prettier các source thay đổi và architecture **329 source files / 0 violations** đạt. Tám source thay đổi khớp snapshot production `artifacts/browser-app-iRZga8/`; manifest `artifacts/reports-table-source-manifest.json`. Lint app của design-taste: 0 FAIL, 3 WARN về `box-shadow` (hai khai báo `none` và inset của tab có sẵn); giữ hệ Nunito/năm theme và hướng ledger hiện có. Nền header được tăng theo yêu cầu phân biệt tiêu đề/dữ liệu.
- Catalog, nội dung landing và bản dịch vi/en, header preview, README, đặc tả Báo cáo và UX đã đồng bộ; rà kiến trúc không có thay đổi hợp đồng cần bổ sung. Preview tiếp tục dùng số cố định, không đọc dữ liệu tài khoản. Không migration/SQL, thay phép tính hoặc ghi cloud; chỉ xác minh PostgreSQL cô lập/Auth double và trình duyệt local. Chưa deploy hoặc kiểm chứng thiết bị vật lý; online cần redeploy source.

## Đánh dấu "đã bỏ hũ" cho từng hũ Chi tiêu — 25/11/2026

- `npm run check` đạt: lint, architecture **333 source files / 0 violations**, format, **381/381 unit**, typecheck và production build. `npm run test:db` (PostgreSQL cục bộ cô lập, không dùng `DATABASE_URL`) **128/128** đạt, gồm round trip backup có/không có cột `funded`, `SCHEMA_NOT_READY`, `FUNDED_MIGRATION_REQUIRED`, retry idempotent và cách ly owner.
- Browser (Chromium desktop và mô phỏng iPhone, production build cô lập, Auth double): spec mới `expense-funded.spec.ts` cùng `expenses.spec.ts` và `expense-sort-filter-delete.spec.ts` **37/37** đạt sau khi cập nhật kỳ vọng theo ngữ nghĩa mới (tháng từ 11/2026 mặc định chưa bỏ hũ; bộ lọc thứ tư). Các test cũ dùng đồng hồ từ 11/2026 trở đi đã được đánh dấu đã bỏ hũ trước khi kiểm tiền cấp.
- Giới hạn: bốn ca browser khác còn đỏ trong lượt chạy riêng (`expense-feedback.spec.ts:251` hộp xác nhận bỏ thay đổi khi Hủy form phân loại; `expense-feedback.spec.ts:342` trên mobile vì ô lọc đang thu gọn; hai ca Tiết kiệm/Đầu tư trong `dialogs.spec.ts` trên mobile) không đụng vào dấu bỏ hũ nhưng **chưa được đối chiếu với bản trước thay đổi**. Lượt chạy toàn bộ browser đầu bị gián đoạn khi thay `node_modules` giữa chừng nên không dùng làm bằng chứng. Chưa chụp ảnh/kiểm bằng Playwright MCP đủ năm theme, chưa thử Firefox/WebKit/thiết bị thật, chưa áp migration `202611250001_expense_funded_mark.sql` lên cloud.
- Đã rà catalog (thêm ý đánh dấu hũ), README, tiêu đề preview landing và bản dịch, đặc tả Chi tiêu, sao lưu, triển khai (migration + hoàn tác) và Help; preview vẫn dùng dữ liệu minh họa cố định, không đọc API tài chính. Cần chạy migration trước khi dùng nút đánh dấu; thiếu migration thì đọc vẫn đúng nhưng lệnh đánh dấu trả 503.

## Tinh chỉnh nút "Đã bỏ hũ": chỉ báo đang lưu và cột Thao tác — 25/11/2026

- Phản hồi sử dụng: bấm không có chỉ báo nào, và nút bị xuống dòng ở hũ tích lũy. Đã thêm spinner/`aria-busy`, làm mờ hàng đang lưu, dòng "Đang lưu thay đổi…", hàng đợi theo từng hũ và cột Thao tác ba ô cố định (chi tiết ở [Chi tiêu](features/expenses.md)).
- `npm run check` đạt (381 unit, architecture 333 files / 0 violations, build). Browser Chromium desktop/mô phỏng iPhone trên production build cô lập: `expense-funded.spec.ts`, `expense-sort-filter-delete.spec.ts` (lặp 3 lần, **51/51**), `expenses.spec.ts`, `workspace-comfort.spec.ts`, `localization.spec.ts` đạt trước ca sửa cuối.
- Phát hiện khi chạy lặp: hai ca của `expense-sort-filter-delete.spec.ts` mở panel bộ lọc ngay sau `reload()`, trước khi danh sách hũ tải xong nên đôi lúc không mở được (đỏ chập chờn, lộ ra rõ hơn từ khi có ô lọc thứ tư). Đã sửa test bằng cách chờ danh sách hiện trước; không đổi code sản phẩm.
- Xem trực tiếp bằng Playwright MCP trên preview local (dữ liệu review, 1440px và 390px, giao diện sáng, tiếng Việt): 18/18 hàng có các nút trên một dòng và cùng cột; trạng thái đang lưu (mạng giả lập chậm 4 giây) và kết quả sau khi lưu; không tràn ngang. Chưa kiểm chế độ tối, năm theme, tiếng Anh, Firefox/WebKit hay thiết bị thật; không có migration mới.
- Bổ sung cùng ngày: bảng desktop bỏ nhãn trạng thái trong ô, phân biệt bằng chính dòng (nền, vạch trái, số 0 nhạt). Đã xem bảng ở 1440px giao diện sáng và tối (một theme, đặt `data-theme="dark"`), đo style tính ra của hàng đã bỏ/chưa bỏ; `npm run check` đạt và các spec Chi tiêu **39/39** đạt (gồm kiểm tra bảng không còn nhãn, nền và vạch trái khác nhau). Chưa xem đủ năm theme hay mobile sau thay đổi này (thẻ mobile không đổi).

## Thao tác Đầu tư, nhật ký giao dịch và tooltip chung — 26–27/11/2026

- `npm run check` đạt trước các sửa sau review: lint, architecture **338 source files / 0 violations**, format, **423/423 unit**, typecheck, build. Sau sửa review chỉ chạy lại ba file unit liên quan (**30/30**).
- Browser toàn bộ (Chromium desktop/mô phỏng iPhone, build production cô lập, Auth double, source trước các sửa sau review): **521 đạt, 39 đỏ, 4 skip** trong 2,4 giờ. **Chưa đối chiếu 39 ca đỏ với bản trước thay đổi**, nên chưa kết luận ca nào do thay đổi này; cần xem kỹ `investments.spec.ts:203`, `select-controls.spec.ts` (258, 294, 402, 486), `dialogs.spec.ts:285`, `workspace-spacing.spec.ts:64`, `zen.spec.ts`, `ui-feedback.spec.ts:138`.
- Chưa xem giao diện bằng Playwright MCP (năm theme, sáng/tối, vi/en, các bề rộng), chưa thử Firefox/WebKit/thiết bị thật hay cloud. Không có migration.
- Đã rà README, đặc tả Đầu tư/Quỹ, kiến trúc, UX và Help (vi/en). Chưa rà lại riêng catalog và preview landing sau khi sửa; kế hoạch dự kiến không đổi nội dung.

## Quỹ an toàn lấy nguồn từ Tiết kiệm, số dư khả dụng và gợi ý tiền ở Mục tiêu — 26/11/2026

- Thay đổi: gắn danh mục tiền mặt/tiền gửi vào một quỹ, cảnh báo và xác nhận khi giao dịch Tiết kiệm làm quỹ giảm, số dư khả dụng trong form Ghi giao dịch, dòng đọc tiền VND cho ba ô tiền của Mục tiêu ([đặc tả](features/funds.md#nguồn-từ-tiết-kiệm-và-số-dư-khả-dụng--26112026)). Tổng quan, Mục tiêu và Báo cáo tính cùng phần liên kết.
- `npm run check` đạt (lint, architecture, format, unit, typecheck, production build). `npm run test:db` (PostgreSQL cục bộ cô lập) **132/132**, gồm xác nhận cảnh báo ở server, ghi đồng thời Tiết kiệm/Quỹ, đọc Tổng quan và backup/restore có liên kết.
- Browser Chromium desktop/mô phỏng iPhone, production build cô lập, Auth double: lượt cuối `fund-savings-link.spec.ts`, `funds.spec.ts`, `savings.spec.ts`, `reports.spec.ts`, `landing.spec.ts` **82/82**. Lượt rộng trước các bản sửa sau rà soát (`funds`, `fund-review`, `savings`, `goals`, `goal-review-data`, `reports`, `overview`, `localization`, `help`, `dialogs`, `usability`, `performance`) **154 đạt / 4 đỏ**; đúng bốn ca đó (`fund-review.spec.ts` desktop/mobile còn kỳ vọng “Trang 1/2”; hai ca Tiết kiệm/Đầu tư của `dialogs.spec.ts` trên mobile) cũng đỏ khi chạy trên `HEAD` chưa sửa. Chưa sửa các ca này.
- Đã xem ảnh chụp từ browser test ở desktop và mobile, tiếng Việt, theme mặc định sáng; riêng cảnh báo xem thêm chế độ tối. Chưa kiểm đủ năm theme, tiếng Anh bằng mắt, chế độ che tiền cho các phần mới, Firefox/WebKit hoặc thiết bị thật; không dùng Playwright MCP trong đợt này.
- Đã rà catalog, mô tả preview landing (số liệu cố định, không đọc API tài chính), README, Help và bản dịch vi/en, đặc tả Quỹ/Tiết kiệm/Mục tiêu/Báo cáo/Tổng quan/sao lưu/landing, kiến trúc, mô hình dữ liệu, UX và triển khai. Không có migration; chưa deploy hoặc kiểm chứng trên Supabase cloud.

## Kiểm tra lại liên kết Quỹ – Tiết kiệm trên `main` mới — 28/11/2026

- Thay đổi ngày 26/11 được kiểm lại trên working tree đặt trên `main` tại `af795fa` (đã gồm các thay đổi Thu nhập, dialog Tiết kiệm, thao tác Đầu tư và sửa test trình duyệt), trước khi commit.
- `npm run check` đạt: architecture **341 source files / 0 violations**, format, **442/442 unit**, typecheck và production build. `npm run test:db` (PostgreSQL cục bộ cô lập) **132/132**.
- Browser Chromium desktop/mô phỏng iPhone, production build cô lập, Auth double: `fund-savings-link`, `funds`, `fund-review`, `savings`, `goals`, `reports`, `dialogs`, `help`, `localization` **118/118**. Bốn ca đỏ ghi ở mục 26/11 nay đạt nhờ các bản sửa test trên `main`.
- Giới hạn: không chạy toàn bộ browser suite trong lượt này; chưa kiểm đủ năm theme, tiếng Anh và chế độ che tiền của phần mới bằng mắt, Firefox/WebKit, thiết bị thật hoặc Supabase cloud; chưa deploy.

## Trải nghiệm cho người mới, đợt 1 — 17/12/2026

- Thay đổi: ba bước bắt đầu ở Tổng quan, thêm lương kèm số tiền, form hũ ngắn với phương thức có sẵn, hiển thị hũ chưa cập nhật số còn lại, hướng dẫn tạo tài khoản ở trang đăng nhập, bảng xem trước trong hộp thoại trên điện thoại. Công thức tiền, dữ liệu đã lưu, sao lưu và CSV không đổi; không có migration. Đặc tả: [Chi tiêu](features/expenses.md), [Thu nhập](features/income.md), [Tổng quan](features/overview.md), [đăng nhập](features/email-otp.md).
- `npm run check` đạt: lint, architecture **349 source files / 0 violations**, format, **489/489 unit**, typecheck và production build. `npm run test:db` (PostgreSQL cục bộ cô lập) **132/132**, sau khi `performance-postgres.test.ts` dùng ngày hiện tại thay cho ngày cố định 04/11/2026 (bảy ca của file này đỏ ở mọi tháng khác tháng 11).
- Browser Chromium desktop/mô phỏng iPhone, production build cô lập, Auth double: lượt rộng **395 đạt / 8 đỏ / 3 bỏ qua** (23,9 phút). Bốn ca khác nhau, mỗi ca đỏ trên cả hai cấu hình. Ba ca đã sửa test và đạt ở lượt chạy lại: nút Đổi biểu tượng khi sửa hũ, tiêu đề đăng nhập tiếng Anh, và `expenses.spec.ts` “monthly balances” (tháng 11 là tháng trước nay mặc định chưa bỏ hũ). Spec mới `first-steps.spec.ts` đạt ở cả giao diện sáng và tối.
- **Còn đỏ:** `expense-feedback.spec.ts` “stop preview…”. Trong tháng 12, tháng hiệu lực sớm nhất là 01 năm sau nên bảng xem trước của năm đang xem không có dòng nào. Ca này và ca “monthly balances” cũng đỏ khi chạy trên `43e4f23` chưa sửa. Chưa sửa ca này.
- Đã xem ảnh các màn mới ở 1440px và 390px, sáng và tối, tiếng Việt, theme mặc định. Chưa xem bằng mắt bản tiếng Anh, đủ năm theme, Firefox/WebKit hay thiết bị thật. Chưa kiểm tra việc đăng ký tài khoản mới trên Supabase cloud; không deploy thủ công.
- Đã rà catalog và landing/preview (không cần đổi), README, Help và bản dịch vi/en, kiến trúc, UX và các đặc tả trên.

## Trải nghiệm cho người mới, đợt 2 — 18/12/2026

- Thay đổi: "Vừa chi" từ danh sách hũ, Tổng quan và thanh dưới; nút "Bỏ tiền vào … ₫" và "Bỏ tiền vào tất cả"; đầu trang gọn, bộ chọn tháng một hàng và danh sách hũ gọn trên điện thoại; thanh điều hướng dưới (≤700px); lưu thẳng khi chỉ chạm tháng hiện tại; Quỹ an toàn chọn theo số tháng; Tổng quan mở bằng "Còn trong các hũ chi tháng này" và "Cần chú ý"; đổi từ ngữ ở ứng dụng, Help, landing và tiếng Anh. Công thức tiền, dữ liệu đã lưu, sao lưu và CSV không đổi; không có migration.
- `npm run check` đạt: lint, architecture **357 source files / 0 violations**, format, **499/499 unit** (thêm ca giữ `status`/`slug` của catalog khi dịch), typecheck và production build. `npm run test:db` (PostgreSQL cục bộ cô lập) **133/133**.
- Browser Chromium desktop/mô phỏng iPhone, production build cô lập, Auth double, chạy hai nhóm song song. Lượt rộng cuối dừng ở **431/594** ca vì máy chạy pin (5 đỏ: 1 lỗi mở trình duyệt do môi trường, 4 ca test cũ đã sửa và đạt khi chạy lại). Các ca đỏ ở những lượt trước (trên 60 ca, phần lớn do test còn dùng tên/luồng cũ) đã được sửa và chạy lại từng ca đến khi đạt. **Khoảng 160 ca cuối của lượt rộng chưa chạy lại sau lần sửa cuối.**
- Lỗi thật tìm thấy và đã sửa trong lúc kiểm thử: bảng ngừng hũ trống với hũ chưa bỏ tiền; Tổng quan từ chối bố cục 11 thẻ (giới hạn cũ 10); nút "Bỏ tiền vào …" xuống hai dòng; tiêu đề Quỹ an toàn bị ép thành cột chữ trên điện thoại; tên hũ trên thẻ điện thoại không có tên truy cập; menu "Thao tác khác" không tự đóng và che tab; bộ chọn tháng một hàng cắt chữ "Tháng 12" ở 320px; chữ tiếng Anh "planned" bị dịch ngược làm ẩn các mục "Đang phát triển" khỏi menu.
- Đã xem ảnh các màn chính ở 1440px, 390px và 320px, tiếng Việt, theme mặc định, sáng. Chưa xem bằng mắt đủ năm theme, giao diện tối và bản tiếng Anh ở đợt này; chưa thử Firefox/WebKit hay thiết bị thật; chưa kiểm tra trên Supabase cloud; không deploy thủ công.
- Đã rà catalog, landing/preview, README, Help và bản dịch vi/en, kiến trúc, UX và các đặc tả Chi tiêu, Thu nhập, Tiết kiệm, Quỹ, Tổng quan, lời nhắn, landing.

## Chạy lại toàn bộ browser sau đợt 2 — 18/12/2026

- Môi trường như mục trên (Chromium desktop/mô phỏng iPhone, production build cô lập, Auth double), máy cắm điện, hai nhóm song song. Toàn bộ **594 ca: 586 đạt / 2 đỏ / 6 bỏ qua** (nhóm lâu nhất 19,9 phút).
- Hai ca đỏ đều ở cấu hình điện thoại và đều do test còn theo cách cũ, không phải lỗi ứng dụng: `localization.spec.ts` "cross-tab switches…" tìm nút chọn cột (đã ẩn dưới 640px vì hũ hiện dạng thẻ) và `savings.spec.ts` "deposits, atomic rollover…" chờ "Mở lại tháng" khi menu "Thao tác khác" đã tự đóng. Đã sửa test; hai ca đạt trên cả hai cấu hình (4/4).
- Giới hạn giữ nguyên như mục trên: chưa xem bằng mắt giao diện tối, đủ năm theme và bản tiếng Anh; chưa thử thiết bị thật hay Supabase cloud.

## Trải nghiệm cho người mới, đợt 3 — 18/12/2026

- Thay đổi: biểu đồ Tiết kiệm/Đầu tư vẽ theo bề rộng thật (chữ 12px, nhãn T1/T2); ngày/tháng hiển thị theo định dạng chung (CSV giữ nguyên); lãi/lỗ có chữ, dấu và mũi tên; focus khi mở form (ô đầu tiên trên máy tính, tiêu đề trên điện thoại); lỗi nhập liệu không còn thông báo nổi, thông báo gắn với hộp thoại và nằm dưới trên điện thoại, nói đúng việc vừa làm; trang Tiết kiệm trống chỉ một bước; "Hiện đang có bao nhiêu?" khi tạo khoản tiết kiệm tiền mặt/khoản đầu tư (trường tùy chọn `createCategory.opening`, cùng một lệnh, không migration); Báo cáo mở bằng câu thu–chi–còn lại, Sức khỏe tài chính đứng trước và ghi tháng được đánh giá, lưu ý gom một chỗ, trạng thái trống; hướng dẫn tự mở khi trang trống; danh sách năm ngắn; một kiểu tab và nút xóa; "Hủy" thay "Đóng cửa sổ"; form Mục tiêu rõ ô bắt buộc; Thu & chi, Tài khoản rời menu sang mục "Sắp có" trong Cài đặt (trang vẫn qua `pageAccess`); chữ minh họa landing ≥ 11px. Công thức tiền, dữ liệu đã lưu, sao lưu và CSV không đổi.
- `npm run check` đạt: lint, architecture **360 source files / 0 violations**, format, **502/502 unit** (thêm ca số đang có khi tạo cho Tiết kiệm và Đầu tư), typecheck và production build. `npm run test:db` (PostgreSQL cục bộ cô lập) **133/133**.
- Browser Chromium desktop/mô phỏng iPhone, production build cô lập, Auth double, máy chạy pin, hai nhóm song song: toàn bộ **594 ca: 526 đạt / 62 đỏ / 6 bỏ qua** (nhóm lâu nhất 23,9 phút). 62 ca đỏ là 31 ca trên hai cấu hình; phần lớn do test còn theo cách cũ (thông báo nổi khi nhập sai, năm 2000/2099, "Đóng cửa sổ", dòng "Có trong bản hiện tại", ngày dạng 2025-12, loại giao dịch mặc định, báo cáo trống, mục dự kiến trong menu). Hai lỗi thật đã sửa: ô Tên/Ghi chú của Mục tiêu mất tên truy cập ổn định khi thêm dấu `*`/"(không bắt buộc)"; trên điện thoại số chính của Chi tiêu xuống 309px (giới hạn 300px) do khoảng cách tab mới. Chạy lại 31 ca trên hai cấu hình: **57 đạt / 1 bỏ qua** (gồm lần chạy lại riêng ca kiểm tra lỗi nhập của Đầu tư 2/2).
- Giới hạn: không chạy lại toàn bộ suite sau hai bản sửa cuối (tên truy cập ô Mục tiêu, khoảng cách tab trên điện thoại); chưa xem bằng mắt đủ năm theme, giao diện tối và bản tiếng Anh của phần mới; chưa thử Firefox/WebKit, thiết bị thật hay Supabase cloud; không deploy thủ công.
- Đã rà catalog (Tiết kiệm, Báo cáo, Cài đặt), landing/preview (chỉ đổi cỡ chữ minh họa), README, Help và bản dịch vi/en, kiến trúc, UX và các đặc tả Tiết kiệm, Đầu tư, Báo cáo, Hướng dẫn, Mục tiêu, landing.

## Trải nghiệm cho người mới, đợt 4 — 19/12/2026

- Thay đổi: thứ, ngày dương lịch, âm lịch (năm Can Chi, tháng nhuận) và giờ:phút theo giờ Việt Nam trên lời nhắn Tổng quan, đổi mỗi phút; nút trên điện thoại không còn rớt dòng ở 390/360px (chân hộp thoại, đầu trang Báo cáo, hàng thao tác chung, "Vừa chi" trên thẻ hũ); ô tra cứu toàn bộ hướng dẫn và Ctrl+K/⌘K; tab "Lịch sử giá" cho khoản vàng và phần "Lịch sử giá trị" cho khoản đầu tư (mua/bán vẽ nét đứt, không tính là biến động). Chỉ đọc dữ liệu đã có: không migration, không đổi API, dữ liệu đã lưu, sao lưu hay CSV. Đặc tả: [lời nhắn](features/quotes.md), [Tổng quan](features/overview.md), [Hướng dẫn](features/help.md), [Tiết kiệm](features/savings.md), [Đầu tư](features/investments.md).
- `npm run check` đạt: lint, architecture **367 source files / 0 violations**, format, **527/527 unit** (thêm lịch âm, tra cứu hướng dẫn kể cả dấu tổ hợp, lịch sử giá BigInt), typecheck và production build. `npm run test:db` (PostgreSQL cục bộ cô lập) **133/133**.
- Browser Chromium desktop/mô phỏng iPhone, production build cô lập, Auth double, máy cắm điện, một lượt: toàn bộ **602 ca: 590 đạt / 5 đỏ / 7 bỏ qua** (32,3 phút). Spec mới `round4-features.spec.ts` (ngày giờ qua nửa đêm Tết bằng đồng hồ giả, tra cứu, lịch sử giá kèm chế độ ẩn số) và `mobile-button-wrap.spec.ts` (9 trang và hộp thoại Tùy chỉnh ở 390/360px) đạt. Hai ca đỏ do test cũ chưa biết thay đổi mới, đã sửa test: `localization.spec.ts` coi tên năm "Bính Ngọ" trong bản tiếng Anh là chữ chưa dịch (nay là tên riêng được phép); `help.spec.ts` (điện thoại) chờ mục lục trong màn hình đầu, nay ô tìm đứng trước nên kiểm "mở lại bắt đầu từ đầu". Chạy lại 6 spec liên quan trên hai cấu hình: **55 đạt / 1 bỏ qua / 2 đỏ**.
- **Còn đỏ, có từ trước:** `layout-scroll.spec.ts` "shared report tables and tab keyboard scrolling…" (Đầu tư, 320px: nhấn Home trên dải tab làm trang dịch 4px, 2005 → 2001). Chạy cùng ca trên mã `44f18c7` (đợt 3) ngày 19/12/2026 cũng đỏ y hệt trên hai cấu hình, nên phụ thuộc dữ liệu theo ngày, không do đợt này. Chưa sửa.
- Đã xem ảnh: dòng ngày giờ ở 1440/430/390/360/320px, tiếng Việt và tiếng Anh, sáng và tối, các chủ đề Khu vườn, Nước, Vàng, Lửa, Đất (không dòng nào mở đầu bằng "·"); bảng tra cứu, lịch sử giá vàng và đầu tư ở 1440 và 390px; quét lại nút rớt dòng: 0 ở 390/360px, ở 320px còn chữ trong thẻ hũ và hai mục Cài đặt (chấp nhận). Chưa thử Firefox/WebKit, thiết bị thật, trình đọc màn hình thật hay Supabase cloud; không deploy thủ công.
- Rà soát bất biến (agent `invariant-reviewer`): không vi phạm BigInt, ranh giới lớp, landing cố định, `pageAccess`; bốn điểm nhỏ (chuẩn hóa NFC từ khóa, không nhảy lại mục cũ khi xóa tìm kiếm, `aria-controls`, catalog Tổng quan) đã sửa.
- Đã rà catalog (Tổng quan, Tiết kiệm, Đầu tư), landing/preview (câu FAQ về Hướng dẫn; lời nhắn preview không có ngày), README, Help và bản dịch vi/en, UX và các đặc tả trên. Bản đánh giá UX đầy đủ (21 vấn đề, 12 gợi ý tính năng) là artifact riêng của chủ dự án, không nằm trong repo.

## Trải nghiệm cho người mới, đợt 5 — 19–20/12/2026

- Thay đổi (nhóm "Làm ngay" của bản đánh giá UX đợt 4): Chi tiêu gọi tổng là "Còn trong mọi hũ" kèm dòng tách hũ chi tháng này / hũ tích lũy khi không lọc; Tiết kiệm ghi Tăng/Giảm và Lãi/Lỗ bằng chữ ở "Biến động tháng" và "Tiền lãi/lỗ tháng này"; nút ví Đầu tư có nhãn chữ; dải tab mờ mép khi còn tab bị khuất; nút Tùy chỉnh Tổng quan xuống sau các thẻ trên điện thoại; Mục tiêu trống chỉ còn một nút tạo; Quỹ ghi "4,5 tháng". Không migration, không đổi API, dữ liệu đã lưu, sao lưu hay CSV. Đặc tả: [UX](04-ux-direction.md#đợt-5--19122026), [Chi tiêu](features/expenses.md), [Tiết kiệm](features/savings.md), [Đầu tư](features/investments.md), [Tổng quan](features/overview.md), [Mục tiêu](features/goals.md), [Quỹ](features/funds.md).
- **Đã sửa ca đỏ có từ trước** `layout-scroll.spec.ts` "shared report tables and tab keyboard scrolling…": nguyên nhân là scroll anchoring của trình duyệt khi tab thay cả panel (Đầu tư: margin-top phần tử đầu của hai panel khác nhau 4px, gộp qua panel; Tiết kiệm: biểu đồ của panel mới cao thêm sau vài frame, trang nhảy 134px). Sửa trong mã giao diện, không sửa test: khoảng cách dải tab–panel chỉ do dải tab quyết định, và `ScrollTabs` tạm tắt anchoring 600ms khi bấm/nhấn phím trên dải tab (chỉ chạm `<html>` trong lúc đó và trả lại nguyên trạng — một bản trước ghi `style` lên `<html>` khi gỡ component làm hỏng đổi ngôn ngữ ở Cài đặt, đã phát hiện bằng chạy lại mã đợt 4 kèm riêng file này và đã sửa).
- `npm run check` đạt: lint, architecture **367 source files / 0 violations**, format, **527/527 unit**, typecheck và production build. `npm run test:db` (PostgreSQL cục bộ cô lập) **133/133**.
- Browser Chromium desktop/mô phỏng iPhone, production build cô lập, Auth double, chạy bằng pin, lượt cuối: **604 ca: 596 đạt / 1 đỏ / 7 bỏ qua** (32,8 phút). Ca đỏ `localization.spec.ts` "language preference…" (desktop) là đua thời gian của test: phím được nhấn khi trang Cài đặt vừa hiện HTML từ server nhưng chưa hydrate xong (chỉ gặp khi cả bộ chạy nặng); helper đăng nhập của spec nay chờ nút Ẩn số tiền bật như các spec khác. Chạy lại spec này hai lần mỗi cấu hình: **28/28 đạt**. Lượt trước đó có `expenses.spec.ts` (mobile) đỏ do server thử nghiệm không phản hồi ("Mất kết nối"), chạy lại riêng đạt. Test mới trong `daily-use.spec.ts`: tên "Còn trong mọi hũ", dòng tách 4.800.000/500.000 ₫ khớp số Tổng quan, vị trí nút Tùy chỉnh theo bề rộng và trả focus, thuộc tính mép mờ của dải tab.
- Đã xem ảnh trên preview dữ liệu review (390 và 1440px): thẻ Chi tiêu và dòng tách, thẻ Tiết kiệm (chữ Tăng/Lãi cùng cỡ số, số tiền không bị bẻ dòng — lỗi bẻ "₫" trong bản đầu đã sửa), nút ví có chữ, dải tab mờ mép ở 320px, Tổng quan điện thoại không còn nút Tùy chỉnh ở đầu, Quỹ "4,5 tháng". Chưa thử Firefox/WebKit, thiết bị thật, trình đọc màn hình thật hay Supabase cloud; không deploy thủ công.
- Rà soát bất biến (agent `invariant-reviewer`): không vi phạm BigInt, ranh giới lớp, landing cố định hay i18n; đã sửa các điểm nêu ra (dòng tách ẩn khi lọc và docs nói rõ cách tính so với Tổng quan, tab đang chọn không nằm dưới mép mờ, bỏ thay đổi padding lời nhắn, xóa file thăm dò tạm, thêm test).
- Đã rà catalog và landing/preview (không cần đổi), README, Help vi/en (câu "Còn trong mọi hũ"), UX và các đặc tả trên.

## Trải nghiệm cho người mới, đợt 6 và test browser trên CI — 20/12/2026

- Thay đổi: các mục còn mở trong bản đánh giá UX sau đợt 5 ([UX](04-ux-direction.md#đợt-6--20122026)). Không đổi công thức tiền, dữ liệu, API, sao lưu hay CSV; không có migration; không sửa `domain` ngoài hàm thuần mới `domain/expenses/month-compare.ts`.
- Trên máy (Node 22.12.0, macOS): `npm run check` qua (368 source files / 0 violations, **531/531** unit gồm 4 ca mới cho tháng trước và làm tròn, typecheck, build). Không chạy `npm run test:db` trên máy vì không đổi server/repository/migration; CI chạy lượt này.
- Lượt browser đầy đủ trên máy bị dừng chủ động ở 241 ca (0 lỗi) để chuyển sang CI. Xem bằng Playwright trên dữ liệu review local ở 360/390/1440px: Đầu tư ba thẻ và mục mở rộng, Tổng quan điện thoại (lời nhắn sau thẻ), Chi tiêu (số chính 28px, số phụ 18px, dòng "Cả tháng 11/2026", không cuộn ngang ở 360px), Báo cáo (bộ chọn tháng một hàng ở 360px sau khi sửa lưới), Cài đặt (mục lục).
- CI GitHub, job `browser` mới (ubuntu-latest, Google Chrome hệ thống, Chromium desktop + mô phỏng iPhone 13, PostgreSQL tạm, Auth double, `TZ=Asia/Ho_Chi_Minh`), lượt đầu trên nhánh `ux-round-6`: **600 qua, 5 lỗi, 7 bỏ qua** (46,8 phút). 5 lỗi do đợt này: nhãn biểu đồ landing mượn khóa dịch "THỰC NHẬN THEO THÁNG" đã đổi (4 ca `landing-language`) và mục lục Cài đặt tràn ngang ở 320px/200% cỡ chữ (1 ca `settings-restore-layout`). Đã sửa; chạy lại hai spec trên máy: **18/18**. Lượt CI thứ hai trên commit `b9f5ab4` (run 50586296109): job `check` qua (gồm `npm run test:db`), job `browser` **605 qua, 0 lỗi, 7 bỏ qua** (55,4 phút).
- Rà soát độc lập (invariant-reviewer): không vi phạm bất biến (BigInt, lớp, pageAccess, landing cố định); đã sửa các điểm nêu ra (eyebrow viết hoa còn sót, kiểm thử so tháng trước, focus sau "Về kỳ hiện tại", lưới ba thẻ Đầu tư trên tablet, tài liệu).
- Giới hạn: chưa kiểm Firefox/WebKit, thiết bị thật, screen reader thủ công hoặc Supabase cloud; chưa deploy. Ảnh chụp trong bản đánh giá UX vẫn là trạng thái 19/12.

## Kiểm thử chờ đăng nhập xong, một kiểu mũi tên, Báo cáo ở 320px — 25/12/2026

- **Kiểm thử:** 36 spec tự nhập mã đăng nhập nay dùng chung `enterTestLoginCode`, chỉ đi tiếp khi đã rời `/login`. Trước đó nhiều spec chỉ kiểm đuôi địa chỉ, mà `/login?next=/budgets` cũng khớp. `auth-otp` giữ nguyên vì kiểm chính biểu mẫu đăng nhập.
- **Mũi tên mở/đóng:** bốn kiểu (tam giác của trình duyệt, chữ V sang phải, chữ V xuống, dấu +/−) còn một. Trang giới thiệu cho khách chỉ đổi ở phần Hướng dẫn trong preview.
- **Báo cáo ở 320px:** "Tháng 12" cần 69px nhưng chỉ có 56px, năm cần 38px nhưng chỉ có 30px; nay có 72px và 40px. Từ 360px trở lên không đổi.
- Trên cloud (Node 22, Linux): lint, architecture **389 source files / 0 violations**, format, typecheck, **601/601 unit**, build.
- Browser Chromium desktop + mô phỏng iPhone, production build cô lập, Auth double: 40 spec đã sửa và liên quan **400 qua / 5 bỏ qua có chủ đích**. Spec mới `disclosures` lỗi một ca ở bản đầu vì bấm vào dòng hướng dẫn chỉ hiện lúc trang đang tải; sửa ca kiểm thử, chạy lại **4/4**.
- Đã xem ảnh ở 320, 390 và 1280px. Chưa xem dòng "Tổng kết năm" của năm cũ vì dữ liệu mẫu chỉ có năm nay.
- Giới hạn: chưa kiểm Safari, Firefox hay iPhone thật.

## Một bộ cỡ dùng chung — 25/12/2026

- Thay đổi: bo góc, đệm thẻ, khoảng cách và biểu tượng theo vai trò; hình ở đầu trang Mục tiêu và Báo cáo ([quy ước](04-ux-direction.md#một-bộ-cỡ-dùng-chung--25122026)). Không đổi cách tính, dữ liệu, API hay migration.
- Trên cloud (Node 22, Linux): lint, architecture (**389 source files / 0 violations**), format, typecheck, **601/601 unit** và build qua.
- Đo trên dữ liệu mẫu, 10 trang và form Ghi, 1280px và mô phỏng iPhone 13, trước và sau: nút từ năm kiểu bo góc còn một (cộng nút dạng viên), ô nhập từ ba còn một, hộp và thẻ từ bảy còn hai. Đã xem ảnh nền sáng, nền tối, chủ đề Dòng nước; không trang nào cuộn ngang ở 320 và 768px.
- Browser (Chromium máy tính và mô phỏng iPhone 13): 27 spec về bố cục, hộp thoại, chủ đề và các trang tài chính. `illustrated-headings` nay kiểm thêm Mục tiêu và Báo cáo qua năm chủ đề, sáng và tối. Bộ đầy đủ chạy trong CI.
- Giới hạn: chưa kiểm Safari hay thiết bị thật.

## UX đợt 10: tin được con số và lần lưu — 25/12/2026

Bằng chứng và giới hạn nằm trong [tài liệu đợt 10](features/ux-round-10.md#kiểm-chứng). Phần sửa lại sau khi so với bản cũ có [kết quả riêng](features/ux-round-10.md#sửa-lại-sau-khi-so-với-bản-cũ--25122026).

## Trang Dữ liệu của bạn và xóa tài khoản — 25/12/2026

- Thay đổi: trang công khai `/privacy` ([mô tả](features/landing.md#trang-dữ-liệu-của-bạn-privacy--25122026)) và tệp SQL để chủ dự án xóa hẳn một tài khoản ([các bước](operations/delete-account.md)). Không đổi API, schema hay dữ liệu.
- Trên cloud (Node 22, Linux, PostgreSQL tạm, Auth double): lint, architecture (**389 source files / 0 violations**), format, typecheck, **601/601 unit** và build qua; `test:db` **138/138**, gồm ba ca mới: xóa đúng một tài khoản rồi xóa được người dùng, tài khoản khác giữ nguyên và lịch sử vẫn khóa; điền thiếu, sai email hoặc thiếu bảng thì không xóa gì; vai trò bị RLS che thì từ chối.
- Browser (Chromium máy tính và mô phỏng iPhone 13): `privacy` (mới), `landing-language`, `workspace-spacing`, `landing`, `landing-refinement`, `help`, `auth-otp`, `settings-restore-layout`, `workspace-comfort`, `seo`, `reset` qua. axe không có lỗi ở nền sáng và tối; ca này tìm ra logo đầu trang công khai đọc dính hai từ, đã sửa.
- Giới hạn: tệp SQL chưa chạy trên Supabase thật; vùng đặt database lấy theo ghi nhận 22/12/2026, không kiểm lại được từ phiên cloud. Chưa kiểm Safari hay thiết bị thật.

## Đợt 9: khối số chính ở bốn trang còn lại và Ghi ngay trên trang — 25/12/2026

Bằng chứng và giới hạn nằm trong [tài liệu phần B](features/ux-round-9b.md#bổ-sung-25122026-bốn-trang-còn-lại-và-nút-ghi).

## Đợt 9, phần B: khối số chính và hình hũ — 23/12/2026

Bằng chứng và giới hạn nằm trong [tài liệu phần B](features/ux-round-9b.md#kiểm-chứng).

## Đợt 9, phần A: ghi nhanh và xem lại từng khoản chi — 23/12/2026

Bằng chứng và giới hạn nằm trong [tài liệu đợt 9](features/ux-round-9.md#kiểm-chứng).

## Đợt 8: số đúng, không mất nội dung đang nhập — 22/12/2026

Bằng chứng và giới hạn nằm trong [tài liệu đợt 8](features/ux-round-8.md#kiểm-chứng).

## Trải nghiệm cho người mới, đợt 7 — 20/12/2026

- Thay đổi: hai mục còn làm một phần trong bản đánh giá UX ([UX](04-ux-direction.md#đợt-7--20122026)). Thu nhập ghi số đã nhận tháng trước dưới tổng tháng ("Cả tháng 11/2026: …"; tháng đã qua thêm "tháng này nhiều hơn/ít hơn x%"), dùng chung hàm thuần BigInt `domain/shared/month-compare.ts` với Chi tiêu (chuyển từ `domain/expenses`). Danh sách hũ trên điện thoại gom các hũ không cần làm gì vào dòng "Các hũ khác (n)" khi có hũ cần để ý và hơn 6 hũ còn lại. Không đổi dữ liệu, API, sao lưu hay CSV; không có migration.
- Trên máy (Node 22.12.0, macOS): lint, architecture **368 source files / 0 violations**, format, typecheck, **531/531 unit**. Chạy riêng các spec liên quan (Chromium desktop + mô phỏng iPhone, production build cô lập, Auth double): `round7-finish`, `review-data`, `income`, `daily-use`, `expense-funded` **49 qua / 3 bỏ qua có chủ đích**; sau lượt CI đầu, `ui-feedback`, `usability`, `dialogs`, `visual-themes` **58/58**.
- CI GitHub nhánh `ux-round-7`, lượt đầu (`d962c33`): **9 lỗi** — 8 do spec cũ bấm thẳng hũ "Du lịch" nay nằm trong dòng thu gọn (điện thoại, cửa sổ hẹp, chữ 200%), sửa bằng helper `tests/browser/helpers/jar-list.ts`; 1 lỗi `visual-themes` tab Cài đặt thứ hai chọn chủ đề trước khi React chạy (đua thời gian của test, cùng kiểu đã sửa ở `localization` đợt 5), nay chờ trang sẵn sàng. Lượt hai (`9f1d26a`, run 50608735971): job `check` qua (gồm `test:db`), job `browser` **608 qua / 0 lỗi / 8 bỏ qua** (55,5 phút).
- Đã xem ảnh do spec chụp ở 390px trên dữ liệu review: dòng tháng trước ở Thu nhập; dòng "Các hũ khác (17)" có khung và mũi tên (bản đầu trông như tiêu đề, đã sửa).
- Giới hạn: chưa kiểm Firefox/WebKit, thiết bị thật, screen reader thủ công hoặc Supabase cloud; chưa deploy. Tháng 1 không có dòng tháng trước ở Thu nhập vì sổ theo năm không có tháng 12 năm trước.

## Giảm thời gian chờ khi lưu — 22/12/2026

- Thay đổi: `vercel.json` đặt function ở `sin1` cùng vùng với Supabase; dấu "đã bỏ tiền" hiện ngay trong lúc lưu và tự trở về nếu lỗi. Không đổi server, SQL, API, dữ liệu, sao lưu hay CSV; không có migration. Nguyên nhân, số đo và giới hạn: [performance-2026-12-22](features/performance-2026-12-22.md).
- Đo: header `x-vercel-id` công khai của bản online cho thấy `iad1`; số lượt đi–về đo bằng repository thật trên PostgreSQL cục bộ cô lập qua proxy TCP thêm độ trễ 100 ms và 2 ms. Không gồm HTTP/Auth, không kết nối Supabase cloud.
- Trên máy (Node 22.12.0, macOS): lint, architecture **369 source files / 0 violations**, format, typecheck, **534/534 unit** (3 ca mới so kết quả hiển thị ngay với kết quả engine), `npm run test:db` **133/133**.
- Browser Chromium desktop + mô phỏng iPhone, production build cô lập, Auth double: `expense-funded`, `daily-use` **32 qua / 2 bỏ qua có chủ đích**. `first-steps`, `expense-sort-filter-delete` qua ở lượt trước đó, trước khi sửa hộp thoại Vừa chi lần cuối.
- Rà soát độc lập (invariant-reviewer) tìm ra hai lỗi của bản đầu trong hộp thoại Vừa chi: số đã gõ có thể đổi nghĩa giữa "đã chi" và "còn lại", và thay đổi từ thiết bị khác không còn báo xung đột. Đã sửa và thêm test cho cả hai.
- Giới hạn: `sin1` chỉ có hiệu lực sau khi deploy, chưa đo lại trên bản online; chưa kiểm Firefox/WebKit hay thiết bị thật.

## Runner test tự dọn thư mục tạm — 23/12/2026

- Thay đổi: `test:db`, `test:e2e`, `test:seo` và `data:preview` tắt server và xóa bản build/database tạm khi xong; trước đây mỗi lượt để lại một thư mục, và bị ngắt giữa chừng thì PostgreSQL vẫn chạy tiếp. Không đổi app, dữ liệu, API hay migration.
- Trên máy (Node 22.12.0, macOS, PostgreSQL 14): `npm run test:db` **135/135**; `test:e2e` với `localization` và `scroll-navigation` trên Chromium desktop **11/11**; `test:seo -- enabled` **5/5**; 5 unit mới trong `tests/test-run-cleanup.test.ts`.
- Ngắt giữa chừng, kiểm thư mục và tiến trình con còn lại: SIGTERM lúc đang build và lúc chạy `test:db`, Ctrl+C lúc Playwright đang chạy, lúc build SEO và khi mở preview, SIGHUP lúc Playwright đang chạy. Không còn thư mục tạm hay tiến trình nào. Lượt test lỗi và thiếu `PG_BIN` cũng sạch; `TEST_KEEP_TEMP=1` giữ lại đúng thư mục.
- CI GitHub trên nhánh, trước khi gộp đợt 9B: **657 ca browser qua, 9 bỏ qua**. Ngày 24/12/2026 gộp với bản dọn đơn giản hơn của đợt 9B: test lỗi chỉ giữ log PostgreSQL ở `artifacts/postgres-failed.log`, không giữ cả database.
- Giới hạn: chưa chạy toàn bộ bộ browser trên máy; hai cấu hình SEO còn lại, Firefox và WebKit chưa chạy. `kill -9` hoặc mất điện vẫn để lại thư mục.
- Đã rà tài liệu: cập nhật README và [bảo trì source](11-source-maintenance.md); catalog, landing và preview không cần đổi.
