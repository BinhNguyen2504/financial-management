import { valueHistory } from "../shared/value-history";
import { activeTransactions } from "./model";
import type { InvestmentBook } from "./types";

export type InvestmentValueSource = "opening" | "buy" | "sell" | "valuation";

/**
 * The value of one investment over time, from the current revision of each
 * transaction that sets it. Buy and sell move the value with money in or out,
 * so only opening values and revaluations carry a change from the point before.
 */
export function investmentValueHistory(
  book: InvestmentBook,
  categoryId: string,
) {
  const points = activeTransactions(book).flatMap(
    ({ transaction, sequence }) => {
      if (transaction.categoryId !== categoryId) return [];
      const source: InvestmentValueSource | null =
        transaction.kind === "openingInvestment"
          ? "opening"
          : transaction.kind === "buy" ||
              transaction.kind === "sell" ||
              transaction.kind === "valuation"
            ? transaction.kind
            : null;
      if (!source || !("value" in transaction)) return [];
      return [
        {
          id: transaction.id,
          date: transaction.date,
          value: transaction.value,
          sequence,
          source,
          comparable: source === "opening" || source === "valuation",
        },
      ];
    },
  );
  return valueHistory(points);
}
