"use client";

import { useDiscardChanges } from "@/components/discard-changes";
import { Modal } from "@/components/modal";
import { useUser } from "@/features/profile/user-provider";
import { useI18n } from "@/i18n/provider";
import { safeReturnPath } from "@/lib/auth-return";
import { setSessionRecovery } from "@/lib/session-recovery";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { LoginForm } from "./login-form";
import "./session-recovery.css";

/** Signs the same person in again over the form they were filling in. */
export function SessionRecovery() {
  const { user } = useUser();
  // Whose request was refused. Never the live user: another tab may sign in as
  // someone else while this form waits.
  const [owner, setOwner] = useState<{ id: string; email: string } | null>(
    null,
  );
  const current = useRef(user);
  useEffect(() => {
    current.current = user;
  }, [user]);
  const answer = useRef<((recovered: boolean) => void) | null>(null);
  const finish = useCallback((recovered: boolean) => {
    setOwner(null);
    answer.current?.(recovered);
    answer.current = null;
  }, []);
  useEffect(() => {
    const unregister = setSessionRecovery(
      () =>
        new Promise((resolve) => {
          const { id, email } = current.current ?? {};
          if (!id || !email) return resolve(false);
          answer.current = resolve;
          setOwner({ id, email });
        }),
    );
    return () => {
      unregister();
      finish(false);
    };
  }, [finish]);
  // Replaced by another account: stop waiting and never send the form.
  if (owner && user?.id !== owner.id) setOwner(null);
  const open = !!owner;
  useEffect(() => {
    if (open) return;
    answer.current?.(false);
    answer.current = null;
  }, [open]);
  useEffect(() => {
    if (!open) return;
    document.documentElement.dataset.sessionEnded = "";
    return () => {
      delete document.documentElement.dataset.sessionEnded;
    };
  }, [open]);
  if (!owner) return null;
  return <SignInAgain email={owner.email} owner={owner.id} onDone={finish} />;
}

function SignInAgain({
  email,
  owner,
  onDone,
}: {
  email: string;
  owner: string;
  onDone(recovered: boolean): void;
}) {
  const { t: tr } = useI18n("auth");
  const pathname = usePathname();
  const { close, discardConfirmation } = useDiscardChanges(
    true,
    false,
    () => onDone(false),
    "session-recovery",
  );
  return (
    <div className="session-recovery">
      <Modal
        title={tr("Đăng nhập lại để lưu tiếp")}
        size="confirm"
        onClose={close}
        footer={
          <button type="button" className="expense-secondary" onClick={close}>
            {tr("Bỏ nội dung đang nhập")}
          </button>
        }
      >
        <p>
          {tr(
            "Phiên đăng nhập đã hết hạn. Nội dung bạn đang nhập vẫn còn nguyên. Nhận mã qua {email}, nhập mã xong là quay lại đúng chỗ đang làm.",
            { email },
          )}
        </p>
        <LoginForm
          knownEmail={email}
          onSignedIn={(user) => {
            // Another account must never receive this person's form.
            if (user.id === owner) onDone(true);
            else window.location.assign(safeReturnPath(pathname));
          }}
        />
      </Modal>
      {discardConfirmation}
    </div>
  );
}
