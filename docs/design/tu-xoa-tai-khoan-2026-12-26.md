# Thiết kế: tự xóa tài khoản

Ngày 26/12/2026. **Trạng thái: chủ dự án đã duyệt ngày 26/12/2026, chọn xóa ngay.** Đã có mã và tệp migration; nút đang tắt, migration chưa chạy trên Supabase. [Các bước bật](../operations/account-deletion-rollout.md)

Phần 1 đến 4 viết cho chủ dự án. Phần 5 đến 8 dành cho người viết mã.

## 1. Mục đích

App sẽ mở cho người lạ. Họ cần tự rời đi và mang theo dữ liệu mà không phải nhờ ai. Hiện người dùng phải nhắn chủ dự án, rồi chủ dự án [xóa tay](../operations/delete-account.md).

**Cần đạt**

- Người dùng tự xóa hẳn tài khoản trong Cài đặt: email đăng nhập, hồ sơ và mọi dữ liệu trong app.
- Không ai xóa được tài khoản của người khác. Không bấm nhầm mà mất tài khoản.
- Xóa hết hoặc không xóa gì.
- Người khác đang dùng app không bị ảnh hưởng.

**Không làm trong lần này**

- Tạm khóa tài khoản, khôi phục tài khoản đã xóa, hoặc xóa hộ người khác trong app.
- Đổi cách "Làm trống dữ liệu tài chính" đang chạy.

**Xem là thất bại nếu**: người dùng không hiểu mình sắp mất gì; hoặc app báo "đã xóa" khi còn sót dữ liệu.

## 2. Người dùng sẽ thấy gì

Cài đặt có thêm mục cuối cùng, dưới "Làm trống dữ liệu tài chính":

```
Xóa tài khoản
Xóa hẳn email, thông tin cá nhân và mọi dữ liệu của bạn.
Chỉ muốn bắt đầu lại? Dùng "Làm trống dữ liệu tài chính" ở trên.
[ Xóa tài khoản ]
```

Bấm vào mở hộp thoại hai bước.

```
Bước 1/2 · Trước khi xóa
Tài khoản: ten@vi-du.com

Sẽ mất, không lấy lại được:
 • Email đăng nhập và thông tin cá nhân
 • Dữ liệu ở mọi trang: thu, chi, tiết kiệm, đầu tư, quỹ, mục tiêu
 • Lịch sử thay đổi

[ Tải bản sao lưu ]   Nên tải nếu có thể bạn sẽ quay lại.

                     [ Giữ tài khoản ]  [ Gửi mã xác nhận ]
```

```
Bước 2/2 · Xác nhận bằng email
Nhập mã vừa gửi tới ten@vi-du.com
[ _ _ _ _ _ _ _ _ ]      Gửi lại mã sau 60 giây

Nhập đúng mã rồi, tài khoản vẫn còn. Chỉ xóa khi bạn bấm nút đỏ.

                     [ Giữ tài khoản ]  [ Xóa vĩnh viễn ]
```

Xong thì app đăng xuất, về trang giới thiệu và báo: "Đã xóa tài khoản. Cảm ơn bạn đã dùng Financial Manager."

**Vì sao như vậy**

- **Mã qua email** vừa xác nhận đúng chủ tài khoản, vừa buộc dừng lại một nhịp. Người khác cầm điện thoại đang mở app mà không mở được hộp thư thì không xóa được. Vì đã có mã nên không bắt gõ thêm cụm từ như lúc làm trống dữ liệu.
- **Đúng mã chưa xóa ngay.** Ô mã ở màn đăng nhập tự gửi khi đủ 8 số. Ở đây việc đó chỉ mở nút đỏ.
- **Sao lưu là lời mời, không bắt buộc.** Người muốn đi không nên bị chặn vì tải tệp lỗi.
- **Cùng email có thể đăng ký lại** nếu app đang nhận đăng ký. Đó là tài khoản mới, trống, và nhập được bản sao lưu cũ.

**Khi có trục trặc**

| Tình huống | App làm gì |
|---|---|
| Mã sai hoặc hết hạn | Báo ngay dưới ô, cho gửi lại. Tài khoản còn nguyên |
| Đã nhập mã nhưng quá 10 phút mới bấm xóa | Mời gửi mã mới |
| Mất mạng sau khi bấm xóa | Báo "Chưa biết đã xóa xong chưa", có nút Kiểm tra. App hỏi lại máy chủ xem tài khoản còn hay không rồi mới kết luận |
| Máy chủ lỗi giữa chừng | Không xóa gì. Báo thử lại |
| Đang mở app ở máy khác | Lần tải kế tiếp bị đưa về màn đăng nhập. Không ghi thêm được dữ liệu |

