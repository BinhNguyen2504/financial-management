import type { HelpArticles, HelpPageId } from "./types";

/** One searchable place in Help: a section's prose or one term/task item. */
export type HelpEntry = {
  pageId: HelpPageId;
  pageTitle: string;
  sectionId: string;
  sectionTitle: string;
  /** `data-help-id` to jump to: the item id, or the section id. */
  anchor: string;
  title: string;
  text: string;
};

export type HelpSnippet = { text: string; hit: boolean }[];
export type HelpResult = HelpEntry & { score: number; snippet: HelpSnippet };

const MARKS = /[\u0300-\u036f]/g;
const EMPHASIS = /\*\*|==/g;

/** Accent-insensitive fold that keeps one output char per input char, so a
 * match position in the folded text is the same position in the original. */
export function foldForSearch(value: string) {
  let out = "";
  for (const char of value) {
    const folded = char
      .normalize("NFD")
      .replace(MARKS, "")
      .replace(/[đĐ]/g, "d")
      .toLowerCase();
    out += folded.length === 1 ? folded : (folded[0] ?? " ");
    // Astral characters (emoji) count two UTF-16 units: keep lengths aligned.
    if (char.length === 2) out += " ";
  }
  return out;
}

function plain(value: string) {
  return value.replace(EMPHASIS, "");
}

export function buildHelpIndex(
  articles: HelpArticles,
  pages: { id: HelpPageId; title: string }[],
): HelpEntry[] {
  const entries: HelpEntry[] = [];
  for (const page of pages) {
    const article = articles[page.id];
    if (!article) continue;
    for (const section of article.sections) {
      const base = {
        pageId: page.id,
        pageTitle: page.title,
        sectionId: section.id,
        sectionTitle: section.title,
      };
      if (section.paragraphs?.length)
        entries.push({
          ...base,
          anchor: section.id,
          title: section.title,
          text: plain(section.paragraphs.join(" ")),
        });
      for (const item of section.items ?? [])
        entries.push({
          ...base,
          anchor: item.id,
          title: plain(item.title),
          text: plain(
            [...item.paragraphs, ...(item.steps ?? []), item.result ?? ""]
              .filter(Boolean)
              .join(" "),
          ),
        });
    }
  }
  return entries;
}

const isWordChar = (char: string | undefined) =>
  char !== undefined && /[a-z0-9]/.test(char);

/** Start positions where `word` begins a word in folded text (prefix match):
 * "tiet" finds "tiết kiệm", but "gia" does not light up inside "giao". */
function wordStarts(folded: string, word: string) {
  const found: number[] = [];
  let at = folded.indexOf(word);
  while (at >= 0) {
    if (!isWordChar(folded[at - 1])) found.push(at);
    at = folded.indexOf(word, at + 1);
  }
  return found;
}

function snippet(text: string, folded: string, words: string[]): HelpSnippet {
  const first = Math.min(...words.flatMap((word) => wordStarts(folded, word)));
  if (!Number.isFinite(first))
    return [
      { text: text.length > 160 ? `${text.slice(0, 160)}…` : text, hit: false },
    ];
  const start = Math.max(0, text.lastIndexOf(" ", Math.max(0, first - 50)) + 1);
  const end = Math.min(text.length, start + 180);
  const window = text.slice(start, end);
  const marks = new Array<boolean>(window.length).fill(false);
  for (const word of words)
    for (const at of wordStarts(folded, word))
      if (at >= start && at < end)
        marks.fill(
          true,
          at - start,
          Math.min(window.length, at - start + word.length),
        );
  const parts: HelpSnippet = [];
  for (let i = 0; i < window.length; i++) {
    const last = parts.at(-1);
    if (last && last.hit === marks[i]) last.text += window[i];
    else parts.push({ text: window[i], hit: marks[i] });
  }
  if (start > 0) parts.unshift({ text: "…", hit: false });
  if (end < text.length) parts.push({ text: "…", hit: false });
  return parts;
}

/** Every word must start a word somewhere (accents optional). Titles weigh
 * more than prose, and terms ("Thuật ngữ") slightly more than other items. */
export function searchHelp(
  entries: HelpEntry[],
  query: string,
  limit = 20,
): HelpResult[] {
  // Some Vietnamese keyboards type decomposed accents; only the folded form
  // of the query is used, so composing it first is safe.
  const phrase = foldForSearch(query.normalize("NFC").trim()).replace(
    /\s+/g,
    " ",
  );
  const words = [
    ...new Set(phrase.split(" ").filter((word) => word.length > 0)),
  ];
  if (!words.length || phrase.length < 2) return [];
  const results: HelpResult[] = [];
  for (const entry of entries) {
    const title = foldForSearch(entry.title);
    const text = foldForSearch(entry.text);
    const pageTitle = foldForSearch(entry.pageTitle);
    let score = 0;
    let matched = true;
    for (const word of words) {
      const inTitle = wordStarts(title, word).length > 0;
      const inText = wordStarts(text, word).length > 0;
      const inPage = wordStarts(pageTitle, word).length > 0;
      if (!inTitle && !inText && !inPage) {
        matched = false;
        break;
      }
      score += (inTitle ? 8 : 0) + (inText ? 2 : 0) + (inPage ? 1 : 0);
    }
    if (!matched) continue;
    if (words.length > 1 && wordStarts(title, phrase).length) score += 8;
    else if (words.length > 1 && wordStarts(text, phrase).length) score += 3;
    if (entry.sectionId === "terms") score += 1;
    results.push({
      ...entry,
      score,
      snippet: snippet(entry.text, text, words),
    });
  }
  return results
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, limit);
}
