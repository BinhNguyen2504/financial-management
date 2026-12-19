import { describe, expect, it } from "vitest";
import { articles } from "@/features/help/content";
import { articles as englishArticles } from "@/features/help/content-en";
import { helpPages } from "@/features/help/registry";
import {
  buildHelpIndex,
  foldForSearch,
  searchHelp,
} from "@/features/help/search";

const index = buildHelpIndex(articles, helpPages);

describe("help search", () => {
  it("folds Vietnamese accents one character for one", () => {
    expect(foldForSearch("Quỹ khẩn cấp Đồng")).toBe("quy khan cap dong");
    const text = "Giá vàng 🪙 hôm nay";
    expect(foldForSearch(text)).toHaveLength(text.length);
  });

  it("indexes every guide page with stable anchors", () => {
    const pages = new Set(index.map((entry) => entry.pageId));
    expect(pages.size).toBe(helpPages.length);
    for (const entry of index) {
      expect(entry.anchor).toMatch(/\S/);
      expect(entry.title.includes("**")).toBe(false);
    }
  });

  it("finds the same results with or without accents", () => {
    const accented = searchHelp(index, "giá vàng");
    const plain = searchHelp(index, "gia vang");
    expect(accented.length).toBeGreaterThan(0);
    expect(plain.map((r) => r.anchor)).toEqual(accented.map((r) => r.anchor));
    expect(accented.some((r) => r.pageId === "savings")).toBe(true);
  });

  it("accepts decomposed accents typed by some Vietnamese keyboards", () => {
    const composed = searchHelp(index, "tiết kiệm");
    const decomposed = searchHelp(index, "tiết kiệm".normalize("NFD"));
    expect(composed.length).toBeGreaterThan(0);
    expect(decomposed.map((r) => r.anchor)).toEqual(
      composed.map((r) => r.anchor),
    );
  });

  it("requires every word and ranks title matches first", () => {
    const results = searchHelp(index, "quỹ khẩn cấp");
    expect(results.length).toBeGreaterThan(0);
    const top = results[0];
    expect(foldForSearch(`${top.title} ${top.text}`)).toContain("quy");
    expect(foldForSearch(`${top.title} ${top.text}`)).toContain("khan cap");
    expect(searchHelp(index, "quỹ zzzqqq")).toEqual([]);
    for (let i = 1; i < results.length; i++)
      expect(results[i - 1].score).toBeGreaterThanOrEqual(results[i].score);
  });

  it("highlights the matched words inside a short excerpt", () => {
    const [first] = searchHelp(index, "hu chi");
    expect(first).toBeDefined();
    const hits = first.snippet
      .filter((part) => part.hit)
      .map((p) => foldForSearch(p.text));
    expect(hits.length).toBeGreaterThan(0);
    expect(
      hits.every(
        (hit) =>
          hit === "hu" ||
          hit === "chi" ||
          hit.includes("hu") ||
          hit.includes("chi"),
      ),
    ).toBe(true);
    const length = first.snippet.map((part) => part.text).join("").length;
    expect(length).toBeLessThanOrEqual(184);
  });

  it("matches the start of words only, never the middle", () => {
    for (const result of searchHelp(index, "gia vang"))
      for (const part of result.snippet.filter((p) => p.hit))
        expect(["gia", "vang"]).toContain(foldForSearch(part.text));
    expect(searchHelp(index, "tiet kiem").length).toBeGreaterThan(0);
  });

  it("ignores empty or one-letter queries and limits results", () => {
    expect(searchHelp(index, "")).toEqual([]);
    expect(searchHelp(index, "a")).toEqual([]);
    expect(searchHelp(index, "tiền", 5)).toHaveLength(5);
  });

  it("searches the English guide in English", () => {
    const english = buildHelpIndex(
      englishArticles,
      helpPages.map((page) => ({ ...page, title: page.id })),
    );
    expect(searchHelp(english, "gold price").length).toBeGreaterThan(0);
    expect(searchHelp(english, "emergency fund").length).toBeGreaterThan(0);
  });
});