## 3. Điều gì còn lại sau khi xóa

Trang "Dữ liệu của bạn" phải nói rõ:

- Bản sao lưu người dùng đã tải về vẫn là của họ.
- Bản sao lưu phía Supabase, nếu gói đang dùng có, tự hết hạn theo lịch của họ.
- Nhật ký kỹ thuật của Supabase và Vercel có thể còn email hoặc địa chỉ IP trong thời gian họ quy định. App không xóa được phần này.
- Lựa chọn giao diện, ngôn ngữ trên trình duyệt được giữ, vì không gắn với tài khoản. Lời nhắn tự viết và cách xem trang của tài khoản đó bị xóa trên trình duyệt đang dùng; trình duyệt khác thì chưa.

## 4. Chủ dự án cần quyết

**A. Xóa ngay hay chờ 7 ngày?**

| | Xóa ngay (đề xuất) | Chờ 7 ngày rồi xóa |
|---|---|---|
| Người dùng | Đi là đi hẳn | Đổi ý được trong 7 ngày |
| Rủi ro | Không lấy lại được nếu chưa sao lưu | Phải có tác vụ hẹn giờ; nếu hỏng thì dữ liệu còn mà người dùng tưởng đã xóa |
| Công làm | Ít hơn | Thêm trạng thái "đang chờ xóa" ở mọi trang và đường hủy |

Đề xuất xóa ngay: đã có mã email, nút đỏ riêng và lời mời sao lưu.

**B. Người mất hộp thư thì sao?** Họ không nhận được mã nên không tự xóa được. Cách xóa tay vẫn giữ cho trường hợp này, nên trang "Dữ liệu của bạn" cần một địa chỉ liên hệ công khai. Đây là câu đang chờ trả lời từ trước.

## 5. Cách làm

**Các cách đã cân nhắc**

1. **Một hàm trong cơ sở dữ liệu xóa tất cả trong một lần (chọn).** Dữ liệu và email đăng nhập đi cùng nhau; lỗi thì cả hai còn nguyên. Không thêm khóa bí mật nào.
2. **Dùng khóa quản trị của Supabase để xóa email đăng nhập.** Đây là cách Supabase có sẵn (`auth.admin.deleteUser`). Khóa đó đọc và xóa được dữ liệu của mọi người; lộ là mất hết. Xóa dữ liệu và xóa email lại là hai việc rời, có thể đứt giữa chừng. Dự án đang cấm dùng khóa này.
3. **Ghi yêu cầu, chủ dự án xóa tay.** An toàn nhưng người dùng vẫn phải chờ, chưa giải quyết được mục đích.

**Đã thử trên máy** (26/12/2026, PostgreSQL 16 tạm, mô phỏng phân quyền kiểu Supabase, không phải Supabase thật): xóa một tài khoản mẫu 407 dòng gồm cả email và phiên đăng nhập; tài khoản còn lại giống hệt từng dòng; thiếu một bảng thì toàn bộ được hoàn lại; gọi không có danh tính, gọi thẳng hàm bên trong hay ghi muộn từ máy khác đều bị từ chối.

**Migration** (một tệp mới, chỉ thêm; không sửa hay xóa dòng nào)

- Hàm trong `erase_account_rows()`, thuộc role `financial_data_reset` sẵn có. Xóa 45 bảng theo thứ tự trong [`delete-account.sql`](../operations/delete-account.sql). Trigger bảo vệ lịch sử đã cho phép đúng role này, nên không tắt trigger. App không gọi thẳng được hàm này.
- Hàm ngoài `delete_account()`, không nhận tham số nào. Lấy danh tính từ `financial_request_owner()`; chỉ chạy khi `session_user = 'expense_api'`. Lấy sáu khóa theo thứ tự chung, gọi hàm trong, rồi xóa đúng một dòng `auth.users`. Khác một dòng thì báo lỗi và hoàn lại.
- Hàm ngoài thuộc role chạy migration, vì role hạn chế không được cấp quyền vào schema `auth` trên Supabase. `search_path` rỗng, tên đầy đủ, thu quyền của `public`, `anon`, `service_role`; chỉ cấp cho `authenticated`.
- Thêm quyền đọc, xóa và policy cho `financial_data_reset` trên `data_imports`, `data_resets`, `data_generations`, `overview_layouts` ở phần còn thiếu.
- Tự kiểm trước khi tạo: role chạy migration có quyền `DELETE` trên `auth.users` và vượt được RLS của bảng đó. Không đủ thì dừng, không tạo gì. **Tôi chưa xác nhận được quyền này trên Supabase thật.**
- Trước khi xóa, hàm so danh sách bảng với mọi bảng có `owner_id` trong `public`. Thiếu bảng thì dừng và nêu tên.

