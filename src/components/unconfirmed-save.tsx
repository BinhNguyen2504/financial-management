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
import { useMoney } from "@/components/privacy";
import { useToast } from "@/components/toast";
import { useUser } from "@/features/profile/user-provider";
import { useI18n } from "@/i18n/provider";
import { announceDataChange } from "@/lib/foreground-refresh";
import {
  beforeReset,
  isOffline,
  signedOut,
  wasRefused,
} from "@/lib/save-outcome";

/** Sends the very same command again; its id keeps it from being stored twice. */
type Resend = () => Promise<unknown>;
/** What the person was saving, in the words of the form. */
type Label = { what: string; amount?: string };
type Kept = Label & { id: string; owner: string; resend: Resend };

/** The amount inside a sent command, if it has one. */
export function sentAmount(command: { action: object }): string | undefined {
  const action = command.action as {
    amount?: unknown;
    transaction?: { amount?: unknown };
  };
  const amount = action.amount ?? action.transaction?.amount;
  return typeof amount === "string" && /^\d+$/.test(amount)
    ? amount
    : undefined;
}

const KeepContext = createContext<(resend: Resend, label: Label) => void>(
  () => {},
);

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
      value={(resend, label) => {
        setKept((items) => [
          ...items,
          { ...label, id: crypto.randomUUID(), owner, resend },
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
  const money = useMoney();
  const [busy, setBusy] = useState(false);
  const name = ({ what, amount }: Kept) =>
    amount ? `${what} · ${money(amount)}` : what;
  async function check() {
    setBusy(true);
    const saved: Kept[] = [];
    const refused: Kept[] = [];
    const unclear: Kept[] = [];
    let ended = false;
    // One after another. Two commands sent from the same version cannot both be
    // stored now, so each one's answer is reported by name.
    for (const item of items) {
      try {
        await item.resend();
        saved.push(item);
      } catch (error) {
        if (beforeReset(error)) unclear.push(item);
        else if (wasRefused(error)) refused.push(item);
        else if (signedOut(error)) {
          ended = true;
          break;
        }
      }
    }
    const answered = [...saved, ...refused, ...unclear];
    if (answered.length) announceDataChange();
    const say = (key: string, list: Kept[]) =>
      list.length ? t(key, { 0: list.map(name).join("; ") }) : "";
    const waiting = answered.length < items.length;
    toast(
      refused.length || unclear.length
        ? "error"
        : waiting
          ? "warning"
          : "success",
      [
        say("Đã lưu: {0}.", saved),
        say("Chưa lưu: {0}. Hãy ghi lại khoản này.", refused),
        say(
          "Không kiểm tra được: {0}. Hãy xem trong sổ trước khi ghi lại.",
          unclear,
        ),
        waiting &&
          t(
            ended
              ? "Phiên đăng nhập đã hết. Hãy đăng nhập lại và xem trong sổ trước khi ghi lại."
              : "Vẫn chưa kết nối được. Hãy kiểm tra lại khi có mạng.",
          ),
      ]
        .filter(Boolean)
        .join(" "),
    );
    setBusy(false);
    drop(answered.map((item) => item.id));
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
