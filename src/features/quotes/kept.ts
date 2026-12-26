import { quotes, type Note } from "./catalog";
import { momentNotes } from "./moments";

export const OWN_NOTE_LENGTH = 140;
export const OWN_NOTE_LIMIT = 50;

/** What one account keeps in this browser: ids of saved notes, and own words. */
export type Kept = {
  saved: string[];
  own: { id: string; text: string }[];
};

/** Reads what the browser holds; anything damaged is left out, never thrown. */
export function parseKept(raw: string): Kept {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return { saved: [], own: [] };
  }
  const { saved, own } = (value ?? {}) as Record<string, unknown>;
  return {
    saved: Array.isArray(saved)
      ? [...new Set(saved.filter((id) => typeof id === "string"))]
      : [],
    own: Array.isArray(own)
      ? own
          .filter(
            (note): note is Kept["own"][number] =>
              typeof note?.id === "string" &&
              typeof note.text === "string" &&
              !!note.text.trim(),
          )
          .map(({ id, text }) => ({ id, text: text.slice(0, OWN_NOTE_LENGTH) }))
          .slice(0, OWN_NOTE_LIMIT)
      : [],
  };
}

/** One line, without the gaps a phone keyboard leaves behind. */
export const cleanOwnNote = (text: string) =>
  text.replace(/\s+/gu, " ").trim().slice(0, OWN_NOTE_LENGTH);

const known = new Map<string, Note>(
  [...quotes, ...momentNotes].map((note) => [note.id, note]),
);

export function savedNotes(kept: Kept): Note[] {
  return kept.saved.flatMap((id) => known.get(id) ?? []);
}

/** Own words read the same in both languages. */
export function keptNotes(kept: Kept): Note[] {
  return [
    ...kept.own.map(({ id, text }) => ({ id, vi: text, en: text })),
    ...savedNotes(kept),
  ];
}
