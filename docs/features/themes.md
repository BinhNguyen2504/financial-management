# Chủ đề giao diện — cập nhật 26/10/2026

## Trải nghiệm

Trong Cài đặt → Giao diện, chọn **Khu vườn — Xanh lục**, **Dòng nước — Xanh lam**, **Kim ngân — Vàng**, **Lửa ấm — Đỏ** hoặc **Đất lành — Nâu**. Năm thẻ có minh họa, mô tả, radio và dấu chọn; ba cột trên desktop, hai cột ở 561–900px, một cột dưới 561px. Chọn áp dụng ngay. Mỗi nhóm radio có một điểm Tab tại lựa chọn đang chọn; dùng phím mũi tên và Space để thao tác, gồm WebKit. Nhóm chế độ hiển thị riêng có Sáng/Tối/Theo hệ thống, dùng chung cho cả năm chủ đề. Chủ đề mặc định là Khu vườn, giữ lựa chọn chế độ cũ; chưa chọn thì Theo hệ thống.

Phạm vi gồm toàn bộ module, trạng thái trống, biểu đồ, dialog, Help, landing sau đăng nhập, login và trang mất kết nối. Landing dành cho khách tại `/` dùng nhận diện marketing sáng riêng, độc lập theme/mode; không ghi đè tùy chọn đã lưu. Minh họa, icon trang trí và lời dẫn gợi hình đi theo chủ đề. Tên module, hướng dẫn nghiệp vụ, màu cảnh báo/lỗi, emoji người dùng và logo thanh toán giữ nguyên. Logo, favicon, manifest và Open Graph giữ nhận diện thương hiệu.

## Màu và hình ảnh

Khu vườn giữ bảng màu hiện tại. Dòng nước sáng dùng nền #F2F7FA, bề mặt #FCFEFF, chữ #334957, chữ phụ #5B6F7C, primary #356B8A. Bản tối dùng #101D27, #172A35, #E4F0F5, #A8BDC9, #9CCBE2 tương ứng. Màu nền phụ chọn đủ sáng để chữ phụ có tương phản tối thiểu 4.5:1.

| Ngữ cảnh SVG | Dòng nước                          |
| ------------ | ---------------------------------- |
| garden       | Suối uốn lượn, đá cuội và gợn nước |
| jar          | Bình tích nước, dòng chia nhánh    |
| sprout       | Giọt đầu tiên tạo vòng sóng        |
| harvest      | Những dòng suối hợp lưu            |
| grove        | Chuỗi hồ tích nước                 |
| path         | Thuyền theo dòng về bến            |
| shelter      | Mái che bên mặt nước               |
| balance      | Hai bình nước cân bằng             |

Dòng nước có ba cảnh Quỹ riêng theo tỷ lệ thật: hồ dự trữ đầy dần, mái che dưới mưa mở rộng và thuyền về bến. Cùng công thức tỷ lệ/mốc tiến độ hiện tại; chỉ hình vẽ giới hạn ở 100%. Che tiền giữ tỷ lệ.

Chuyển màu 180ms sau thao tác chọn, phản hồi Quỹ ngắn khi lưu, không hoạt ảnh nền lặp. Giảm chuyển động tắt hiệu ứng.

## Kim ngân — bổ sung 21/10/2026

Sáng dùng nền `#FAF6EA`, bề mặt `#FFFDF6`, chữ `#51432B`, chữ phụ `#756449`, màu chủ đạo `#806018`. Tối dùng `#241E13`, `#30291B`, `#F7EFDC`, `#C6B791`, `#E2C16B` tương ứng. Chữ/nút dùng vàng trầm hoặc champagne để dễ đọc; ánh kim là hình trang trí tĩnh, không chớp hoặc chạy nền.

| Ngữ cảnh SVG | Kim ngân                             |
| ------------ | ------------------------------------ |
| garden       | Chồng xu tích lũy và đồng xu nổi bật |
| jar          | Túi tiền và chồng xu nhỏ             |
| sprout       | Đồng xu đầu tiên                     |
| harvest      | Rương tích lũy và các đồng xu        |
| grove        | Thỏi vàng xếp tầng                   |
| path         | Các đồng xu dẫn về rương             |
| shelter      | Kho xu trong khiên bảo vệ            |
| balance      | Hai đồng xu trên cân                 |

