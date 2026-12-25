import { describe, expect, it } from "vitest";
import { percent, sample, sampleJars } from "@/features/landing/sample";

describe("landing sample figures", () => {
  it("agree with each other wherever they are shown", () => {
    expect(sample.put).toBe("12000000");
    expect(sample.left).toBe("4650000");
    expect(sample.spent).toBe("7350000");
    expect(sample.perDay).toBe("310000");
    expect(sample.spentPercent).toBe(61);
    expect(sampleJars.map((j) => 100 - percent(j.left, j.put))).toEqual([
      60, 70, 50, 47,
    ]);
    // The last month of the chart is the month in the preview.
    const [income, spent] = sample.flow.at(-1)!;
    expect(Math.round((spent / income) * 100)).toBe(
      percent(sample.spent, sample.income),
    );
  });
});
