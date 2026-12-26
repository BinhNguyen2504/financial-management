# Quỹ an toàn — 19/10/2026

## Kiểm tra số tiền giao dịch — 02/11/2026

Gửi form Ghi giao dịch khi chưa nhập tiền hiển thị “Nhập số tiền giao dịch.” ngay dưới ô, đặt `aria-invalid`, liên kết hướng dẫn bằng `aria-describedby` và focus về ô tiền. Toast dùng “Kiểm tra các trường được đánh dấu.”, không đưa JSON kiểm tra dữ liệu ra giao diện. Số 0 hoặc quá 24 chữ số có thông báo riêng; các lỗi này dừng trước khi gọi API xem trước/lưu. Giữ các lựa chọn và ghi chú; sửa số tiền rồi tiếp tục xem trước và xác nhận lưu. Áp dụng cho form ghi/sửa giao dịch và vi/en, không đổi quy tắc số tiền phải lớn hơn 0.

Đã rà catalog, landing copy và preview minh họa: phạm vi module và hướng dẫn lỗi tại trường hiện có vẫn đúng, không cần thêm thao tác giả lập trên preview. Preview tiếp tục chỉ dùng dữ liệu cố định. README, UX và tài liệu phản hồi cập nhật cùng bản sửa. Kết quả kiểm tra local xem [Validation](../07-validation.md).