Quỹ: Emergency Fund có chồng xu cao dần, Rainy Day Fund có túi dự phòng đầy dần và khiên, Sinking Fund có rương đầy dần. Cả ba dùng cùng tỷ lệ và mốc tiến độ như hai chủ đề trước; vượt mục tiêu chỉ giới hạn hình, che tiền giữ tỷ lệ. Đây là minh họa giao diện, không thay đổi loại tài sản, số dư hoặc cách tính Quỹ.

## Lửa ấm — bổ sung 22/10/2026

Sáng dùng nền `#FBF4F0`, bề mặt `#FFFCFA`, chữ `#543F3B`, chữ phụ `#7C5F58`, màu chủ đạo `#A34636`. Tối dùng `#291B1A`, `#352423`, `#FAEAE4`, `#D0B2A8`, `#F0AB97` tương ứng. Đỏ gạch và san hô tạo cảm giác ấm; màu cảnh báo/lỗi và trạng thái tài chính giữ token hiện có, kèm chữ/biểu tượng theo từng thao tác. Không có hoạt ảnh lửa hoặc nền lặp.

| Ngữ cảnh SVG | Lửa ấm                                   |
| ------------ | ---------------------------------------- |
| garden       | Bếp lửa ngoài trời và củi giữ ấm         |
| jar          | Đèn lồng và than hồng                    |
| sprout       | Đốm lửa đầu tiên                         |
| harvest      | Dãy đèn lồng                             |
| grove        | Núi lửa và dòng dung nham tĩnh cách điệu |
| path         | Đèn lồng dẫn lối                         |
| shelter      | Bếp lửa trong mái vòm                    |
| balance      | Hai đèn lồng trên cân                    |

Quỹ: Emergency Fund có bếp lửa ấm dần; Rainy Day Fund có đèn sáng dần dưới mái che; Sinking Fund có đốm lửa tiến về đèn đích. Dùng cùng tỷ lệ, mốc tiến độ và giới hạn hình ở 100%; số liệu thật và che tiền giữ nguyên. Minh họa không thay đổi nội dung hướng dẫn nghiệp vụ.

## Đất lành — bổ sung 22/10/2026

Sáng dùng nền `#F8F4ED`, bề mặt `#FFFCF7`, chữ `#514337`, chữ phụ `#74614F`, màu chủ đạo `#79583D`. Tối dùng `#241F1A`, `#302921`, `#F3EADF`, `#C5B5A1`, `#D7B38A` tương ứng. Bộ hình dùng nâu đất, cát, đá và đất nung; lấy cấu trúc địa hình làm đặc trưng, không dùng cây lá làm hình chính.

| Ngữ cảnh SVG | Đất lành                      |
| ------------ | ----------------------------- |
| garden       | Đồi, tầng đất và đá cuội      |
| jar          | Bình đất nung và viên đá      |
| sprout       | Viên đá đầu tiên trên nền đất |
| harvest      | Ruộng bậc thang               |
| grove        | Dãy núi với lớp địa tầng      |
| path         | Bậc đá dẫn lên cột mốc        |
| shelter      | Mái trú vòm đất nung          |
| balance      | Hai viên đá trên cân          |

Quỹ: Emergency Fund có nền đá cao dần; Rainy Day Fund có mái trú đất nung mở rộng; Sinking Fund có đá xếp tiến lên bậc thang đến đích. Dùng cùng tỷ lệ/mốc tiến độ, hình giới hạn ở 100%; số liệu vượt mục tiêu và che tiền giữ nguyên. Không thay đổi thuật ngữ, hướng dẫn nghiệp vụ, màu trạng thái tài chính hoặc nhận diện thương hiệu. Chuyển động chỉ theo thao tác, tôn trọng giảm chuyển động.

## Lưu tùy chọn và tương thích

