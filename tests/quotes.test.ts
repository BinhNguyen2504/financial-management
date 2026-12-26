import { describe, expect, it } from "vitest";
import { quotes } from "../src/features/quotes/catalog";
import { dailyQuote, parseSkips } from "../src/features/quotes/daily";

const day = (offset: number) =>
  new Date(Date.UTC(2026, 11, 26 + offset)).toISOString().slice(0, 10);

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
      expect(dailyQuote(day(i)).topic).not.toBe(dailyQuote(day(i + 1)).topic);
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
