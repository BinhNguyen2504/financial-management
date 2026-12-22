# Đợt 8: số đúng, không mất nội dung đang nhập — 22/12/2026

Đợt này sửa các lỗi nặng nhất trong bản đánh giá UX ngày 22/12/2026 và ba điểm nhỏ về phần nhìn. Không đổi công thức tiền, API, dữ liệu đã lưu, sao lưu hay CSV; không có migration.

## Thẻ Chi tiêu ở Tổng quan

Mọi số trên thẻ nay cùng tính trên **hũ chi tháng**: Còn = **Tiền đã có trong hũ** − **Đã chi**. Trước đây "Đã chi" và "Mức tháng" gồm cả hũ tích lũy còn "Còn" thì không, nên ba số không khớp nhau.

- Tiền đã dùng từ hũ tích lũy có một dòng riêng ("Chưa gồm … đã dùng từ hũ tích lũy."), chỉ hiện khi khác 0.
- Hũ chưa ghi khoản chi được tính là còn nguyên, giống số "Còn"; câu tạm tính nói đúng như vậy.
- Sổ chỉ có hũ tích lũy vẫn hiện tổng của mọi hũ như trước.
- Thẻ Đã chi theo nhóm mục đích dùng cùng cách tính cho hũ chưa ghi khoản chi.
- `expenseSummary` trả thêm `month` (`held`, `spent`, `target`, `savingsSpent`). Trang Chi tiêu và Báo cáo không đổi cách tính.

## Vừa chi

- **Chi vượt số trong hũ.** Cảnh báo màu vàng kèm biểu tượng nằm ngay dưới ô số tiền, nút đổi thành **Vẫn ghi, vượt {số tiền}**. Số lần bấm không đổi.
- **Gõ được ngay.** Trên máy tính, con trỏ đặt sẵn ở ô đầu tiên. Màn hình cảm ứng giữ như cũ để bàn phím không che nội dung.
- **Lịch sử có số tiền.** Thẻ Lịch sử thay đổi trong chi tiết hũ ghi số đã chi hoặc số còn lại của từng lần ghi, lấy từ dữ liệu đã có. Bỏ đánh dấu đã bỏ tiền có tên riêng. Đây chưa phải danh sách khoản chi có ghi chú.

## Nút Back và hộp thoại

`components/dialog-history.ts` thêm một mục lịch sử khi mở hộp thoại, dùng chung cho mọi `Modal`:

- Back đóng hộp thoại trên cùng thay vì rời trang. Có nội dung chưa lưu thì hỏi "Bỏ thay đổi?" như khi bấm Đóng; đang lưu thì hộp thoại giữ nguyên.
- Không gọi `history.back()` khi đóng bằng nút, vì sẽ tranh với lệnh chuyển trang. Mục lịch sử còn lại được dùng lại cho hộp thoại sau; Back chỉ bỏ qua đúng bước từ mục đó về trang của nó, không bỏ qua trang nào khác.
- **Giới hạn:** trình duyệt có thể bỏ qua mục lịch sử được thêm khi người dùng chưa chạm vào trang, nên bấm Back hai lần liền thật nhanh vẫn có thể rời trang.

## Hết phiên khi đang nhập

`requestJSON` nhận 401 khi có hộp thoại đang mở thì mở **Đăng nhập lại để lưu tiếp** trên chính trang đó, rồi gửi lại đúng yêu cầu cũ (cùng mã lệnh). Server trả 401 trước khi ghi, nên không lưu hai lần.

- Email và tài khoản được giữ theo người có yêu cầu bị từ chối. Nếu tài khoản khác đăng nhập (kể cả từ thẻ khác), nội dung cũ bị bỏ và không được gửi.
- Trong lúc chờ, mọi nội dung phía sau được ẩn. Bản nháp chỉ nằm trong trang đang mở, không ghi vào bộ nhớ trình duyệt.
- **Bỏ nội dung đang nhập** hỏi lại rồi đi theo luồng hết phiên có sẵn.
- Đăng xuất chủ động ở thẻ khác vẫn đóng ngay mọi thẻ. Không có hộp thoại mở thì hành vi hết phiên như trước.

