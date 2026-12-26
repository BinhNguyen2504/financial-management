"use client";
import { useUser } from "@/features/profile/user-provider";
import { useI18n } from "@/i18n/provider";
import {
  accountDeletedHere,
  forgetAccountDeleted,
} from "@/lib/account-storage";
import { useEffect, useState, useSyncExternalStore } from "react";

const never = () => () => {};

/** Shown once after someone deleted their account in this tab. */
export function DeletedNotice() {
  const { t: tr } = useI18n("landing");
  const { user } = useUser();
  const [closed, setClosed] = useState(false);
  const deleted = useSyncExternalStore(never, accountDeletedHere, () => false);
  useEffect(() => {
    if (user) forgetAccountDeleted();
  }, [user]);
  if (!deleted || closed || user) return null;
  return (
    <div className="notice deleted-notice" role="status">
      <p>{tr("Đã xóa tài khoản. Cảm ơn bạn đã dùng Financial Manager.")}</p>
      <button
        type="button"
        className="expense-secondary"
        onClick={() => {
          forgetAccountDeleted();
          setClosed(true);
        }}
      >
        {tr("Đóng")}
      </button>
    </div>
  );
}
