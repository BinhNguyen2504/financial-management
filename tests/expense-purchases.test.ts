import { describe, expect, it } from "vitest";
import { applyAction, toView } from "@/domain/expenses/engine";
import {
  likelyJars,
  listPurchases,
  type Purchase,
} from "@/domain/expenses/purchases";
import {
  dailyShare,
  daysLeft,
  fixedJarsChosen,
  isFixedJar,
} from "@/domain/expenses/daily";
import type { ExpenseAction } from "@/domain/expenses/schema";
import type { Clock, ExpenseBook } from "@/domain/expenses/types";
import { expenseSummary } from "@/domain/overview/summary";

const food = "10000000-0000-4000-8000-000000000001";
const rent = "10000000-0000-4000-8000-000000000002";
const trip = "10000000-0000-4000-8000-000000000003";
const use = "20000000-0000-4000-8000-000000000001";
const at = (day: string, time = "03:00:00"): Clock => ({
  today: day,
  now: `${day}T${time}.000Z`,
});
const clock = at("2026-12-10");
const month = "2026-12";
const listed = (book: ExpenseBook, today: string) =>
  listPurchases(book, today, toView(book, at(today)).rows);
const run = (book: ExpenseBook | null, action: ExpenseAction, time = clock) =>
  applyAction(book, action, time);
const jar = (
  book: ExpenseBook,
  id: string,
  name: string,
  kind: "monthly" | "accumulation" = "monthly",
) =>
  run(book, {
    type: "createJar",
    id,
    kind,
    start: month,
    opening: "0",
    name,
    description: "",
    method: "Tiền mặt",
    group: "",
    amount: "1000000",
  });
function start() {
  let book = run(null, { type: "initialize", start: month });
  book = jar(book, food, "Ăn uống");
  book = jar(book, rent, "Tiền nhà");
  book = jar(book, trip, "Du lịch", "accumulation");
  for (const id of [food, rent, trip])
    book = run(book, { type: "setJarFunded", jarId: id, month, funded: true });
  return book;
}
const spend = (
  book: ExpenseBook,
  amount: string,
  note?: string,
  time = clock,
  jarId = food,
) => run(book, { type: "quickSpend", jarId, month, amount, note }, time);
const undo = (book: ExpenseBook, entry: number, time = clock) =>
  run(book, { type: "undoQuickSpend", entry }, time);
const input = (book: ExpenseBook, id = food) =>
  book.inputs.find((i) => i.jarId === id && i.month === month)!;
const amounts = (book: ExpenseBook) =>
  listed(book, clock.today).map((p) => p.amount);

describe("purchases read from the history", () => {
  it("lists every jar's purchases by day, newest first, with their notes", () => {
    let book = spend(start(), "45000", "Bún chả", at("2026-12-08"));
    book = run(
      book,
      {
        type: "upsertSpend",
        id: use,
        jarId: trip,
        date: "2026-12-09",
        amount: "200000",
        note: "Vé xe",
      },
      clock,
    );
    book = spend(book, "30000");
    expect(listed(book, clock.today)).toMatchObject([
      { amount: "30000", date: "2026-12-10", note: "", removable: true },
      { amount: "200000", date: "2026-12-09", note: "Vé xe", spendId: use },
      { amount: "45000", date: "2026-12-08", note: "Bún chả" },
    ]);
  });
  it("dates an entry by the Vietnamese day it was made", () => {
    const book = spend(start(), "45000", "", at("2026-12-10", "17:30:00"));
    expect(listed(book, "2026-12-11")[0].date).toBe("2026-12-11");
  });
  it("leaves out deleted jars and deleted uses", () => {
    let book = spend(start(), "45000");
    book = run(book, { type: "deleteJar", jarId: food });
    expect(amounts(book)).toEqual([]);
  });
});

