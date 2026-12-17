import type { ExpenseRow, MonthInput } from "./types";

/**
 * A monthly jar of the current month that holds money but whose remaining
 * balance has not been typed yet. The engine then assumes a closing balance of
 * 0, so `spent`/`closing`/`over` are an assumption rather than something the
 * user recorded; the UI must say so instead of showing the jar as used up.
 * Presentation only: no stored value and no calculation depends on it.
 */
export function isBalancePending(
  row: ExpenseRow,
  inputs: readonly Pick<MonthInput, "jarId" | "month" | "closing">[],
): boolean {
  return (
    row.kind === "monthly" &&
    row.status === "provisional" &&
    row.active &&
    row.funded !== false &&
    BigInt(row.available) > 0n &&
    inputs.find((i) => i.jarId === row.jarId && i.month === row.month)
      ?.closing == null
  );
}
