"use client";
import { LoadingSpinner } from "@/components/loading";
import { Modal } from "@/components/modal";
import { parseBackup } from "@/domain/backup/format";
import { otpFailure } from "@/features/auth/otp-failure";
import { emptyOtp, OTP_LENGTH, OtpInput } from "@/features/auth/otp-input";
import { useUser } from "@/features/profile/user-provider";
import { responseMessage } from "@/i18n/error-messages";
import { useI18n } from "@/i18n/provider";
import {
  clearAccountStorage,
  rememberAccountDeleted,
} from "@/lib/account-storage";
import { announceSignOut } from "@/lib/session-recovery";
import { browserAuth } from "@/lib/supabase/browser";
import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { dataRequest } from "./api";

type Step = "review" | "code" | "confirmed";
type Busy = "" | "backup" | "send" | "verify" | "delete" | "check";

/** Codes the server answers before anything is removed. */
const nothingDeleted = [
  "CODE_REQUIRED",
  "ACCOUNT_CHANGED",
  "FORBIDDEN_ORIGIN",
  "ACCOUNT_DELETION_NOT_READY",
  "ACCOUNT_DELETION_REFUSED",
  "ACCOUNT_BUSY",
];

/**
 * Two steps: what will be lost, then a code sent to the account's email. A right
 * code only unlocks the red button; the button is what deletes.
 */
