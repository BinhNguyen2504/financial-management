import type { ExpenseAction, ExpenseCommand } from "@/domain/expenses/schema";
import type { ExpenseView } from "@/domain/expenses/types";
import { generationHeaders, generationOf } from "@/lib/data-generation";
import { notSent } from "@/lib/save-outcome";
import { apiJSON, RequestError } from "./api";

export const newCommand = (
  view: ExpenseView,
  action: ExpenseAction,
): ExpenseCommand => ({
  id: crypto.randomUUID(),
  expectedVersion: view.book?.version ?? 0,
  action,
});
/** Saves one command; `version` is the history entry it made. */
export function sendCommand(view: ExpenseView, command: ExpenseCommand) {
  return apiJSON<{ version: number; view?: ExpenseView }>(
    "/commands?return=view",
    {
      method: "POST",
      headers: generationHeaders(generationOf(view)),
      body: JSON.stringify(command),
    },
  );
}
/** The server may have saved the command although the answer was lost. */
export const unknownWrite = (e: unknown) =>
  !notSent(e) &&
  (!(e instanceof RequestError) ||
    !e.status ||
    e.status >= 500 ||
    e.code === "INVALID_RESPONSE");
