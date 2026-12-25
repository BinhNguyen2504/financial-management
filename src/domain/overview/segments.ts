import type { WidgetId } from "./layout";

export const bookIds = ["income", "savings", "investments", "funds"] as const;
export type BookId = (typeof bookIds)[number];
export const isBook = (id: WidgetId): id is BookId =>
  (bookIds as readonly WidgetId[]).includes(id);

/**
 * Books that stand next to each other share one card. The order the user
 * chose is never changed: another card between two books keeps them apart.
 */
export function overviewSegments(
  widgets: readonly WidgetId[],
): (Exclude<WidgetId, BookId> | BookId[])[] {
  const segments: (Exclude<WidgetId, BookId> | BookId[])[] = [];
  for (const id of widgets) {
    const last = segments.at(-1);
    if (!isBook(id)) segments.push(id as Exclude<WidgetId, BookId>);
    else if (Array.isArray(last)) last.push(id);
    else segments.push([id]);
  }
  return segments;
}