`/funds` cung cấp Emergency (biến cố lớn), Rainy Day (phát sinh nhỏ), Sinking (chi phí thiết yếu đã biết trước). Mục tiêu mua sắm/cuộc sống nằm ở Financial Goals riêng. Nội dung hướng dẫn tham khảo [CFPB](https://www.consumerfinance.gov/an-essential-guide-to-building-an-emergency-fund/) và [MoneyHelper](https://www.moneyhelper.org.uk/en/blog/everyday-money/sinking-funds-explained). Phân biệt ba quỹ là cách tổ chức sản phẩm; số tháng và ưu tiên do người dùng chọn.

Tinh chỉnh 26/10/2026: nguồn CFPB/MoneyHelper dùng `.external-link` chung với Cài đặt và Thu nhập, có chữ đậm, màu theo theme, gạch chân luôn hiện và phản hồi hover/focus. Chữ được xuống dòng trên mobile, giữ đích mở tab mới; cùng thành phần hướng dẫn xuất hiện ở onboarding và chi tiết quỹ.

## Thiết lập và nguồn

Giới thiệu → chọn hũ sinh hoạt → nhập ba hệ số x → xếp ưu tiên bằng nút → xem trước → xác nhận. GET không tự tạo sổ. Living expense cộng mức cấu hình hiệu lực của hũ chi tháng đang hoạt động, bỏ qua ngoại lệ theo tháng và hũ tích lũy. Snapshot giữ ID/tên/mức hũ, tháng, expenseVersion. x là chuỗi thập phân dương tối đa hai chữ số lẻ; mục tiêu làm tròn lên VND, mỗi mục tiêu/số dư không quá 24 chữ số. Không có số mặc định từ ảnh Notion.

Mức sinh hoạt bằng 0 hoặc hũ không phù hợp chặn áp dụng. Nguồn đổi hiển thị thông báo, không đổi mục tiêu cho đến xác nhận. Đổi x có thể giữ snapshot cũ hoặc áp dụng nguồn mới. Lưu kiểm lại expenseVersion và tháng khi áp dụng nguồn; VERSION_CONFLICT / EXPENSE_VERSION_CONFLICT yêu cầu tải mới, giữ bản nháp và xem trước lại. Emergency đủ mấy tháng dùng snapshot đã xác nhận. Tổng còn thiếu là tổng phần thiếu từng quỹ; phần thừa quỹ khác không tự bù.

## Tiền và lịch sử

Sổ giao dịch Quỹ độc lập với Đầu tư/Chi tiêu; từ 26/11/2026 có thể lấy thêm số dư từ danh mục Tiết kiệm đã gắn (xem cuối trang). Nơi giữ riêng dùng chung, số dư riêng từng quỹ. Số dư ban đầu phải là giao dịch đầu tiên tại cặp quỹ/nơi giữ. Hỗ trợ thêm, rút, chuyển cùng quỹ hoặc liên quỹ. Chuyển nguyên tử, giữ tổng, không tính là góp mới. Thêm tiền khác số dư ban đầu trong tổng đóng góp.

Thời điểm hiển thị Việt Nam, persist ISO timestamp; mặc định hiện tại và không nhận tương lai. Rút/chuyển cần lý do. Sửa/hủy cần lý do, giữ mọi revision; replay theo thời điểm và thứ tự ghi gốc khi trùng thời điểm. Mọi số dư phải không âm ở mọi bước. Nơi giữ chỉ ngừng khi mọi quỹ tại đó bằng 0; có thể khôi phục. Giao dịch cũ có thể đối soát tại nơi đã ngừng nếu kết quả vẫn bằng 0.

Danh sách có tìm kiếm/lọc quỹ, loại, nơi giữ, ngày và 10 dòng/trang. Chi tiết có Hướng dẫn/Giao dịch/Nơi giữ tiền/Lịch sử; parent giữ tab, bộ lọc và vị trí khi dialog con lưu/đóng.

## API và bảo toàn dữ liệu

- `GET /api/v1/funds`: book, state, nguồn hiện tại, đề xuất living expense và cờ thay đổi.
- `POST /api/v1/funds/preview`: `{ id, expectedVersion, action }`, không ghi.
- `POST /api/v1/funds/commands`: cùng payload; retry cùng ID/payload trả kết quả cũ.
- Actions: configure, saveLocation, postTransaction, reviseTransaction (replacement null là hủy).

API trả 401/403/409/422/503 theo chuẩn app, private/no-store, cookie Origin và Bearer Auth. Owner chỉ lấy từ Auth server. Transaction dùng RLS và khóa Expenses trước Fund, đồng bộ với restore. Schema nằm trong `src/domain/funds/schema.ts`; migration `202610190001_funds.sql` chỉ thêm dữ liệu cấu trúc, không seed. Sửa/hủy/audit/cấu hình/command là append-only.

Backup tại Cài đặt: V2 có đầy đủ Fund; V1 nhập với Fund trống. Validator dựng lại lịch sử Fund để phát hiện cấu hình/số dư bị sửa. Không có nhập offline, lãi tự động hoặc kết nối ngân hàng. Dữ liệu ở RAM của view, refresh foreground dùng helper chung và giữ bản nháp khi mất mạng. Lỗi xác thực gỡ dữ liệu khỏi view và về đăng nhập.

## Minh họa và riêng tư

Cây Emergency, ô Rainy Day và cầu Sinking biến đổi theo tỷ lệ thực, mốc 25/50/75/100 với biến đổi nhỏ ở giữa. Chỉ hiệu ứng ngắn sau lưu thành công, reduced motion giữ hình tĩnh. Privacy Mode che số tiền và trợ năng; tỷ lệ và hình vẫn hiện. Số vượt 100% ghi chính xác, hình giới hạn mức hoàn thiện.

Triển khai cloud cần migration trước source mới. Chứng cứ kiểm thử và giới hạn môi trường xem `../07-validation.md`; trạng thái source không khẳng định deployment hay thiết bị vật lý.

## Dữ liệu review — 19/10/2026

Generator `scripts/lib/fund-review-data.ts` dùng domain thật để dựng cả lịch sử trước khi sinh SQL. Bộ mẫu tham khảo mục tiêu 54/42/54 triệu và phân bổ Rainy Day từ ảnh Notion; mọi số dư/ngày/giao dịch là minh họa. Living expense chụp mức cấu hình của năm hũ đang có (6 triệu/tháng), không sửa Chi tiêu để khớp 9 triệu trong ảnh. Hệ số cuối 9/7/9; Emergency 27 triệu (50%), Rainy Day 44,1 triệu (105%), Sinking 13,5 triệu (25%). Có chuyển liên quỹ, sửa/hủy, cấu hình trước/sau, nơi giữ đã ngừng và nơi giữ trống.

Nạp riêng Fund yêu cầu marker bốn module trước cùng dataset và Fund trống; nạp lại đúng bộ giữ chỉnh sửa review. SQL kiểm lại phiên bản, tháng và từng hũ nguồn trong transaction. Runtime CLI backup đúng owner trước và read-back qua RLS; không tự migration. Bộ reset 35 bảng và biên nhận restore tùy schema có guard owner/dataset/xác nhận riêng; không chạy trong seed. Hướng dẫn ở `../10-sample-data.md`. Catalog, landing và public preview đã được đối chiếu: vẫn dùng dữ liệu cố định riêng, không lấy bộ private của owner.

## Help theo ngữ cảnh — 20/10/2026

Help tái sử dụng guides hiện có cho định nghĩa và nguyên tắc ba quỹ. Giải thích nguồn sinh hoạt đã xác nhận, hệ số, số dư độc lập, nơi giữ và giao dịch. Mục tiêu riêng đã có source từ 30/10/2026; xem phần liên kết Mục tiêu bên dưới. Xem [Help theo từng trang](help.md).

## Quy chuẩn giao diện dùng chung — 20/10/2026

Form có chỉ báo bắt buộc, lỗi tại trường và tổng hợp lỗi có liên kết; tiền nguyên được chuẩn hóa khi blur/submit. Sửa dữ liệu không thay đổi vô hiệu xem trước/lưu. Nút hủy/lưu và thao tác giao dịch có icon, hủy giao dịch có nhấn mạnh nguy hiểm. Giữ nguyên wizard cấu hình, công thức quỹ và lịch sử; bảng dùng bộ căn cột chung. Xem [đối chiếu phản hồi toàn ứng dụng](interface-feedback-2026-10-19.md).

## Minh họa theo chủ đề — 21/10/2026

Khu vườn giữ cây/tán ô/cây cầu; Dòng nước dùng hồ dự trữ đầy dần, mái che mở rộng dưới mưa và thuyền tiến về bến. Kim ngân có chồng xu cao dần (Emergency), túi dự phòng đầy dần có khiên bảo vệ (Rainy Day) và rương tích lũy đầy dần (Sinking). Lửa ấm có bếp lửa ấm dần (Emergency), đèn dưới mái che sáng dần (Rainy Day) và đốm lửa tiến về đèn đích (Sinking). Đất lành có nền đá xây cao dần (Emergency), mái trú đất nung mở rộng (Rainy Day) và đá xếp tiến lên bậc thang đến đích (Sinking). Năm bộ cùng nhận tỷ lệ đã giới hạn cho hình vẽ; dữ liệu/số dư và mốc 0/25/50/75/100% giữ cách tính hiện có. Vượt mục tiêu chỉ giới hạn hình ở 100%. Che tiền không che tỷ lệ. Nhãn trang trí theo chủ đề, hướng dẫn nghiệp vụ giữ nguyên. Xem [themes](themes.md).

## Xem trước giao dịch và phản hồi — 21/10/2026

Xem trước nêu loại giao dịch cùng bảng các số dư/mục tiêu thực sự đổi, đối chiếu Trước–Sau và mức tăng giảm. Nơi giữ tiền, nguồn mức sinh hoạt và giao dịch gốc nằm trong Chi tiết có thể mở. Tiền VND được đọc ngay dưới ô; hệ số x giữ dạng số. Lỗi tại trường hoặc form, toast kết quả và footer cố định dùng cùng quy chuẩn chung; không ghi từ bước xem trước.

## Anh/Việt — 22/10/2026

Giao diện, Help và thông báo dùng ngôn ngữ trong Cài đặt; định dạng vi-VN/en-GB, vẫn VND và giờ Việt Nam. Tên/ghi chú và dữ liệu tài chính giữ nguyên. Không có migration hay đổi cấu trúc backup. Xem [đặc tả ngôn ngữ](localization.md).

## Bố cục và cuộn — 23/10/2026

Tab chi tiết một hàng cuộn ngang, giữ nhãn đầy đủ và đưa mục đang chọn vào tầm nhìn bằng cuộn nội bộ. Phân trang giao dịch được rà soát cùng nhóm điều khiển mobile. Xem [ma trận rà soát](layout-scroll-2026-10-23.md).

## Minh họa và bố cục tiêu đề — 26/10/2026

Tiêu đề luôn có cảnh bảo vệ riêng cho năm theme: cây/khiên, hải đăng, két dự phòng, vòm nến, vòm đá che mầm cây. Hình trang trí tĩnh, không biểu thị tỷ lệ giả; tiến độ thật vẫn do `ProgressScene` ở từng thẻ đảm nhiệm. Hình dùng tỷ lệ lớn chung với các trang tài chính; Nơi giữ tiền/Điều chỉnh mục tiêu ở hàng riêng khi đã thiết lập quỹ. Không đổi cấu hình, số tiền hoặc cách tính mục tiêu. Xem [tỷ lệ minh họa](themes.md).

## Tổ chức source — 28/10/2026

Quỹ tách action/controller/trường nhập/preview và hook workspace. Transaction helpers dùng chung vẫn giữ kiểm migration, khóa Chi tiêu trước Quỹ, timestamp gốc khi phút nhập không đổi và retry cùng command. Không đổi HTTP/schema hoặc áp migration cloud. Xem [hướng dẫn bảo trì](../11-source-maintenance.md) và [bằng chứng kiểm tra](../07-validation.md).

### Nhất quán toàn ứng dụng — 28/10/2026

Đã đối chiếu nội dung, cỡ chữ, dialog/menu và bộ chọn kỳ với [quy tắc dùng chung](usability-consistency-2026-10-28.md). Giữ quy tắc nghiệp vụ, lịch sử và giới hạn chức năng; kết quả kiểm chứng ghi riêng theo môi trường.


## Responsive và nội dung phổ thông — 29/10/2026

Phần xây quỹ, hũ cấu thành, chi tiết xem trước và lịch sử dùng thành phần mở rộng chung. Số liệu, xác nhận nguồn và giao dịch không đổi; thông báo lưu chưa xác nhận được rút gọn. Xem [quy tắc và kiểm chứng](responsive-disclosures-2026-10-29.md).

## Tinh chỉnh bố cục — 30/10/2026

Card Nền tảng sinh hoạt phân cấp số tiền/tháng, tháng đã xác nhận và các hũ cấu thành; Help nằm cạnh tiêu đề. Bước đầu Điều chỉnh có vùng **Nguồn mức sinh hoạt** riêng với checkbox và mô tả trạng thái, tách khỏi fieldset **Các hũ tính vào mức sinh hoạt**. Khi giữ snapshot cũ, danh sách hũ bị vô hiệu; bật cập nhật mới cho chọn nguồn. Xem trước và xác nhận vẫn bắt buộc.

Ba quỹ dùng chung bố cục chi tiết: giao dịch căn phải số tiền cùng cột, nút Sửa/Hủy có icon và chữ; các bộ lọc phụ trong dialog mở theo nhu cầu, ô tìm kiếm luôn hiện. Danh sách ngoài trang mở sẵn bộ lọc. Nơi giữ có tên/trạng thái, nút Sửa ngắn với tên trợ năng đầy đủ và các dòng nhãn/số dư cân cột. Lịch sử vẫn là audit chung của sổ, tách hành động, thời điểm ghi, phiên bản và số tiền; mở từng mục để xem cấu hình, giao dịch trước/sau, nơi nguồn/nhận và lý do sửa/hủy. Tiền dùng privacy formatter, nhãn vi/en. Các thành phần này áp dụng cả danh sách ngoài trang và dialog ba quỹ.

Đã rà soát catalog và nội dung giới thiệu/Help preview: làm rõ mức sinh hoạt đã xác nhận và bước áp dụng nguồn; giữ số liệu preview cố định, không gọi API tài chính của tài khoản. Thay đổi giao diện không cần migration. Bằng chứng kiểm tra local và giới hạn xem [Validation](../07-validation.md).

## Liên kết Mục tiêu — 30/10/2026

Mục tiêu đã có source. Từng Quỹ là nguồn chỉ đọc cho cột mốc tài chính; không chia cho chi dùng. Không đổi số dư, cấu hình, nơi giữ hoặc sổ Quỹ. Backup V3 chứa cả hai module, không cộng các sổ thành tài sản ròng. Xem [Goals](goals.md).

## Cột tiền và thao tác giao dịch — 02/11/2026

Danh sách ngoài trang và tab Giao dịch trong chi tiết cả ba quỹ dùng hai nút chỉ có icon: bút để sửa, thùng rác để hủy. Mỗi nút 44×44px, cách nhau 8px, có tên trợ năng và tooltip `title` đầy đủ bằng vi/en. Nút vẫn mở form sửa/hủy với lý do, xem trước và xác nhận; không hủy trực tiếp từ danh sách.

Từ 26/11/2026, tooltip `title` được thay bằng [tooltip chung](../04-ux-direction.md#tooltip-cho-nút-chỉ-có-icon--26112026) (cùng nội dung, hiện khi rê chuột hoặc đến bằng Tab).

Vùng nội dung trên 700px có ba cột thông tin, tiền và thao tác 96px; tiền và thao tác căn giữa dọc hàng, tiền căn phải với chữ số đều. Từ 481–700px, thao tác nằm ở hàng riêng; tối đa 480px, loại giao dịch và tiền ở hàng đầu, thông tin ở dưới, thao tác cuối. Hai nút luôn cạnh nhau. Ghi chú và tiền dài được xuống dòng trong phần riêng, không che nút hoặc làm tràn trang; Privacy Mode giữ cách che tiền hiện có.

Đã đối chiếu README, catalog, landing copy/Help preview và hướng UX. Public preview vẫn chỉ minh họa số dư quỹ bằng dữ liệu cố định, không giả lập nút sửa/hủy trên dữ liệu preview và không gọi API tài chính. Không đổi API/schema, backup hoặc ranh giới Auth. Bằng chứng local xem [Validation](../07-validation.md).

## Nhóm thao tác và khả năng phóng chữ — 02/11/2026

Nút bắt đầu xây quỹ tách khỏi mô tả và ghi chú; lỗi tải/thử lại có khe tối thiểu 16px. Footer cấu hình/giao dịch dùng Modal chung với khe 12px và bố cục mobile ba nút; bước ưu tiên dùng tên co giãn, hai nút 44px và khe 8px. Giữ cột giao dịch 96px = 44 + 8 + 44. Nhãn Help dài xuống dòng ở chữ 200% để giữ trong viewport. Không đổi tính tiền, nguồn sinh hoạt, dữ liệu hay bước xác nhận. Xem [rà soát toàn ứng dụng](action-layout-2026-11-02.md).

### Cải thiện thao tác — 04/11/2026

Đối chiếu [thiết kế dùng chung](workspace-comfort-2026-11-04.md): đầu trang gọn, bảo vệ nháp và giữ ngữ cảnh xem theo tài khoản trong phiên. Các lựa chọn nghiệp vụ, dữ liệu và lịch sử hiện có được giữ. Phần khôi phục/làm trống nằm sau lựa chọn giao diện trong Cài đặt; không thay điều kiện restore/reset.

### Tối ưu tải dữ liệu — 04/11/2026

Đối chiếu [hợp đồng dùng chung](performance-2026-11-04.md): đọc snapshot/projection, phản hồi view sau commit cho sáu sổ, chi tiết Báo cáo theo metric và foreground chống tải lặp ở Cài đặt. Giữ quy tắc tiền, lịch sử, phiên bản và owner/RLS; không thêm migration hoặc suy ra trạng thái cloud.


## Nội dung cho người dùng phổ thông — 04/11/2026

Đã rà soát cách gọi, hướng dẫn bắt đầu/đọc số liệu và khả năng tìm thao tác theo [bảng đối chiếu nội dung và tác vụ](friendly-content-2026-11-04.md). Giữ nguyên nghiệp vụ và dữ liệu; kết quả kiểm chứng mới ghi riêng trong nhật ký validation.

## Nguồn từ Tiết kiệm và số dư khả dụng — 26/11/2026

### Gắn danh mục

**Thêm nơi giữ tiền** có **Loại nguồn**: *Nơi giữ riêng* (như trước) hoặc *Danh mục Tiết kiệm*. Nhánh sau chọn một danh mục **tiền mặt hoặc tiền gửi** đang hoạt động và chưa gắn, rồi chọn quỹ. Không gồm vàng vì giá trị đổi theo giá nhập. Mỗi danh mục gắn đúng một quỹ tại một thời điểm; một quỹ gắn được nhiều danh mục. Sau khi tạo được đổi tên, đổi quỹ, ngừng (gỡ liên kết) và khôi phục; không đổi danh mục hoặc loại nguồn. Chỉ tạo mới và khôi phục yêu cầu danh mục còn hoạt động; đổi tên hoặc quỹ vẫn được khi danh mục đã lưu trữ hay không còn.

Số dư quỹ = giao dịch trong sổ Quỹ + số đang có của danh mục đã gắn tại ngày hôm nay (tiền mặt: số dư; tiền gửi: gốc còn lại). Phần liên kết không phải góp mới, không có giao dịch Quỹ và không nhận ghi/chuyển tại nơi giữ đó. Danh mục không còn (ví dụ sau khi làm trống Tiết kiệm) được tính 0 và báo rõ trên thẻ nơi giữ. Quỹ có liên kết đạt mục tiêu hiển thị **100% · Đã đủ mức dự phòng**, số tiền vẫn là số thật; quỹ không liên kết giữ cách hiển thị tỷ lệ vượt 100%.

### Cảnh báo ở Tiết kiệm

Xem trước ghi, sửa hoặc hủy giao dịch Tiết kiệm so tổng từng quỹ trước và sau. Quỹ nào giảm tổng thì hiện cảnh báo gồm số trước/sau, phần còn thiếu so với mục tiêu (hoặc vẫn đủ) và từng danh mục thay đổi; phải chọn **Tôi đã hiểu và vẫn muốn lưu** mới xác nhận được. Chuyển giữa hai danh mục cùng gắn một quỹ không cảnh báo. Xác nhận chỉ lưu giao dịch Tiết kiệm; sổ Quỹ không bị ghi thêm, quỹ hiện số còn lại.

Server tính lại khi lưu: thiếu `acknowledgedFundsVersion` hoặc sổ Quỹ đã đổi so với lúc xem trước trả 409 `FUND_IMPACT_CONFIRMATION_REQUIRED`, không ghi. Gửi lại cùng ID và nội dung vẫn trả kết quả đã lưu. Ghi Tiết kiệm khóa Savings → Fund theo thứ tự toàn cục của restore/reset.

### Số dư khả dụng khi ghi giao dịch

Dưới **Nơi giữ tiền** (hoặc **Nơi nguồn**) hiện “Số dư khả dụng” của đúng cặp quỹ/nơi giữ đã chọn; chuyển tiền hiện thêm số đang có tại **Nơi nhận**. Đổi quỹ hoặc nơi giữ cập nhật ngay, tuân theo chế độ che tiền. Khi sửa giao dịch, đây là số dư hiện tại (đã gồm giao dịch đang sửa). Danh sách chỉ có nơi giữ riêng; quỹ có liên kết kèm ghi chú số lấy từ Tiết kiệm.

### Dữ liệu

Liên kết nằm trong dữ liệu nơi giữ: `savings { categoryId, fundId }` và `linkHistory` (thời điểm, quỹ, trạng thái) để Báo cáo chỉ tính liên kết trong khoảng đã áp dụng. Không cần migration, backup vẫn V3.

## Thiết lập theo số tháng — 18/12/2026

Hộp **Thiết lập Vườn an toàn** còn hai bước: (1) chọn các hũ chi tháng vẫn phải chi khi mất thu nhập; (2) **Muốn đủ sống mấy tháng?** với 3 / 6 / 9 / Khác, số tiền cần có hiện ngay dưới lựa chọn. Quỹ phát sinh và Quỹ chi dự kiến là tùy chọn (đánh dấu rồi nhập số tháng); khi dùng từ hai quỹ, có bước 3 xếp ưu tiên. Lần thiết lập đầu lưu ngay; thay đổi sau vẫn có xem trước.

Hệ số `"0"` của `rainy_day`/`sinking` nghĩa là chưa dùng quỹ đó (mục tiêu 0, thẻ hiện **Chưa đặt mục tiêu / Đặt mục tiêu**); Quỹ khẩn cấp vẫn phải lớn hơn 0. Không đổi cách tính mục tiêu hay dữ liệu cũ. Khi chưa có hũ nào, hộp thoại hướng đến **Tạo hũ trước** thay vì cho nhập ước tính chi phí sinh hoạt (ước tính cần một dạng dữ liệu mới, chưa làm). Cách gọi "Living expense" đổi thành **Chi phí sinh hoạt**.

## Số tháng không có số 0 thừa — 19/12/2026

"Quỹ khẩn cấp đủ trang trải" ghi số tháng bỏ số 0 ở cuối phần thập phân ("4,5 tháng", "3 tháng") theo ngôn ngữ đang chọn. Giá trị lưu và API vẫn là chuỗi thập phân hai chữ số như cũ.

## Khối số chính — 25/12/2026

"Tổng dự phòng" là khối nền đậm; ba số còn lại nằm cạnh (máy tính) hoặc thành từng hàng (điện thoại). Số và cách tính không đổi ([đợt 9, phần B](ux-round-9b.md#bốn-trang-còn-lại--25122026)).

## Một hàng nút trên điện thoại — 25/12/2026

Trên điện thoại, **Nơi giữ tiền** và **Điều chỉnh mục tiêu** nằm trong **Thao tác khác**, cạnh **Ghi giao dịch**. Máy tính giữ nguyên ba nút ([đợt 9, phần B](ux-round-9b.md#đầu-trang-gọn-trên-điện-thoại--25122026)).

## Giao diện mới — 25/12/2026

Trang theo cùng kiểu với các sổ khác ([quy ước](../04-ux-direction.md#quỹ-an-toàn-mục-tiêu-báo-cáo-cài-đặt-mới--25122026)).

- **Số chính là số tháng đủ sống:** "Nếu ngừng có thu nhập, bạn đủ sống 4,5 tháng", kèm số tiền của Quỹ khẩn cấp và mức cần mỗi tháng. Mỗi chiếc hũ nhỏ là một tháng của mục tiêu, tối đa 12 hũ. Khi chưa có mức sinh hoạt, trang nói cần gì để tính.
- Thẻ trắng mở đầu bằng **Ghi giao dịch** và **Thao tác khác**, rồi tới Tổng dự phòng, Tổng mục tiêu và số còn thiếu.
- **Việc nên làm tiếp** có nút Thêm tiền cho đúng quỹ. Ba thẻ quỹ giữ hình theo chủ đề, Chi tiết và Thêm tiền.
- Mức sinh hoạt tháng và các hũ tạo ra nó, lịch sử, lọc và nơi giữ tiền vẫn ở trên trang.
- Phần trăm bỏ số 0 thừa: "50%" thay cho "50,00%".

Không đổi cách tính, dữ liệu hay API.

## Hình theo phần trăm vẽ lại — 26/12/2026

Mỗi hình có nét chấm cho thấy lúc đủ tiền trông ra sao, nên nhìn là biết còn thiếu bao nhiêu. Khoản góp đầu tiên đã thấy khác; từ 100% có dấu hoàn thành, phần vượt vẫn ghi bằng số. Bản vẽ ít chi tiết, nét dày để đọc được ở cỡ 76px trên điện thoại.

| Chủ đề | Quỹ khẩn cấp | Quỹ phát sinh | Quỹ chi dự kiến |
|---|---|---|---|
| Khu vườn | Mầm cây lớn thành cây, đủ tiền thì ra quả | Chiếc ô mở dần | Con đường tới lá cờ |
| Dòng nước | Giọt nước đầy dần | Xô hứng nước mưa | Thuyền đi tới bến |
| Kim ngân | Ba chồng xu | Túi tiền | Rương |
| Lửa ấm | Lửa trong lò | Đèn lồng | Năm ngọn đèn trên đường |
| Đất lành | Ngôi nhà xây từng viên gạch, đủ tiền thì có mái | Mái vòm đất | Bậc thang |

Bảng này thay cho các hình tả ở mục 21/10/2026. Hình vẫn lấy phần trăm thật, giữ nguyên khi ẩn số tiền, không thay cho chữ và số. Mã ở `features/funds/*-progress-scene.tsx`, mảnh vẽ dùng chung ở `components/drawing.tsx`. Không đổi cách tính, dữ liệu hay API.
