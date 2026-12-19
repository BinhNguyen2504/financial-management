import { valueHistory } from "../shared/value-history";
import { activeTransactions } from "./model";
import type { SavingsBook } from "./types";

export type GoldPriceSource = "opening" | "update";

/**
 * Every reference resale price of one gold category, oldest first: the price
 * entered with the opening balance and each "Cập nhật giá vàng". These are the
 * same prices the valuation uses; buy/sell prices are trades, not references.
 */
export function goldPriceHistory(book: SavingsBook, categoryId: string) {
  const opening = activeTransactions(book).flatMap(
    ({ transaction, sequence }) =>
      transaction.kind === "openingGold" &&
      transaction.categoryId === categoryId
        ? [
            {
              id: transaction.id,
              date: transaction.date,
              value: transaction.unitPrice,
              sequence,
              source: "opening" as GoldPriceSource,
            },
          ]
        : [],
  );
  const updates = book.prices
    .filter((price) => price.categoryId === categoryId)
    .map((price) => ({
      id: price.id,
      date: price.date,
      value: price.price,
      sequence: price.sequence,
      source: "update" as GoldPriceSource,
    }));
  return valueHistory([...opening, ...updates]);
}