**Máy chủ**

- `POST /api/v1/account/delete`, thân `{ targetOwnerId, confirmed: true }`. Kiểm cùng nguồn, người dùng đang đăng nhập và `targetOwnerId` khớp.
- Bắt buộc phiên vừa xác nhận bằng mã: xác minh token rồi đọc `amr`, cần `otp` với `timestamp` trong 10 phút. Không có mốc giờ thì từ chối. Làm mới phiên không được tính là xác nhận mới; phải kiểm điều này trên Auth thật.
- Không ghi log email, mã tài khoản hay lỗi SQL thô.
- Không cần biên nhận chống gửi trùng: gọi lần hai thì tài khoản không còn, máy chủ trả 401.

**Trình duyệt**

- Gửi mã bằng `signInWithOtp` với `shouldCreateUser: false`, xác nhận bằng `verifyOtp`. Email dùng mẫu mã đăng nhập hiện có, nên hộp thoại phải nói rõ đó là mã đăng nhập.
- Sau khi xóa: đăng xuất cục bộ; xóa khóa `fm-notes`, `fm-view`, `fm-import-dismissed` của tài khoản đó; báo các tab khác.
- Dùng chung khuôn hộp thoại, ô mã và nút nguy hiểm đang có. Đủ tiếng Việt, tiếng Anh.

**Mở dần.** Biến môi trường `ACCOUNT_DELETION` trên Vercel: trống là tắt; danh sách email thì chỉ những người đó thấy nút và gọi được; `all` là mọi người. Chưa chạy migration thì nút cũng không hiện. Vì vậy đưa mã lên trước không ảnh hưởng ai.

## 6. Kiểm thử bắt buộc

- PostgreSQL: ba tài khoản đủ sáu trang; xóa một, hai tài khoản kia giống hệt từng dòng trước và sau. Mọi bảng có `owner_id` đều trong danh sách. Lỗi ở giữa thì hoàn lại. Xóa cùng lúc với ghi, làm trống và khôi phục. Trigger bảo vệ lịch sử vẫn chặn các đường khác.
- Phân quyền: `anon`, `service_role`, gọi thẳng hàm trong, danh tính trống, người khác.
- API: sai nguồn, sai tài khoản, mã cũ quá 10 phút, phiên chỉ được làm mới, biến môi trường tắt hoặc theo danh sách.
- Trình duyệt, điện thoại và máy tính: đi hết luồng; hủy ở từng bước; mã sai; mất mạng ngay sau khi bấm; hai tab; bàn phím và trình đọc màn hình; đăng ký lại rồi nhập bản sao lưu.
- Rà riêng bằng `invariant-reviewer` trước khi đưa lên.

## 7. Thứ tự triển khai

1. Tôi viết mã, migration, kiểm thử và hướng dẫn. Mã lên `main` với nút đang tắt.
2. Chủ dự án sao lưu toàn bộ cơ sở dữ liệu theo hướng dẫn kèm theo. Tệp này chứa dữ liệu của mọi người, chỉ cất ở máy riêng.
3. Chủ dự án chạy migration trong SQL Editor.
4. Đặt `ACCOUNT_DELETION` là email của một tài khoản phụ. Tạo dữ liệu thử, xóa, rồi kiểm tra tài khoản chính vẫn đủ.
5. Đổi sang `all`. Lúc này trang "Dữ liệu của bạn", Hướng dẫn và trang giới thiệu mới nói tới nút tự xóa.

**Quay lại:** xóa biến môi trường là nút tắt ngay sau khi triển khai lại. Hai hàm mới gỡ được mà không đụng dữ liệu. Tài khoản đã xóa thì không lấy lại được.

## 8. Tài liệu phải cập nhật khi làm

`catalog.ts`, README, trang "Dữ liệu của bạn", Hướng dẫn, `docs/features/backup.md`, kiến trúc, triển khai, `operations/delete-account.md` (chuyển thành cách dự phòng) và nhật ký kiểm tra.
