"use client";
import "./unconfirmed-save.css";
import { TriangleAlert, WifiOff, X } from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useToast } from "@/components/toast";
import { useUser } from "@/features/profile/user-provider";
import { useI18n } from "@/i18n/provider";
import { announceDataChange } from "@/lib/foreground-refresh";
import { isOffline, wasRefused } from "@/lib/save-outcome";

/** Sends the very same command again; its id keeps it from being stored twice. */
type Resend = () => Promise<unknown>;
type Kept = { id: string; owner: string; resend: Resend };

const KeepContext = createContext<(resend: Resend) => void>(() => {});

/** Remembers a save whose answer was lost, so its form can be closed. */
export const useKeepUnconfirmed = () => useContext(KeepContext);

export function UnconfirmedSaveProvider({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const owner = user?.id ?? "";
  const [kept, setKept] = useState<Kept[]>([]);
  // Another person signing in on this device must never send these.
  const mine = kept.filter((item) => item.owner === owner);
  const drop = (ids: string[]) =>
    setKept((items) => items.filter((item) => !ids.includes(item.id)));
  return (
    <KeepContext.Provider
      value={(resend) => {
        setKept((items) => [
          ...items,
          { id: crypto.randomUUID(), owner, resend },
        ]);
        // It may have been stored: show what the server has.
        if (!isOffline()) announceDataChange();
      }}
    >
      {children}
      {mine.length > 0 && <UnconfirmedSaves items={mine} drop={drop} />}
    </KeepContext.Provider>
  );
}

function UnconfirmedSaves({
  items,
  drop,
}: {
  items: Kept[];
  drop: (ids: string[]) => void;
}) {
  const { t } = useI18n();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  async function check() {
    setBusy(true);
    const saved: string[] = [];
    const refused: string[] = [];
    // One after another: each command expects the version before it.
    for (const { id, resend } of items) {
      try {
        await resend();
        saved.push(id);
      } catch (error) {
        if (wasRefused(error)) refused.push(id);
      }
    }
    const answered = [...saved, ...refused];
    if (answered.length) announceDataChange();
    if (refused.length)
      toast(
        "error",
        t("Khoản vừa kiểm tra chưa được lưu. Hãy mở lại và ghi lần nữa."),
      );
    else if (answered.length === items.length)
      toast("success", t("Đã kiểm tra xong, khoản này đã được lưu."));
    else
      toast(
        "warning",
        t("Vẫn chưa kết nối được. Hãy kiểm tra lại khi có mạng."),
      );
    setBusy(false);
    drop(answered);
  }
  return (
    <div className="unconfirmed-save" role="status">
      <p>{t("{0} khoản chưa chắc đã lưu", { 0: items.length })}</p>
      <button
        type="button"
        className="expense-secondary"
        aria-busy={busy}
        disabled={busy}
        onClick={() => void check()}
      >
        {t(busy ? "Đang kiểm tra…" : "Kiểm tra lại")}
      </button>
      <button
        type="button"
        className="expense-icon-button"
        aria-label={t("Bỏ lời nhắc này")}
        disabled={busy}
        onClick={() => drop(items.map((item) => item.id))}
      >
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * What a form knows about its last save. `offline`: nothing was sent, so the
 * form stays free to edit or close. `uncertain`: it was sent but the answer
 * was lost, so the fields stay as sent and only the same command may repeat.
 */
export function useSaveOutcome() {
  const [offline, setOffline] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  useEffect(() => {
    if (!offline) return;
    const back = () => setOffline(false);
    window.addEventListener("online", back);
    return () => window.removeEventListener("online", back);
  }, [offline]);
  return {
    offline,
    setOffline,
    uncertain,
    setUncertain,
    notice:
      offline || uncertain ? (
        <SaveNotice offline={offline} uncertain={uncertain} />
      ) : null,
  };
}

function SaveNotice({
  offline,
  uncertain,
}: {
  offline: boolean;
  uncertain: boolean;
}) {
  const { t } = useI18n();
  const Icon = offline ? WifiOff : TriangleAlert;
  return (
    <p role="alert" className="expense-notice is-caution dialog-notice">
      <Icon size={20} aria-hidden="true" />
      <span>
        {t(
          !uncertain
            ? "Chưa có mạng nên chưa lưu được. Nội dung vẫn còn ở đây."
            : offline
              ? "Vẫn chưa có mạng nên chưa kiểm tra được. Bạn có thể đóng lại và kiểm tra sau."
              : "Chưa xác nhận kết quả lưu. Bấm lại nút bên dưới để kiểm tra, sẽ không bị ghi hai lần. Bạn cũng có thể đóng lại và kiểm tra sau.",
        )}
      </span>
    </p>
  );
}