describe("taking back a purchase", () => {
  it("returns the jar to never typed when it was the only one", () => {
    const before = start();
    const book = undo(spend(before, "45000"), before.version + 1);
    expect(input(book)).toEqual(input(before));
    expect(amounts(book)).toEqual([]);
  });
  it("removes one from the middle and keeps the others exact", () => {
    let book = spend(start(), "100000");
    const wrong = book.version + 1;
    book = spend(book, "200000");
    book = spend(book, "50000");
    book = undo(book, wrong);
    expect(input(book)).toMatchObject({ closing: "850000", extra: "0" });
    expect(amounts(book)).toEqual(["50000", "100000"]);
  });
  it("takes the money added for an overspend out again", () => {
    // 1.000.000 in the jar, one zero too many, then a real purchase.
    let book = start();
    const wrong = book.version + 1;
    book = spend(book, "10000000");
    book = spend(book, "50000");
    expect(input(book)).toMatchObject({ closing: "0", extra: "9050000" });
    book = undo(book, wrong);
    expect(input(book)).toMatchObject({ closing: "950000", extra: "0" });
  });
  it("takes back the funding mark only with the purchase that set it", () => {
    let book = run(null, { type: "initialize", start: month });
    book = jar(book, food, "Ăn uống");
    const first = book.version + 1;
    book = spend(book, "45000");
    const second = book.version + 1;
    book = spend(book, "5000");
    expect(input(undo(book, first)).funded).toBe(true);
    expect(input(undo(undo(book, first), second))).toMatchObject({
      funded: false,
      closing: null,
    });
    const kept = run(book, {
      type: "setJarFunded",
      jarId: food,
      month,
      funded: true,
    });
    expect(input(undo(undo(kept, first), second)).funded).toBe(true);
  });
  it("refuses purchases already inside a balance the user typed", () => {
    let book = spend(start(), "100000");
    const old = book.version;
    book = run(
      book,
      {
        type: "editMonth",
        jarId: food,
        month,
        target: null,
        funding: null,
        extra: "0",
        closing: "700000",
      },
      at("2026-12-10", "05:00:00"),
    );
    expect(() => undo(book, old)).toThrow(/không xóa được/);
    expect(listed(book, clock.today)[0].removable).toBe(false);
    const after = book.version + 1;
    book = undo(spend(book, "50000"), after);
    expect(input(book).closing).toBe("700000");
  });
  it("returns to the funding mark the user chose last", () => {
    let book = run(null, { type: "initialize", start: month });
    book = jar(book, food, "Ăn uống");
    const first = book.version + 1;
    book = spend(book, "10000");
    book = run(book, {
      type: "setJarFunded",
      jarId: food,
      month,
      funded: false,
    });
    const second = book.version + 1;
    book = spend(book, "20000");
    expect(input(undo(undo(book, first), second)).funded).toBe(false);
  });
  it("offers no delete when the plan shrank below what would come back", () => {
    let book = start();
    book = spend(book, "10000", "Nhỏ");
    const large = book.version + 1;
    book = spend(book, "900000", "Lớn");
    const { rules, ...rest } = book.jars.find((j) => j.id === food)!;
    expect(rest.id).toBe(food);
    book = run(book, {
      type: "configureJar",
      jarId: food,
      month,
      name: rules[0].name,
      description: "",
      method: rules[0].method,
      group: "",
      amount: "300000",
    });
    expect(listed(book, clock.today)).toMatchObject([
      { note: "Lớn", removable: false },
      { note: "Nhỏ", removable: true },
    ]);
    expect(() => undo(book, large)).toThrow("không xóa được nữa");
  });
  it("recognises an undo sent by a page left open since the earlier version", () => {
    let book = start();
    book = spend(book, "45000");
    book = run(book, {
      type: "editMonth",
      jarId: food,
      month,
      target: null,
      funding: null,
      extra: "0",
      closing: null,
    });
    expect(listed(book, clock.today)).toEqual([]);
  });
  it("refuses twice, unknown entries and earlier months", () => {
    const book = spend(start(), "45000");
    const entry = book.version;
    expect(() => undo(undo(book, entry), entry)).toThrow(/không xóa được/);
    expect(() => undo(book, 1)).toThrow(/không xóa được/);
    expect(() => undo(book, entry, at("2027-01-02"))).toThrow(/không xóa được/);
  });
  it("does not guess when the stored month differs from the history", () => {
    const book = spend(start(), "45000");
    input(book).closing = "1";
    expect(() => undo(book, book.version)).toThrow(/không xóa được/);
  });
  it("starts over after everything was taken back and the plan changed", () => {
    let book = spend(start(), "45000");
    book = undo(book, book.version);
    book = run(book, {
      type: "configureJar",
      jarId: food,
      month,
      name: "Ăn uống",
      description: "",
      method: "Tiền mặt",
      group: "",
      amount: "2000000",
    });
    book = spend(book, "10000");
    expect(input(book).closing).toBe("1990000");
    expect(input(undo(book, book.version)).closing).toBeNull();
  });
  it("recognises an undo recorded by an earlier version", () => {
    let book = spend(start(), "45000");
    delete (book.audit.at(-1)!.detail as { before?: unknown }).before;
    expect(listed(book, clock.today)).toMatchObject([
      { amount: "45000", removable: false },
    ]);
    const restore: ExpenseAction = {
      type: "editMonth",
      jarId: food,
      month,
      target: null,
      funding: null,
      extra: "0",
      closing: null,
    };
    expect(amounts(run(book, restore, at("2026-12-10", "03:00:08")))).toEqual(
      [],
    );
    book = run(book, restore, at("2026-12-10", "04:00:00"));
    expect(amounts(book)).toEqual(["45000"]);
  });
});

