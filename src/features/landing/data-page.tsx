"use client";
import "./data-page.css";
import { Database, Eye, NotebookPen, Trash2 } from "lucide-react";
import Link from "next/link";
import { useI18n } from "@/i18n/provider";
import { useUser } from "@/features/profile/user-provider";

/**
 * What the app keeps, where, who can read it and how to remove it. Every line
 * must stay true of the deployed app; deleting an account follows
 * docs/operations/delete-account.md.
 */
export function DataPage({ selfDelete }: { selfDelete: boolean }) {
  const { t: tr } = useI18n("landing");
  const { user } = useUser();
  return (
    <article className="data-page">
      <header>
        <h1>{tr("Dữ liệu của bạn")}</h1>
        <p className="lead">
          {tr(
            "Ứng dụng lưu gì, lưu ở đâu, ai xem được và cách xóa. Cập nhật ngày 25/12/2026.",
          )}
        </p>
      </header>

      <section aria-labelledby="data-kept">
        <h2 id="data-kept">
          <NotebookPen size={22} aria-hidden="true" />
          {tr("Ứng dụng lưu gì")}
        </h2>
        <ul>
          <li>{tr("Email bạn dùng để đăng nhập.")}</li>
          <li>
            {tr(
              "Họ tên, ngày sinh và giới tính, chỉ khi bạn tự điền trong Thông tin cá nhân.",
            )}
          </li>
          <li>
            {tr(
              "Những gì bạn nhập về thu nhập, chi tiêu, tiết kiệm, đầu tư, quỹ và mục tiêu, kèm ghi chú và lịch sử thay đổi.",
            )}
          </li>
        </ul>
        <p>
          {tr(
            "Ứng dụng không kết nối ngân hàng, không có quảng cáo và không gắn công cụ theo dõi hành vi.",
          )}
        </p>
      </section>

      <section aria-labelledby="data-where">
        <h2 id="data-where">
          <Database size={22} aria-hidden="true" />
          {tr("Dữ liệu nằm ở đâu")}
        </h2>
        <ul>
          <li>
            {tr(
              "Trong cơ sở dữ liệu do Supabase vận hành. Trang web chạy trên Vercel. Máy chủ xử lý và cơ sở dữ liệu đặt ở Singapore.",
            )}
          </li>
          <li>
            {tr(
              "Trên thiết bị của bạn, trình duyệt chỉ giữ phiên đăng nhập, ngôn ngữ, giao diện, lựa chọn che số tiền, cách bạn đang xem trang và lời nhắn bạn lưu hoặc tự viết.",
            )}
          </li>
          <li>
            {tr(
              "Bản sao lưu bạn tải về nằm ở nơi bạn cất. File không có mật khẩu, ai mở được file đều đọc được số tiền.",
            )}
          </li>
        </ul>
        <p>
          {tr(
            "Supabase và Vercel có thể giữ nhật ký kỹ thuật, ví dụ địa chỉ IP, theo quy định riêng của họ.",
          )}
        </p>
      </section>

      <section aria-labelledby="data-who">
        <h2 id="data-who">
          <Eye size={22} aria-hidden="true" />
          {tr("Ai xem được")}
        </h2>
        <ul>
          <li>
            <strong>{tr("Bạn")}</strong>{" "}
            {tr(
              "xem được sau khi nhập mã gửi tới email. Ai mở được hộp thư của bạn cũng đăng nhập được, nên hãy giữ hộp thư an toàn.",
            )}
          </li>
          <li>
            <strong>{tr("Người dùng khác")}</strong>{" "}
            {tr(
              "không xem được. Mỗi lần đọc hay ghi, hệ thống đều kiểm đúng tài khoản đang đăng nhập.",
            )}
          </li>
          <li>
            <strong>{tr("Người vận hành, Bình Nguyễn,")}</strong>{" "}
            {tr(
              "có quyền quản trị cơ sở dữ liệu nên về kỹ thuật có thể xem dữ liệu của bạn. Ứng dụng chưa có cách mã hóa để người vận hành không đọc được.",
            )}
          </li>
        </ul>
      </section>

      <section aria-labelledby="data-delete">
        <h2 id="data-delete">
          <Trash2 size={22} aria-hidden="true" />
          {tr("Cách xóa")}
        </h2>
        <h3>{tr("Xóa một khoản")}</h3>
        <p>
          {tr(
            "Xóa ngay ở trang có khoản đó. Số liệu được tính lại; lịch sử thay đổi vẫn ghi rằng khoản này từng có.",
          )}
        </p>
        <h3>{tr("Xóa toàn bộ dữ liệu tài chính")}</h3>
        <p>
          {tr(
            "Vào Cài đặt, chọn Làm trống dữ liệu tài chính. Bạn chọn xóa hết hoặc từng trang, và tải bản sao lưu trước khi xóa. Lịch sử của phần đó cũng bị xóa. Email và thông tin cá nhân được giữ lại.",
          )}
        </p>
        {user && (
          <p>
            <Link className="landing-text-link" href="/settings#reset-data">
              {tr("Mở Cài đặt")}
            </Link>
          </p>
        )}
        <h3 id="delete-account">{tr("Xóa hẳn tài khoản")}</h3>
        <p>
          {tr(
            selfDelete
              ? "Vào Cài đặt, chọn Xóa tài khoản. App gửi mã tới email của bạn; nhập đúng mã rồi bấm Xóa vĩnh viễn thì tài khoản bị xóa ngay. Không nhận được email? Hãy nhắn Bình Nguyễn, hoặc người đã giới thiệu ứng dụng cho bạn."
              : "Hiện chưa có nút tự xóa tài khoản. Hãy nhắn Bình Nguyễn, hoặc người đã giới thiệu ứng dụng cho bạn, và cho biết email bạn dùng để đăng nhập. Người vận hành sẽ hỏi lại qua email đó trước khi xóa.",
          )}
        </p>
        <p>
          {tr(
            "Khi xóa, email, thông tin cá nhân, toàn bộ dữ liệu và lịch sử đều mất và không lấy lại được. Bản sao lưu bạn đã tải về vẫn là của bạn. Bản sao lưu phía Supabase, nếu có, tự hết hạn theo lịch của họ.",
          )}
        </p>
      </section>
    </article>
  );
}
