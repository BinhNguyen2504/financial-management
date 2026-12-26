import { quotes, type Quote } from "./catalog";

/** Shares no factor with the number of notes, so a round visits every one;
 * wider than any topic, so two days in a row never share a subject. */
const STRIDE = 73;

/** Presses of "Another note" on this browser. Anything unreadable counts as none. */
export function parseSkips(raw: string): number {
  return /^\d{1,9}$/.test(raw) ? Number(raw) : 0;
}

/** The note of a Vietnam calendar day (`YYYY-MM-DD`). The date alone decides
 * it, so every device shows the same one until the user asks for another. */
export function dailyQuote(date: string, skips = 0): Quote {
  const day = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
  return quotes[((day + skips) * STRIDE) % quotes.length];
}
