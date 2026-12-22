import { applyAction, toView } from "@/domain/expenses/engine";
import type { ExpenseView } from "@/domain/expenses/types";

export interface FundingMark {
  jarId: string;
  month: string;
  funded: boolean;
}

/**
 * What the screen shows while "đã bỏ tiền" marks are still being saved. The
 * figures come from the same engine the server runs, so nothing jumps when the
 * answer arrives. For display only: the version and history stay as stored, and
 * commands are always built from the stored view.
 */
export function withFundingMarks<T extends ExpenseView>(
  view: T,
  marks: readonly FundingMark[],
): T {
  if (!view.book || !marks.length) return view;
  const clock = { today: view.today, now: `${view.today}T00:00:00.000Z` };
  let book = view.book;
  for (const mark of marks)
    try {
      book = applyAction(book, { type: "setJarFunded", ...mark }, clock);
    } catch {
      // The server decides and reports; until then the jar stays as stored.
    }
  return {
    ...view,
    rows: toView(book, clock).rows,
    book: { ...view.book, inputs: book.inputs },
  };
}
