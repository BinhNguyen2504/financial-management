"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { ExpenseAction, ExpenseCommand } from "@/domain/expenses/schema";
import type { ExpenseView } from "@/domain/expenses/types";
import { useI18n } from "@/i18n/provider";
import { RequestError } from "./api";
import { newCommand, sendCommand, unknownWrite } from "./send-command";

/** One decision, one command: used by small dialogs that need no draft of figures. */
export function useOneCommand({
  view,
  onSaved,
  onReload,
}: {
  view: ExpenseView;
  onSaved: (view?: ExpenseView) => Promise<void>;
  onReload: () => Promise<ExpenseView>;
}) {
  const { t: tr } = useI18n("expenses");
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [error, setError] = useState("");
  // Repeating an unanswered command must send the same one.
  const pending = useRef<ExpenseCommand | null>(null);
  async function save(action: ExpenseAction, done: () => void) {
    if (busy) return;
    const command = uncertain ? pending.current! : newCommand(view, action);
    pending.current = command;
    setBusy(true);
    setError("");
    try {
      const saved = await sendCommand(view, command);
      done();
      await onSaved(saved.view);
    } catch (e) {
      if (e instanceof RequestError && e.status === 401) {
        router.replace("/login?next=%2Fbudgets");
        return;
      }
      const unknown = unknownWrite(e);
      setUncertain(unknown);
      setError(
        unknown
          ? tr(
              "Chưa xác nhận kết quả lưu. Nội dung của bạn được giữ; bấm xác nhận lại để kiểm tra.",
            )
          : e instanceof RequestError && e.code === "VERSION_CONFLICT"
            ? tr("Dữ liệu vừa thay đổi ở nơi khác. Hãy kiểm tra rồi thử lại.")
            : e instanceof Error
              ? e.message
              : tr("Không thể lưu. Vui lòng thử lại."),
      );
      if (!unknown) await onReload().catch(() => {});
    } finally {
      setBusy(false);
    }
  }
  return { busy, uncertain, error, save };
}
