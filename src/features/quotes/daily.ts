import { quotes, type Note } from "./catalog";
import { dayNumber } from "./moments";

/** Shares no factor with the number of notes, so a round visits every one;
 * wider than any topic, so two days in a row never share a subject. */
const STRIDE = 73;
/** The user's own and saved notes come up on every third step. */
const OWN_TURN = 3;

/** Presses of "Another note" on this browser. Anything unreadable counts as none. */
export function parseSkips(raw: string): number {
  return /^\d{1,9}$/.test(raw) ? Number(raw) : 0;
}

/** The note of a Vietnam calendar day (`YYYY-MM-DD`). The date alone decides
 * it, so every device shows the same one until the user asks for another,
 * saves a note or writes one. */
export function dailyQuote(
  date: string,
  skips = 0,
  kept: readonly Note[] = [],
): Note {
  const step = dayNumber(date) + skips;
  if (kept.length && step % OWN_TURN === 0)
    return kept[(step / OWN_TURN) % kept.length];
  return quotes[(step * STRIDE) % quotes.length];
}
