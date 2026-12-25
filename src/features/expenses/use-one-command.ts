"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { ExpenseAction, ExpenseCommand } from "@/domain/expenses/schema";
import type { ExpenseView } from "@/domain/expenses/types";
import {
  useKeepUnconfirmed,
  useSaveOutcome,
} from "@/components/unconfirmed-save";
import { useI18n } from "@/i18n/provider";
import { notSent, wasRefused } from "@/lib/save-outcome";
import { RequestError } from "./api";
import { newCommand, sendCommand, unknownWrite } from "./send-command";

/** One decision, one command: used by small dialogs that need no draft of figures. */
export function useOneCommand({
  what,
  view,
  onSaved,
  onReload,
}: {
  /** Names this decision if its answer is lost. */
  what: string;
  view: ExpenseView;
  onSaved: (view?: ExpenseView) => Promise<void>;
  onReload: () => Promise<ExpenseView>;
}) {
  const { t: tr } = useI18n("expenses");
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const { setOffline, uncertain, setUncertain, notice } = useSaveOutcome();
  const keep = useKeepUnconfirmed();
  const [error, setError] = useState("");
  // Repeating an unanswered command must send the same one.
  const pending = useRef<ExpenseCommand | null>(null);
  async function save(action: ExpenseAction, done: () => void) {
    if (busy) return;
    const command = uncertain ? pending.current! : newCommand(view, action);
    pending.current = command;
    setBusy(true);
    setError("");
    setOffline(false);
    try {
      const saved = await sendCommand(view, command);
      done();
      await onSaved(saved.view);
    } catch (e) {
      if (e instanceof RequestError && e.status === 401) {
        router.replace("/login?next=%2Fbudgets");
        return;
      }
      if (notSent(e)) {
        setOffline(true);
        return;
      }
      if (unknownWrite(e)) {
        setUncertain(true);
        return;
      }
      if (wasRefused(e)) setUncertain(false);
      setError(
        e instanceof RequestError && e.code === "VERSION_CONFLICT"
          ? tr("Dữ liệu vừa thay đổi ở nơi khác. Hãy kiểm tra rồi thử lại.")
          : e instanceof Error
            ? e.message
            : tr("Không thể lưu. Vui lòng thử lại."),
      );
      await onReload().catch(() => {});
    } finally {
      setBusy(false);
    }
  }
  /** For closing the dialog while the answer is still missing. */
  const keepUnconfirmed = uncertain
    ? () => {
        const command = pending.current!;
        keep(() => sendCommand(view, command), { what });
      }
    : undefined;
  return { busy, uncertain, error, save, notice, keepUnconfirmed };
}
