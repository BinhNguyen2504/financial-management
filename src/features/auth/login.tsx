"use client";
import { useI18n } from "@/i18n/provider";

import { Garden } from "@/components/garden";
import { LoginForm } from "./login-form";
import Link from "next/link";

export function Login({
  configured,
  confirmationError = false,
  returnTo = "/overview",
}: {
  configured: boolean;
  confirmationError?: boolean;
  returnTo?: string;
}) {
  const { t: tr } = useI18n("auth");

  return (
    <div className="public-login">
      <div className="login-story">
        <p className="landing-kicker">{tr("KHÔNG GIAN CỦA BẠN")}</p>
        <p className="login-story-title">
          {tr("Biết tiền của mình")}
          <br />
          {tr("đang ở đâu.")}
        </p>
        <p>
          {tr(
            "Theo dõi thu nhập, chăm sóc những hũ chi tiêu và nhìn lại hành trình tích lũy, theo nhịp của bạn.",
          )}
        </p>
        <Garden variant="garden" />
        <Link href="/" className="landing-text-link">
          {tr("← Về trang giới thiệu")}
        </Link>
      </div>
      <section className="panel auth-panel">
        <Garden variant="sprout" />
        <p className="eyebrow">{tr("CHÀO MỪNG BẠN")}</p>
        <h1>{tr("Đăng nhập hoặc tạo tài khoản")}</h1>
        <p>
          {tr(
            "Nhập email để nhận mã gồm 8 chữ số, không cần mật khẩu. Nếu bạn chưa có tài khoản, tài khoản được tạo khi bạn nhập đúng mã.",
          )}
        </p>
        <p className="lead">
          {tr(
            "Dữ liệu tài chính của bạn được lưu riêng và đồng bộ giữa các thiết bị.",
          )}
        </p>
        <Link href="/privacy" className="landing-text-link">
          {tr("Dữ liệu lưu ở đâu, ai xem được?")}
        </Link>
        {!configured ? (
          <p className="expense-notice">
            {tr("Đăng nhập hiện chưa sẵn sàng. Vui lòng thử lại sau.")}
          </p>
        ) : (
          <LoginForm
            confirmationError={confirmationError}
            onSignedIn={() => window.location.assign(returnTo)}
          />
        )}
      </section>
    </div>
  );
}