export function DeleteAccount({
  accountId,
  email,
  disabled,
}: {
  accountId: string;
  email: string;
  disabled: boolean;
}) {
  const { t: tr } = useI18n("settings");
  const { setSigningOut } = useUser();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("review");
  const [busy, setBusy] = useState<Busy>("");
  const [digits, setDigits] = useState(emptyOtp);
  const [codeError, setCodeError] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<{ url: string; name: string } | null>(
    null,
  );
  const [uncertain, setUncertain] = useState(false);
  const [sendAfter, setSendAfter] = useState(0);
  const [now, setNow] = useState(0);
  const running = useRef(false);
  /** Closing the dialog starts a new visit; late answers of the old one are dropped. */
  const visit = useRef(0);
  const keep = useRef<HTMLButtonElement>(null);
  const codeInput = useRef<HTMLInputElement>(null);
  const confirmed = useRef<HTMLParagraphElement>(null);
  const alert = useRef<HTMLParagraphElement>(null);
  const wait = Math.max(0, Math.ceil((sendAfter - now) / 1000));
  const working = busy !== "";
  const locked = busy === "delete" || busy === "check";

  useEffect(() => {
    if (!open || sendAfter === 0) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [open, sendAfter]);
  useEffect(() => {
    if (step === "code") codeInput.current?.focus();
    if (step === "confirmed") confirmed.current?.focus();
  }, [step]);
  useEffect(() => {
    if (error) alert.current?.focus();
  }, [error]);
  useEffect(
    () => () => {
      if (saved) URL.revokeObjectURL(saved.url);
    },
    [saved],
  );

  function close() {
    if (locked) return;
    visit.current++;
    running.current = false;
    setBusy("");
    setOpen(false);
    // An unknown outcome is kept, so opening again continues with the check.
    if (uncertain) {
      setSigningOut(false);
      return;
    }
    setStep("review");
    setDigits(emptyOtp());
    setCodeError("");
    setError("");
    setSaved(null);
  }
  function start() {
    if (uncertain) setSigningOut(true);
    setNow(Date.now());
    setOpen(true);
  }
  /** One request at a time. `current` is false once the person closed the dialog. */
  async function run(
    kind: Busy,
    work: (current: () => boolean) => Promise<void>,
  ) {
    if (running.current) return;
    running.current = true;
    const mine = visit.current;
    setBusy(kind);
    setError("");
    setCodeError("");
    try {
      await work(() => mine === visit.current);
    } finally {
      if (mine === visit.current) {
        running.current = false;
        setBusy("");
      }
    }
  }
  const saveBackup = () =>
    run("backup", async (current) => {
      try {
        const blob = await (await dataRequest("/backup")).blob();
        // A proxy or login page must never pass for a backup.
        const backup = parseBackup(JSON.parse(await blob.text()));
        if (!current()) return;
        const file = {
          url: URL.createObjectURL(blob),
          name: `financial-manager-backup-${backup.exportedAt.replace(/[:.]/g, "-")}.json`,
        };
        setSaved(file);
        const anchor = document.createElement("a");
        anchor.href = file.url;
        anchor.download = file.name;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
      } catch {
        if (!current()) return;
        setError("Chưa tạo được bản sao lưu. Hãy thử lại.");
      }
    });
  const sendCode = () =>
    run("send", async (current) => {
      try {
        const { error: failure } = await browserAuth().auth.signInWithOtp({
          email,
          options: { shouldCreateUser: false },
        });
        if (failure) throw failure;
        setSendAfter(Date.now() + 60_000);
        setNow(Date.now());
        if (!current()) return;
        setDigits(emptyOtp());
        setStep("code");
        codeInput.current?.focus();
      } catch (failure) {
        const reason = otpFailure(failure, "send");
        if (reason.limited) {
          setSendAfter(Date.now() + 60_000);
          setNow(Date.now());
        }
        if (current()) setError(reason.error ?? "");
      }
    });
  const verify = (token: string) =>
    run("verify", async (current) => {
      try {
        const { data, error: failure } = await browserAuth().auth.verifyOtp({
          email,
          token,
          type: "email",
        });
        if (failure) throw failure;
        if (!current()) return;
        if (data.user?.id !== accountId) {
          setError("Phiên đăng nhập đã thay đổi. Hãy tải lại trang.");
          return;
        }
        setStep("confirmed");
      } catch (failure) {
        if (!current()) return;
        const reason = otpFailure(failure, "verify");
        setCodeError(reason.token ?? "");
        setError(reason.error ?? "");
      }
    });
  async function leave() {
    // Auth no longer knows this session; only the copy on this device is left.
    await browserAuth()
      .auth.signOut({ scope: "local" })
      .catch(() => {});
    clearAccountStorage(accountId);
    rememberAccountDeleted();
    announceSignOut();
    window.location.replace("/");
    // Stay busy until the page is replaced.
    await new Promise(() => {});
  }
  /** Nothing is reported as deleted unless the sign-in service says so. */
  async function check() {
    // The server first waits for a deletion that may still be running.
    const settled = await fetch("/api/v1/account/delete", {
      cache: "no-store",
      signal: AbortSignal.timeout(45_000),
    }).then(
      (response) => response.ok || response.status === 401,
      () => false,
    );
    if (!settled) {
      setError("Chưa kiểm tra được. Hãy kiểm tra mạng rồi thử lại.");
      return;
    }
    const { data, error: failure } = await browserAuth().auth.getUser();
    if (failure?.code === "user_not_found") return leave();
    if (data?.user?.id === accountId) {
      setUncertain(false);
      setSigningOut(false);
      setError("Tài khoản vẫn còn. Bạn có thể bấm xóa lại.");
      return;
    }
    const ended =
      failure?.name === "AuthSessionMissingError" ||
      [400, 401, 403].includes(failure?.status ?? 0);
    // Signed out somewhere else: the page now goes to sign-in as usual.
    if (ended) setSigningOut(false);
    setError(
      ended
        ? "Phiên đăng nhập đã kết thúc nên chưa kiểm tra được. Hãy tải lại trang và đăng nhập lại để xem tài khoản còn hay không."
        : "Chưa kiểm tra được. Hãy kiểm tra mạng rồi thử lại.",
    );
  }
  const remove = () =>
    run("delete", async () => {
      // The session may end at any moment now; that is not an expiry to recover.
      setSigningOut(true);
      let response: Response | undefined;
      let body: { deleted?: boolean; code?: string; error?: string } = {};
      try {
        response = await fetch("/api/v1/account/delete", {
          // Longer than the server lets a deletion run; then the outcome is unknown.
          signal: AbortSignal.timeout(45_000),
          method: "POST",
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ targetOwnerId: accountId, confirmed: true }),
        });
        body = await response.json();
      } catch {
        // No readable answer: the outcome is unknown.
      }
      if (response?.ok && body.deleted === true) return leave();
      if (response && nothingDeleted.includes(body.code ?? "")) {
        setSigningOut(false);
        setError(responseMessage(body, "Chưa xóa được tài khoản."));
        if (body.code === "CODE_REQUIRED") {
          setDigits(emptyOtp());
          setStep("code");
        }
        return;
      }
      setUncertain(true);
      setError(
        "Chưa biết đã xóa xong chưa. Bấm Kiểm tra lại để app hỏi máy chủ.",
      );
    });

  return (
    <section
      className="panel settings-card settings-reset settings-delete"
      id="delete-account"
      aria-labelledby="delete-account-heading"
    >
      <h3 id="delete-account-heading">{tr("Xóa tài khoản")}</h3>
      <p>
        {tr(
          "Xóa hẳn email đăng nhập, thông tin cá nhân và mọi dữ liệu của bạn. Chỉ muốn bắt đầu lại? Dùng Làm trống dữ liệu tài chính ở trên.",
        )}
      </p>
      <button
        className="expense-secondary"
        disabled={disabled && !uncertain}
        onClick={start}
      >
        {tr("Xóa tài khoản")}
      </button>
      {open && (
        <Modal
          title={tr("Xóa tài khoản")}
          onClose={close}
          busy={locked}
          size="form"
          initialFocusRef={keep}
          footer={
            <>
              <button
                ref={keep}
                className="expense-secondary"
                disabled={locked}
                onClick={close}
              >
                {tr(uncertain ? "Đóng" : "Giữ tài khoản")}
              </button>
              {step === "review" && (
                <button
                  className="expense-primary"
                  disabled={working || wait > 0}
                  aria-busy={busy === "send"}
                  onClick={() => void sendCode()}
                >
                  {busy === "send" && <LoadingSpinner />}
                  {wait > 0
                    ? tr("Gửi lại sau {seconds} giây", { seconds: wait })
                    : tr("Gửi mã xác nhận")}
                </button>
              )}
              {step !== "review" && !uncertain && (
                <button
                  className="expense-primary expense-danger"
                  disabled={working || step !== "confirmed"}
                  aria-busy={busy === "delete"}
                  onClick={() => void remove()}
                >
                  {busy === "delete" && <LoadingSpinner />}
                  {tr("Xóa vĩnh viễn")}
                </button>
              )}
              {uncertain && (
                <button
                  className="expense-primary"
                  disabled={working}
                  aria-busy={busy === "check"}
                  onClick={() => void run("check", check)}
                >
                  {busy === "check" && <LoadingSpinner />}
                  {tr("Kiểm tra lại")}
                </button>
              )}
            </>
          }
        >
          <div className="settings-reset-body">
            <ol
              className="settings-reset-progress"
              aria-label={tr("Các bước xóa tài khoản")}
            >
              <li
                aria-current={step === "review" ? "step" : undefined}
                data-complete={step !== "review"}
              >
                <span className="settings-reset-step-number" aria-hidden="true">
                  1
                </span>
                <span>{tr("Xem điều sẽ mất")}</span>
              </li>
              <li aria-current={step !== "review" ? "step" : undefined}>
                <span className="settings-reset-step-number" aria-hidden="true">
                  2
                </span>
                <span>{tr("Xác nhận bằng email")}</span>
              </li>
            </ol>
            <div className="settings-reset-account">
              <p>{tr("Tài khoản sẽ bị xóa")}</p>
              <strong>{email}</strong>
            </div>
            {step === "review" && (
              <>
                <section
                  className="settings-reset-section"
                  aria-labelledby="delete-lost-heading"
                >
                  <h3 id="delete-lost-heading">
                    {tr("Sẽ mất, không lấy lại được")}
                  </h3>
                  <ul className="settings-delete-list">
                    <li>{tr("Email đăng nhập và thông tin cá nhân")}</li>
                    <li>
                      {tr(
                        "Dữ liệu ở mọi trang: thu, chi, tiết kiệm, đầu tư, quỹ và mục tiêu",
                      )}
                    </li>
                    <li>{tr("Toàn bộ lịch sử thay đổi")}</li>
                  </ul>
                </section>
                <section
                  className="settings-reset-section"
                  aria-labelledby="delete-backup-heading"
                >
                  <h3 id="delete-backup-heading">
                    {tr("Có thể bạn sẽ quay lại?")}
                  </h3>
                  <p>
                    {tr(
                      "Tải bản sao lưu trước. Sau này bạn nhập lại được vào một tài khoản mới. File không có mật khẩu, hãy cất ở nơi an toàn.",
                    )}
                  </p>
                  <button
                    className="expense-secondary"
                    disabled={working}
                    aria-busy={busy === "backup"}
                    onClick={() => void saveBackup()}
                  >
                    {busy === "backup" && <LoadingSpinner />}
                    {tr("Tải bản sao lưu")}
                  </button>
                  {saved && (
                    <p role="status" className="settings-reset-note">
                      {tr("Đã tạo file.")}{" "}
                      <a href={saved.url} download={saved.name}>
                        {tr("Lưu lại file")}
                      </a>
                    </p>
                  )}
                </section>
              </>
            )}
            {step === "code" && (
              <div className="settings-reset-section">
                <label
                  htmlFor="login-field-token"
                  id="login-token-label"
                  className="settings-delete-label"
                >
                  {tr("Mã xác nhận (8 số)")}
                </label>
                <OtpInput
                  firstInputRef={codeInput}
                  value={digits}
                  disabled={working}
                  invalid={!!codeError}
                  onChange={(next) => {
                    setDigits(next);
                    setCodeError("");
                    setError("");
                  }}
                  onComplete={(token) => void verify(token)}
                />
                {codeError && (
                  <small id="login-error-token" className="field-error">
                    {tr(codeError)}
                  </small>
                )}
                <p id="login-token-hint" className="settings-reset-note">
                  {tr(
                    "Mã vừa được gửi tới email này. Email ghi là mã đăng nhập, bạn dùng mã đó ở đây.",
                  )}
                </p>
                <p id="login-token-auto" className="settings-reset-note">
                  {tr(
                    "Nhập đúng mã thì tài khoản vẫn còn. Chỉ xóa khi bạn bấm Xóa vĩnh viễn.",
                  )}
                </p>
                <div className="settings-actions">
                  <button
                    className="expense-secondary"
                    disabled={working || digits.join("").length !== OTP_LENGTH}
                    aria-busy={busy === "verify"}
                    onClick={() => void verify(digits.join(""))}
                  >
                    {busy === "verify" && <LoadingSpinner />}
                    {tr("Kiểm tra mã")}
                  </button>
                  <button
                    className="expense-secondary"
                    disabled={working || wait > 0}
                    onClick={() => void sendCode()}
                  >
                    {wait > 0
                      ? tr("Gửi lại sau {seconds} giây", { seconds: wait })
                      : tr("Gửi lại mã")}
                  </button>
                </div>
              </div>
            )}
            {step === "confirmed" && !uncertain && (
              <section className="settings-reset-section">
                <p
                  ref={confirmed}
                  tabIndex={-1}
                  className="settings-delete-confirmed"
                >
                  <Check size={18} aria-hidden="true" />
                  {tr("Mã đúng. Tài khoản của bạn vẫn còn.")}
                </p>
                <p className="settings-reset-warning">
                  {tr(
                    "Bấm Xóa vĩnh viễn là xóa ngay, không hoàn tác được. Đổi ý thì bấm Giữ tài khoản.",
                  )}
                </p>
              </section>
            )}
            {error && (
              <p ref={alert} tabIndex={-1} role="alert" className="form-error">
                {tr(error)}
              </p>
            )}
          </div>
        </Modal>
      )}
    </section>
  );
}
