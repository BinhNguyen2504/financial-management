import { describe, expect, it } from "vitest";
import { applyAction, toView } from "../src/domain/expenses/engine";
import type { ExpenseAction } from "../src/domain/expenses/schema";
import { withFundingMarks } from "../src/features/expenses/funding-marks";

const clock = { today: "2026-12-22", now: "2026-12-22T03:00:00.000Z" };
const month = "2026-12";
const jar = (n: number) => `10000000-0000-4000-8000-00000000000${n}`;

function stored() {
  const create = (n: number, amount: string): ExpenseAction => ({
    type: "createJar",
    id: jar(n),
    kind: "monthly",
    start: "2026-11",
    opening: "0",
    description: "",
    group: "",
    method: "Tiền mặt",
    name: `Hũ ${n}`,
    amount,
  });
  const actions: ExpenseAction[] = [
    { type: "initialize", start: "2026-11" },
    {
      type: "upsertLabel",
      id: "20000000-0000-4000-8000-000000000001",
      kind: "method",
      name: "Tiền mặt",
    },
    create(1, "3000000"),
    create(2, "1000000"),
  ];
  const book = actions.reduce<ReturnType<typeof applyAction> | null>(
    (current, action) => applyAction(current, action, clock),
    null,
  );
  return { ...toView(book, clock), dataGeneration: 4 };
}
const rowOf = (view: ReturnType<typeof stored>, n: number) =>
  view.rows.find((r) => r.jarId === jar(n) && r.month === month)!;

describe("funding marks shown before the server answers", () => {
  it("shows exactly what the server will compute for the same command", () => {
    const view = stored();
    const mark = { jarId: jar(1), month, funded: true };
    const server = toView(
      applyAction(view.book, { type: "setJarFunded", ...mark }, clock),
      clock,
    );
    const shown = withFundingMarks(view, [mark]);
    expect(shown.rows).toEqual(server.rows);
    expect(shown.book!.inputs).toEqual(server.book!.inputs);
    expect(rowOf(shown, 1)).toMatchObject({ funded: true, funding: "3000000" });
    expect(rowOf(shown, 2)).toMatchObject({ funded: false, funding: "0" });
  });
  it("keeps the stored version and history, so no command can claim an unsaved version", () => {
    const view = stored();
    const before = structuredClone(view);
    const shown = withFundingMarks(view, [
      { jarId: jar(1), month, funded: true },
      { jarId: jar(2), month, funded: true },
    ]);
    expect(shown.book!.version).toBe(view.book!.version);
    expect(shown.book!.audit).toEqual(view.book!.audit);
    expect(shown.dataGeneration).toBe(4);
    expect(view).toEqual(before);
  });
  it("returns the stored view without marks and skips a mark the engine rejects", () => {
    const view = stored();
    expect(withFundingMarks(view, [])).toBe(view);
    const shown = withFundingMarks(view, [
      { jarId: jar(9), month, funded: true },
      { jarId: jar(2), month, funded: true },
    ]);
    expect(rowOf(shown, 1).funded).toBe(false);
    expect(rowOf(shown, 2).funded).toBe(true);
  });
});
