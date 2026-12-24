# Bàn giao tiến độ

Tệp này để phiên Claude tiếp theo, trên máy hay trên cloud, làm tiếp được mà không cần cuộc trò chuyện cũ. Kho đang công khai: **không ghi** số tiền thật, email, khóa, tên dự án Supabase hay trích đoạn trò chuyện riêng tư.

Cập nhật: 24/12/2026, 21:15 (giờ Việt Nam).

## Đang ở đâu

- **UX đợt 9, phần A:** đã lên `main`. [Chi tiết](features/ux-round-9.md)
- **UX đợt 9, phần B, Tổng quan và Chi tiêu** (khối số chính, hình hũ vơi dần): đã lên `main`, CI trên nhánh qua hết ở `bbb79f2`. [Chi tiết](features/ux-round-9b.md)

## Đang chờ chủ dự án

- Xem Tổng quan, Chi tiêu và form Ghi trên iPhone. **Chỉ khi chủ dự án nói ổn** mới làm khối số chính cho Tiết kiệm, Đầu tư, Quỹ và Mục tiêu.

## Việc tiếp theo

1. Phần B cho bốn trang còn lại (sau bước chờ ở trên).
2. Chưa duyệt, đã đề xuất: dọn đầu trang trên điện thoại ở Tiết kiệm, Đầu tư, Quỹ; thống nhất biểu tượng, tranh minh họa, bo góc và khoảng cách.
3. Trước khi mời người khác dùng thử: trang nói rõ dữ liệu lưu ở đâu, ai xem được, cách xóa tài khoản.

## Nhánh đang mở

| Nhánh | Nội dung | Ghi chú |
| --- | --- | --- |
| `worktree-promo-video` | Clip giới thiệu | Phiên khác đang làm, chưa vào `main` |
| `worktree-test-temp-cleanup` | Dọn tệp tạm sau kiểm thử | Phiên khác đang làm; `main` cũng đã có một bản dọn trong `scripts/test-browser.mjs` và `scripts/test-postgres.mjs`, cần đối chiếu khi gộp |

## Cách làm việc đã thống nhất

- Đợt UX: kiểm tra nhanh và chạy các spec liên quan, đẩy lên một nhánh, chờ CI qua hết, rồi đẩy đúng các commit đó lên `main`. Không tạo PR. Không force-push.
- Bộ kiểm thử trình duyệt đầy đủ chạy trong CI (khoảng 55 phút), không chạy trên máy của chủ dự án.
- Theo dõi cả lượt CI trên `main` sau khi đẩy; lượt đó từng bắt được một ca lúc qua lúc hỏng.
- Migration Supabase do chủ dự án tự chạy. Lịch sử migration trên cloud trống, không dùng `supabase db push`.
- Kết quả CI đọc được qua `https://api.github.com/repos/<owner>/<repo>/commits/<sha>/check-runs` khi kho còn công khai.

## Chỉ có trên máy, không lên GitHub

`.env.local`, `Notion/`, `imports/`, `backups/` (dữ liệu riêng tư), `artifacts/` (tệp tạm, tạo lại được), và lịch sử trò chuyện của Claude. Phiên cloud không có các mục này. Việc cần tới chúng phải làm trên máy.
