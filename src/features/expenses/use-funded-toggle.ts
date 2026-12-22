"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useToast } from "@/components/toast";
import type { ExpenseCommand } from "@/domain/expenses/schema";
import type { ExpenseRow, ExpenseView } from "@/domain/expenses/types";
import { useI18n } from "@/i18n/provider";
import { generationHeaders, generationOf } from "@/lib/data-generation";
import { apiJSON, RequestError } from "./api";
import { withFundingMarks, type FundingMark } from "./funding-marks";

/** Whether a row counts as already put in the jar. Sealed rows have no flag and were funded. */
export const isFunded = (row: ExpenseRow) => row.funded !== false;
/** Planned months and stopped jars cannot be marked (the engine rejects them too). */
export const canMarkFunded = (row: ExpenseRow) =>
  row.status !== "planned" && row.active;
const keyOf = (row: ExpenseRow) => `${row.jarId}/${row.month}`;

/**
 * One-tap "đã bỏ tiền" mark. It commits straight away, so a second tap undoes it.
 * Taps on different jars are queued and sent one after another because every
 * command carries the book version. The screen shows the result at once
 * (`shown`) with a small pending state, and falls back to the stored figures
 * when a mark could not be saved.
 */
export function useFundedToggle({
  view,
  acceptView,
  reload,
}: {
  view: ExpenseView | null;
  acceptView: (next: ExpenseView) => void;
  reload: () => Promise<ExpenseView>;
}) {
  const { t: tr } = useI18n("expenses");
  const toast = useToast();
  const router = useRouter();
  // A null mark failed and is waiting for the reload: busy, but no longer shown.
  const [pending, setPending] = useState<
    ReadonlyMap<string, FundingMark | null>
  >(new Map());
  const queued = useRef(new Map<string, FundingMark | null>());
  const chain = useRef<Promise<void>>(Promise.resolve());
  // The newest view this hook knows, so queued commands carry the latest version.
  const latest = useRef(view);
  const signedOut = useRef(false);
  useEffect(() => {
    latest.current = view;
  }, [view]);
  const saving = pending.size > 0;
  useEffect(() => {
    if (!saving) return;
    // The screen already looks saved, so leaving now needs a warning.
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [saving]);
  const shown = useMemo(
    () =>
      view &&
      withFundingMarks(
        view,
        [...pending.values()].filter((mark) => mark !== null),
      ),
    [view, pending],
  );
  function settle(key: string) {
    queued.current.delete(key);
    setPending(new Map(queued.current));
  }
  /** Resolves to whether the mark was saved. */
  async function send(
    row: ExpenseRow,
    funded: boolean,
    quiet = false,
  ): Promise<boolean> {
    const current = latest.current;
    if (!current?.book || signedOut.current) return false;
    const command: ExpenseCommand = {
      id: crypto.randomUUID(),
      expectedVersion: current.book.version,
      action: {
        type: "setJarFunded",
        jarId: row.jarId,
        month: row.month,
        funded,
      },
    };
    try {
      const result = await apiJSON<{ view?: ExpenseView }>(
        "/commands?return=view",
        {
          method: "POST",
          headers: generationHeaders(generationOf(current)),
          body: JSON.stringify(command),
        },
      );
      if (result.view) {
        latest.current = result.view;
        acceptView(result.view);
      } else latest.current = await reload();
      if (!quiet)
        toast(
          "success",
          funded
            ? tr("Đã bỏ tiền vào {0}.", { 0: row.name })
            : tr("Đã hoàn tác bỏ tiền vào {0}.", { 0: row.name }),
        );
      return true;
    } catch (e) {
      queued.current.set(keyOf(row), null);
      setPending(new Map(queued.current));
      if (e instanceof RequestError && e.status === 401) {
        signedOut.current = true;
        router.replace("/login?next=%2Fbudgets");
        return false;
      }
      const unknownWrite =
        !(e instanceof RequestError) ||
        e.status === undefined ||
        e.status === 0 ||
        e.status >= 500 ||
        e.code === "INVALID_RESPONSE";
      if (unknownWrite) {
        // The write may have landed; show the stored state instead of guessing.
        toast(
          "warning",
          tr("Chưa xác nhận được kết quả lưu. Đã tải lại dữ liệu để kiểm tra."),
        );
      } else {
        toast(
          "error",
          e.code === "VERSION_CONFLICT"
            ? tr("Dữ liệu đã thay đổi ở nơi khác. Đã tải lại, hãy thử lại.")
            : e.message,
        );
      }
      await reload()
        .then((next) => (latest.current = next))
        .catch(() => {});
      return false;
    }
  }
  function enqueue(row: ExpenseRow, funded: boolean, quiet = false) {
    const key = keyOf(row);
    if (!latest.current?.book || queued.current.has(key))
      return Promise.resolve(false);
    queued.current.set(key, { jarId: row.jarId, month: row.month, funded });
    setPending(new Map(queued.current));
    const result = chain.current.then(() => send(row, funded, quiet));
    chain.current = result.then(() => settle(key));
    return result;
  }
  /** Payday: mark several jars in one go, reported once, with one undo. */
  async function markAll(rows: ExpenseRow[], funded = true) {
    const saved = await Promise.all(
      rows.map((row) => enqueue(row, funded, true)),
    );
    const done = rows.filter((_, index) => saved[index]);
    // A failed jar already reported its own problem; do not cover that message.
    if (done.length !== rows.length || !done.length) return;
    if (funded)
      toast("success", tr("Đã bỏ tiền vào {0} hũ.", { 0: done.length }), {
        label: tr("Hoàn tác"),
        run: () => void markAll(done, false),
      });
    else toast("success", tr("Đã hoàn tác {0} hũ.", { 0: done.length }));
  }
  return {
    /** The view to display; commands and dialogs keep using the stored one. */
    shown,
    toggle: (row: ExpenseRow) => void enqueue(row, !isFunded(row)),
    markAll,
    isPending: (row: ExpenseRow) => pending.has(keyOf(row)),
    /** True while any mark is being saved; for the screen-reader status. */
    saving,
  };
}