## Phần nhìn

- **Đầu tư:** nút trong bảng không gãy chữ, tên ngắn nằm trên một dòng, cột Tiền chờ căn phải như các cột tiền khác.
- **Chỉ tô màu khi cần để ý:** hàng hũ đã bỏ tiền trở về nền thường. **Xóa số thu** có màu trung tính, chuyển đỏ khi trỏ tới và ở bước xác nhận.
- **Số tiền:** ký hiệu ₫ ở số lớn nhỏ hơn chữ số; năm số đầu trang Chi tiêu thẳng hàng trên máy tính.

## Kiểm thử thêm

- `tests/browser/ui-quality.spec.ts`: mười trang của tài khoản mới, sáng và tối, máy tính và điện thoại mô phỏng. Kiểm tra lỗi axe WCAG A/AA, cuộn ngang, nút thấp hơn 44px và lỗi script.
- `tests/browser/keep-draft.spec.ts`: Back, hết phiên, bỏ nội dung, đăng xuất ở thẻ khác, chi vượt và lịch sử.
- `tests/expense-history.test.ts` và các ca mới trong `tests/overview.test.ts`.

## Kiểm chứng

Trên máy (Node 22.12.0, macOS), ngày 22/12/2026:

- lint, architecture (**373 source files / 0 violations**), format, typecheck, **535/535 unit** và build đều qua.
- Browser (Chromium máy tính và mô phỏng iPhone 13, production build cô lập, Auth double): `keep-draft`, `ui-quality`, `help`, `reports`, `savings`, `income` **80 qua / 0 lỗi**. Trước hai sửa đổi cuối (nút Back và tài khoản khác), `auth-otp`, `dialogs`, `expense-funded`, `investments`, `quotes` **82 qua / 2 bỏ qua**.
- Bản gộp thử với nhánh `faster-saves` (commit `2138100`): không xung đột, **538/538 unit**; `keep-draft`, `expense-funded`, `overview` **56 qua / 2 bỏ qua**.
- Xem ảnh trên dữ liệu review ở 1440px, 390px và 360px: Tổng quan, Chi tiêu, Đầu tư, Thu nhập, Tiết kiệm và hộp thoại Vừa chi. axe không báo lỗi ở tám trang có dữ liệu, chủ đề sáng, 1440px và 390px.
- Rà soát độc lập (invariant-reviewer) tìm hai lỗi nặng trong bản đầu: nội dung có thể gửi bằng tài khoản khác vừa đăng nhập ở thẻ bên cạnh, và Back có thể nhảy qua một trang. Cả hai đã sửa và có ca kiểm thử riêng.
- CI GitHub, lượt đầu (`752e53d`, trước khi gộp `faster-saves`): job `check` qua (gồm `test:db`), job `browser` **622 qua / 2 lỗi / 8 bỏ qua**. Hai lỗi là một ca `funds` trên hai cỡ màn hình, còn đòi chuyển ngay sang trang đăng nhập khi hết phiên giữa lúc đang nhập. Ca này nay kiểm tra số tiền bị ẩn, rồi bị xóa khi chọn bỏ nội dung; chạy lại trên máy **2/2**.
- CI GitHub, lượt cuối (`fecccac`, đã gộp `faster-saves`, run 51100478789): job `check` qua, job `browser` **632 qua / 0 lỗi / 8 bỏ qua** (49,6 phút). Lượt ngay trước đó có thêm một lỗi thời điểm ở `round7-finish`: địa chỉ đăng nhập cũng kết thúc bằng `/budgets` nên ca kiểm thử đi tiếp khi chưa đăng nhập xong. Ba spec có cùng điểm yếu nay chờ đúng trang; chạy lại trên máy đều qua.

Giới hạn: chưa chạy `npm run test:db` trên máy (không đổi server hay migration; CI chạy lượt này). Chưa có so ảnh tự động; ảnh được xem bằng mắt. Chưa kiểm trên điện thoại thật, Safari, Firefox, trình đọc màn hình hay Supabase cloud. Chưa deploy.
