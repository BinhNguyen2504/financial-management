/** Why sending or checking an email code failed, in words for the person. */
export function otpFailure(
  failure: unknown,
  action: "send" | "verify",
): { limited?: boolean; token?: string; error?: string } {
  const code =
    failure && typeof failure === "object" && "code" in failure
      ? failure.code
      : undefined;
  const status =
    failure && typeof failure === "object" && "status" in failure
      ? failure.status
      : undefined;
  if (
    status === 429 ||
    code === "over_email_send_rate_limit" ||
    code === "over_request_rate_limit"
  )
    return {
      limited: true,
      error: "Bạn đã thử quá nhiều lần. Hãy chờ một lát rồi thử lại.",
    };
  if (code === "signup_disabled" || code === "otp_disabled")
    return {
      error:
        "Email này chưa có tài khoản và ứng dụng hiện chưa nhận đăng ký mới. Kiểm tra lại email hoặc liên hệ người quản lý ứng dụng.",
    };
  if (
    action === "verify" &&
    (code === "otp_expired" || code === "access_denied")
  )
    return {
      token:
        "Mã không đúng, đã hết hạn hoặc đã được sử dụng. Kiểm tra mã hoặc yêu cầu mã mới.",
    };
  if (
    !navigator.onLine ||
    !status ||
    (typeof status === "number" && status >= 500)
  )
    return {
      error:
        "Không thể kết nối dịch vụ đăng nhập. Kiểm tra kết nối và thử lại.",
    };
  return {
    error:
      action === "send"
        ? "Chưa thể gửi mã đăng nhập. Kiểm tra email hoặc thử lại sau."
        : "Chưa thể xác nhận phiên đăng nhập. Hãy thử lại.",
  };
}
