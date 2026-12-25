import { moneyLeft } from "./balance";
import type { ExpenseRow } from "./types";

const sum = (values: string[]) =>
  values.reduce((total, value) => total + BigInt(value), 0n).toString();

function figures(rows: readonly ExpenseRow[], pending: Pending) {
  if (!rows.length) return null;
  return {
    /** Left over from the month before. */
    opening: sum(rows.map((r) => r.opening)),
    /** Put in during the month, extra money included. */
    added: sum(rows.flatMap((r) => [r.funding, r.extra])),
    /** Everything the jars held this month: opening + added. */
    held: sum(rows.map((r) => r.available)),
    /** Nothing typed yet counts as nothing spent, never as used up. */
    spent: sum(rows.map((r) => (pending(r) ? "0" : r.spent))),
    /** held − spent. */
    left: sum(rows.map((r) => moneyLeft(r, pending(r)))),
    target: sum(rows.map((r) => r.target)),
  };
}
type Pending = (row: ExpenseRow) => boolean;
export type JarFigures = NonNullable<ReturnType<typeof figures>>;

/**
 * One month's money, the same wherever it is shown. Overview and Budgets both
 * read it, so one name never stands for two amounts. `spending` covers this
 * month's spending jars and `reserve` the savings jars, whose money is meant
 * for later. Stopped jars take no more spending, so they are in neither.
 */
export function monthFigures(rows: readonly ExpenseRow[], pending: Pending) {
  const active = rows.filter((r) => r.active);
  return {
    spending: figures(
      active.filter((r) => r.kind === "monthly"),
      pending,
    ),
    reserve: figures(
      active.filter((r) => r.kind === "accumulation"),
      pending,
    ),
  };
}