- `VisualTheme = forest | water | gold | fire | earth`, cấu hình chung `visualThemes`; `fm-visual-theme`/`data-visual-theme` độc lập với `fm-theme`/`data-theme`.
- Lưu trong localStorage theo origin; cùng tab cập nhật qua sự kiện nội bộ, tab khác qua storage event. Không đồng bộ tài khoản; không thêm API/migration/backup fields.
- Không remount workspace, giữ state, bộ lọc và bản nháp. Không ghi dữ liệu tài chính vào localStorage.
- Storage bị chặn: vẫn đổi trong phiên của tab. Giá trị chủ đề lạ về forest, chế độ lạ về system.
- Script parser chọn trước paint. Cùng markup SVG/text ở server/client, CSS chỉ hiện nhánh đúng. React quản lý metadata theme-color; lựa chọn system theo media query.
- Trang offline đọc cùng tùy chọn và theo thay đổi hệ điều hành. Cache `fm-offline-v7` vẫn chỉ chứa `/offline.html`; không hỗ trợ nhập/đồng bộ tài chính ngoại tuyến.

## Bộ năm chủ đề

Khu vườn, Dòng nước, Kim ngân, Lửa ấm và Đất lành đều đã có lựa chọn trong mã nguồn. Không hiển thị thẻ chưa dùng được. Trạng thái triển khai mã nguồn không xác nhận cloud/deployment hoặc thiết bị vật lý.

## Kiểm chứng

Xem [lịch sử validation](../07-validation.md). Kiểm thử trình duyệt local, dữ liệu tổng hợp và Auth contract double không xác nhận cloud/deployment, Auth thật hoặc thiết bị vật lý.

## Logo và lời dẫn đa ngôn ngữ — 22/10/2026

Logo ứng dụng đổi sang hũ tích lũy/đồng xu dùng than `#292724` và ngà `#F7F3EB`, đảo theo sáng/tối. SVG và PNG/favicon/PWA dùng cùng hình, không gắn màu riêng với forest hoặc theme khác. Icon cài app dùng nền than. Copy của cả năm theme trong app có Anh/Việt; minh họa và công thức tiến độ giữ nguyên. Ngôn ngữ độc lập theme/mode, xem [đặc tả](localization.md).

## Minh họa Tiết kiệm và Đầu tư — 26/10/2026

Hai trang có mười cảnh SVG riêng, thay cho việc cùng dùng `grove`. Mỗi cảnh khác bố cục và vật thể, dùng bảng màu sáng/tối sẵn có:

| Chủ đề    | Tiết kiệm                      | Đầu tư                              |
| --------- | ------------------------------ | ----------------------------------- |
| Khu vườn  | Nhà kính ươm mầm trong chậu    | Vườn cây ăn quả và giỏ thu hoạch    |
| Dòng nước | Mây mưa, phễu và bồn hứng nước | Hai thuyền buồm trên những lớp sóng |
| Kim ngân  | Heo đất nhận đồng xu           | Cân phân bổ đồng xu và thỏi vàng    |
| Lửa ấm    | Đèn lồng bao bọc ngọn lửa      | Lò nung và các bình gốm             |
| Đất lành  | Chum đất nung và hũ nhỏ        | Cầu đá nhiều trụ giữa đồi núi       |

`src/components/asset-scene.tsx` dùng chung cho tiêu đề trang và preview thành viên. CSS chọn cảnh trước khi vẽ; không đọc localStorage trong component, không hoạt ảnh hoặc gọi API. Hình chỉ trang trí, ẩn với trình đọc màn hình; không biểu thị số dư, lợi nhuận hay tiến độ thực tế. Trạng thái trống dùng cảnh hũ tích góp ở Tiết kiệm và cảnh khởi đầu ở Đầu tư, khác hình tiêu đề. Minh họa Đầu tư cũng hiện ở màn hình nhỏ. Preview khách vẫn dùng nhận diện marketing riêng và dữ liệu cố định.

## Tiêu đề có minh họa đồng bộ — 26/10/2026