describe("one-tap jars", () => {
  const purchase = (jarId: string, date: string) =>
    ({ jarId, date }) as Purchase;
  it("puts the most used first and always shows the latest", () => {
    const recent = [
      purchase("d", "2026-12-10"),
      purchase("c", "2026-12-09"),
      purchase("c", "2026-12-08"),
      purchase("b", "2026-12-07"),
      purchase("b", "2026-12-06"),
      purchase("a", "2026-08-01"),
    ];
    expect(likelyJars(["a", "b", "c", "d"], recent, "2026-12-10", 2)).toEqual({
      choices: ["b", "d"],
      latest: "d",
    });
  });
  it("falls back to the given order without inventing a latest jar", () => {
    expect(likelyJars(["a", "b", "c"], [], "2026-12-10", 2)).toEqual({
      choices: ["a", "b"],
      latest: null,
    });
  });
});

describe("what each day can take", () => {
  it("counts today and rounds down to thousands", () => {
    expect(daysLeft("2026-12-10")).toBe(22);
    expect(daysLeft("2028-02-29")).toBe(1);
    expect(dailyShare("5064500", 9)).toBe("562000");
    expect(dailyShare("5000", 9)).toBe("555");
  });
  it("leaves fixed jars out and says whether any choice was made", () => {
    let book = start();
    const daily = () => expenseSummary(toView(book, clock)).daily;
    expect(daily()).toEqual({
      amount: "90000",
      days: 22,
      fixed: 0,
      chosen: false,
    });
    book = run(book, { type: "setFixedJars", jarIds: [rent] });
    expect(book.jars.map(isFixedJar)).toEqual([false, true, false]);
    expect(daily()).toEqual({
      amount: "45000",
      days: 22,
      fixed: 1,
      chosen: true,
    });
    // A later change of plan keeps the mark.
    book = run(book, {
      type: "configureJar",
      jarId: rent,
      month,
      name: "Tiền nhà",
      description: "",
      method: "Tiền mặt",
      group: "",
      amount: "3000000",
    });
    expect(isFixedJar(book.jars[1])).toBe(true);
    book = run(book, { type: "setFixedJars", jarIds: [] });
    expect(book.jars.map(isFixedJar)).toEqual([false, false, false]);
    expect(fixedJarsChosen(book.jars)).toBe(true);
    expect(() => run(book, { type: "setFixedJars", jarIds: [trip] })).toThrow(
      /chi trong tháng/,
    );
  });
  it("forgets a fixed jar once it is deleted", () => {
    let book = run(start(), { type: "setFixedJars", jarIds: [rent] });
    book = run(book, { type: "deleteJar", jarId: rent });
    expect(
      expenseSummary(toView(book, clock), undefined, book.inputs, book.jars)
        .daily,
    ).toMatchObject({ fixed: 0, chosen: true });
  });
  it("shows nothing when nothing is left to spend", () => {
    const book = run(null, { type: "initialize", start: month });
    expect(expenseSummary(toView(book, clock)).daily).toBeNull();
  });
});
