import { describe, expect, it } from "vitest";
import { quotes } from "../src/features/quotes/catalog";
import { dailyQuote, parseSkips } from "../src/features/quotes/daily";
import {
  cleanOwnNote,
  keptNotes,
  OWN_NOTE_LENGTH,
  parseKept,
} from "../src/features/quotes/kept";
import {
  momentNote,
  momentNotes,
  momentOf,
} from "../src/features/quotes/moments";

const day = (offset: number) =>
  new Date(Date.UTC(2026, 11, 26 + offset)).toISOString().slice(0, 10);

const topic = (id: string) => quotes.find((quote) => quote.id === id)!.topic;

describe("original bilingual quote catalog", () => {
  it("contains 200 unique notes with complete copy under 35 words", () => {
    expect(quotes).toHaveLength(200);
    expect(new Set(quotes.map((quote) => quote.id)).size).toBe(200);
    for (const locale of ["vi", "en"] as const) {
      expect(
        new Set(quotes.map((quote) => quote[locale].toLocaleLowerCase(locale)))
          .size,
      ).toBe(200);
      for (const quote of quotes) {
        expect(quote[locale].trim(), quote.id).not.toBe("");
        expect(
          quote[locale].trim().split(/\s+/u).length,
          `${quote.id}/${locale}`,
        ).toBeLessThanOrEqual(35);
        expect(quote[locale], quote.id).not.toMatch(
          /\p{Extended_Pictographic}/u,
        );
        expect(quote[locale], quote.id).not.toMatch(/<[^>]*>/u);
      }
    }
  });
  it("gives half its notes to money, habits and goals, and varies how they open", () => {
    const near = quotes.filter((quote) =>
      ["money", "habits", "goals"].includes(quote.topic),
    );
    expect(near.length).toBeGreaterThanOrEqual(quotes.length / 2);
    const openings = new Map<string, number>();
    for (const quote of quotes) {
      const word = quote.vi.split(/\s/u)[0];
      openings.set(word, (openings.get(word) ?? 0) + 1);
    }
    expect(Math.max(...openings.values())).toBeLessThanOrEqual(20);
  });
});

describe("note of the day", () => {
  it("is decided by the date alone and never repeats a subject two days in a row", () => {
    expect(dailyQuote("2026-12-26")).toBe(dailyQuote("2026-12-26"));
    for (let i = 0; i < 400; i++)
      expect(topic(dailyQuote(day(i)).id)).not.toBe(
        topic(dailyQuote(day(i + 1)).id),
      );
  });
  it("shows every note once before the first returns", () => {
    const round = Array.from({ length: 200 }, (_, i) => dailyQuote(day(i)).id);
    expect(new Set(round).size).toBe(200);
    expect(dailyQuote(day(200)).id).toBe(round[0]);
  });
  it("moves on for each skip, and tomorrow does not bring a skipped note back", () => {
    const seen = [0, 1, 2, 3].map((skips) => dailyQuote(day(0), skips).id);
    expect(new Set(seen).size).toBe(4);
    expect(seen).not.toContain(dailyQuote(day(1), 3).id);
  });
  it("counts unreadable skips as none", () => {
    expect(
      ["7", "0", "", "-1", "1.5", "x", "9".repeat(30)].map(parseSkips),
    ).toEqual([7, 0, 0, 0, 0, 0, 0]);
  });
});

describe("timely notes", () => {
  const none = { funded: false, over: false };
  it("puts a fresh contribution first, then the first three days of a month", () => {
    expect(momentOf("2026-12-02", { funded: true, over: true })).toBe("funded");
    expect(momentOf("2026-12-03", { funded: false, over: true })).toBe("month");
    expect(momentOf("2026-12-04", none)).toBeNull();
  });
  it("speaks about a jar over its limit every other day only", () => {
    const days = ["2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23"].map(
      (date) => momentOf(date, { funded: false, over: true }),
    );
    expect(days.filter(Boolean)).toHaveLength(2);
    expect(days[0]).toBe(days[2]);
    expect(days[0]).not.toBe(days[1]);
  });
  it("is complete in both languages, has its own ids and names no amount", () => {
    const ids = [...quotes, ...momentNotes].map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const note of momentNotes) {
      for (const text of [note.vi, note.en]) {
        expect(text.split(/\s+/u).length, note.id).toBeLessThanOrEqual(35);
        expect(text, note.id).not.toMatch(/\d|₫/u);
      }
    }
    expect(momentNote("over", "2026-12-20")).toBe(
      momentNote("over", "2026-12-20"),
    );
  });
});

describe("kept notes", () => {
  it("leaves out anything damaged and never throws", () => {
    for (const raw of ["", "x", "null", "[]", '{"saved":1,"own":{}}'])
      expect(parseKept(raw)).toEqual({ saved: [], own: [] });
    expect(
      parseKept(
        JSON.stringify({
          saved: ["money-01", "money-01", 3],
          own: [
            null,
            { id: "a" },
            { id: "b", text: " " },
            { id: "c", text: "Đi biển" },
          ],
        }),
      ),
    ).toEqual({ saved: ["money-01"], own: [{ id: "c", text: "Đi biển" }] });
  });
  it("cleans own words to one line of limited length", () => {
    expect(cleanOwnNote("  Để dành \n cho   mẹ ")).toBe("Để dành cho mẹ");
    expect(cleanOwnNote("a".repeat(500))).toHaveLength(OWN_NOTE_LENGTH);
  });
  it("brings each kept note up on every third step and skips unknown ids", () => {
    const kept = keptNotes({
      saved: ["money-01", "gone-99", "month-1"],
      own: [{ id: "own-1", text: "Đi biển" }],
    });
    expect(kept.map(({ id }) => id)).toEqual(["own-1", "money-01", "month-1"]);
    const seen = Array.from({ length: 9 }, (_, i) =>
      dailyQuote(day(i), 0, kept),
    ).filter((note) => kept.includes(note));
    expect(new Set(seen).size).toBe(3);
  });
});