Năm trang tài chính dùng `illustrated-heading` với vùng chữ, hình và nút thao tác riêng. Trên 700px, hình 240–320px cạnh chữ; dưới hoặc bằng 700px, chữ rộng toàn hàng và hình 216px ở hàng riêng, có nền tỏa nhẹ theo theme. Đây là kích thước khung SVG; vật thể có khoảng thở trong viewBox. Các trang dự kiến cũng dùng bố cục này và giữ nguyên trạng thái đang phát triển. Tổng quan đã có khối chào mừng/hình lớn riêng; Cài đặt và Hồ sơ giữ tiêu đề chức năng.

Chi tiêu dùng cảnh `jar` theo theme. Quỹ an toàn dùng `SafetyScene` riêng: cây và khiên bảo vệ (Khu vườn), hải đăng (Dòng nước), két dự phòng (Kim ngân), nến trong vòm che (Lửa ấm), vòm đá che mầm cây (Đất lành). Không dùng tỷ lệ giả cho tiêu đề Quỹ; các thẻ `ProgressScene` vẫn phản ánh tiến độ thực tế. Cảnh mới khác nhà kính/bồn nước/heo đất/đèn lồng/chum của Tiết kiệm và các cảnh Đầu tư.

Preview thành viên dùng hình cho cả năm module, khung tối đa 160px để hợp giao diện thu nhỏ; preview khách không đổi nhận diện. SVG là trang trí tĩnh và ẩn với trình đọc màn hình; lựa chọn theme vẫn bằng CSS, không thêm API hoặc dữ liệu tài khoản.

Từ 25/12/2026, Mục tiêu và Báo cáo cũng dùng `illustrated-heading`, với cảnh `path` và `balance` có sẵn trong năm chủ đề. Trong ứng dụng, hình rộng 128px và chỉ hiện từ 701px ([quy ước](../04-ux-direction.md#một-bộ-cỡ-dùng-chung--25122026)).

## Lời nhắn dùng chung giữa các theme — 02/11/2026

Bộ bảy câu đổi theo ngày được thay bằng 200 câu tự viết Việt/Anh, tối đa 35 từ mỗi bản, dùng chung toàn bộ theme để tăng độ đa dạng. Theme chỉ đổi màu nền/nhãn/dấu ngoặc kép SVG; nội dung giữ ID khi đổi theme. Chữ serif nghiêng có vai trò riêng, không emoji hoặc animation. Chuyển trang/reload mới lấy câu tiếp theo. Các mô tả lời nhắn theo ngày trong lịch sử là hành vi trước thay đổi này. Xem [đặc tả quote](quotes.md).

### Font quote tiếng Việt — 04/11/2026

Noto Serif italic 400 với latin/vietnamese thay font serif sẵn có trên thiết bị. Dấu, khoảng chữ và khoảng dòng dùng cùng cấu hình trên năm theme; quote trong preview dùng cùng component. Xem [quote](quotes.md).

## Bảng chọn gọn trong Cài đặt — 25/12/2026

- Ngôn ngữ, chế độ hiển thị và chủ đề nằm chung thẻ **Ngôn ngữ và giao diện**. Chế độ hiển thị là ba nút cạnh nhau; năm chủ đề là năm hình tròn trên một hàng.
- Mô tả chỉ hiện cho chủ đề đang chọn. Tên đầy đủ, ví dụ "Khu vườn — Xanh lục", vẫn là tên của từng nút cho trình đọc màn hình; chủ đề đang chọn có viền và dấu chọn.
- Khóa lưu, màu và cách áp dụng không đổi.

## Hình vẽ lại — 26/12/2026

Hình ba quỹ theo phần trăm vẽ lại cho cả năm chủ đề ([bảng từng hình](funds.md#hình-theo-phần-trăm-vẽ-lại--26122026)). Đầu tư của Kim ngân là chồng xu cao dần thay cho cái cân; của Lửa ấm là ba ngọn đèn thay cho lò gốm. Cảnh khởi đầu của Lửa ấm là ngọn nến, của Đất lành là mầm cây. Báo cáo, Mục tiêu và Chi tiêu khi chưa có hũ dùng một hình chung, chỉ đổi màu theo chủ đề. Các cảnh khác giữ nguyên.
