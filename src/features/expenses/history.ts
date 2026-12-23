import type { ExpenseBook } from "@/domain/expenses/types";

type Entry = ExpenseBook["audit"][number];
const money = (value: unknown) =>
  typeof value === "string" && /^\d+$/.test(value) ? value : null;

/**
 * The amount a history entry already stores: what was spent, or what was left
 * in the jar. Entries without one, and older ones in another shape, show none.
 */
export function historyAmount(
  entry: Entry,
): { kind: "spent" | "left"; amount: string } | null {
  const detail = (entry.detail ?? {}) as Record<string, unknown>;
  if (["quickSpend", "undoQuickSpend", "upsertSpend"].includes(entry.action)) {
    const amount = money(detail.amount);
    return amount === null ? null : { kind: "spent", amount };
  }
  if (entry.action === "editMonth") {
    const amount = money(detail.closing);
    return amount === null ? null : { kind: "left", amount };
  }
  return null;
}

/** A funding mark can be set or taken back; the history says which. */
export const historyAction = (entry: Entry) =>
  entry.action === "setJarFunded" &&
  (entry.detail as { funded?: unknown } | null)?.funded === false
    ? "unsetJarFunded"
    : entry.action;
