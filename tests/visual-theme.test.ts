import { readFileSync } from "node:fs";
import vm from "node:vm";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EarthScene } from "../src/components/earth-scene";
import { GoalPicture } from "../src/components/pictures";
import { preferenceScript } from "../src/components/ui-preferences";
import {
  displayMode,
  visualTheme,
  visualThemeKeys,
  visualThemes,
} from "../src/components/visual-theme";
import type { FundId } from "../src/domain/funds/schema";
import { ProgressScene } from "../src/features/funds/progress-scene";

describe("visual theme compatibility and bootstrap", () => {
  it("keeps existing display preferences and defaults unknown values safely", () => {
    for (const value of [null, "red", "", "WATER"])
      expect(visualTheme(value)).toBe("forest");
    for (const key of visualThemeKeys) expect(visualTheme(key)).toBe(key);
    expect(displayMode("dark")).toBe("dark");
    expect(displayMode("light")).toBe("light");
    expect(displayMode("invalid")).toBe("system");
    expect(Object.keys(visualThemes)).toEqual(visualThemeKeys);
  });
  it("applies independent preferences before hydration and tolerates blocked storage", () => {
    for (const visual of [...visualThemeKeys, "invalid"])
      for (const mode of ["light", "dark", "system", "invalid"]) {
        const dataset: Record<string, string> = {};
        const values: Record<string, string> = {
          "fm-visual-theme": visual,
          "fm-theme": mode,
          "fm-sidebar": "collapsed",
        };
        vm.runInNewContext(preferenceScript, {
          document: { documentElement: { dataset } },
          localStorage: { getItem: (key: string) => values[key] },
        });
        expect(dataset.visualTheme).toBe(visualTheme(visual));
        expect(dataset.theme).toBe(
          mode === "dark" || mode === "light" ? mode : undefined,
        );
        expect(dataset.sidebar).toBe("collapsed");
      }
    expect(() =>
      vm.runInNewContext(preferenceScript, {
        document: { documentElement: { dataset: {} } },
        localStorage: {
          getItem: () => {
            throw new Error("blocked");
          },
        },
      }),
    ).not.toThrow();
  });
  it("keeps offline identity copy aligned with the application", () => {
    const offline = readFileSync("public/offline.html", "utf8").replace(
      /\s+/g,
      " ",
    );
    for (const theme of Object.values(visualThemes)) {
      expect(offline).toContain(theme.copy.offline);
      expect(offline).toContain(theme.browserColors.light);
      expect(offline).toContain(theme.browserColors.dark);
    }
  });
});

/** One theme's part of a fund's drawing. */
const fundDrawing = (theme: string, fund: FundId, percent: string) => {
  const markup = renderToStaticMarkup(
    createElement(ProgressScene, { fund, percent }),
  );
  return markup
    .split(`<g data-visual-only="${theme}">`)[1]
    .split("<g data-visual-only=")[0];
};
const numbers = (
  theme: string,
  fund: FundId,
  attribute: string,
  percents = ["1", "24.99", "25", "50", "75", "99"],
) =>
  percents.map((percent) =>
    Number(
      fundDrawing(theme, fund, percent).match(
        new RegExp(`data-${attribute}="([^"]+)"`),
      )?.[1],
    ),
  );
const count = (theme: string, fund: FundId, attribute: string, p: string) =>
  fundDrawing(theme, fund, p).split(`data-${attribute}=`).length - 1;

describe("fund progress in every theme", () => {
  const funds = ["emergency", "rainy_day", "sinking"] as const;
  it("shows the first money, changes at each step and marks only 100%", () => {
    for (const theme of visualThemeKeys)
      for (const fund of funds) {
        const steps = ["0", "1", "15", "25", "50", "75", "100"].map((p) =>
          fundDrawing(theme, fund, p),
        );
        for (let i = 1; i < steps.length; i++)
          expect(steps[i], `${theme} ${fund} ${i}`).not.toBe(steps[i - 1]);
        for (const step of steps) expect(step).not.toMatch(/NaN|Infinity/);
        expect(steps[0]).toContain("drawing-ghost");
        expect(steps.map((step) => step.includes("data-done"))).toEqual([
          ...Array(6).fill(false),
          true,
        ]);
        expect(fundDrawing(theme, fund, "99.99")).not.toContain("data-done");
        for (const percent of ["125", "999999999999999999999999999999"])
          expect(fundDrawing(theme, fund, percent)).toBe(steps[6]);
      }
  });
  it("only ever moves toward the finished picture", () => {
    for (const [theme, fund, attribute, direction] of [
      ["forest", "rainy_day", "umbrella", 1],
      ["forest", "sinking", "traveler", 1],
      ["water", "emergency", "level", -1],
      ["water", "rainy_day", "level", -1],
      ["water", "sinking", "boat", 1],
      ["gold", "sinking", "level", -1],
      ["fire", "emergency", "flame", 1],
      ["fire", "rainy_day", "flame", 1],
      ["earth", "rainy_day", "level", -1],
      ["earth", "sinking", "built", 1],
    ] as const) {
      const values = numbers(
        theme,
        fund,
        attribute,
        // The traveler waits beside the flag instead of standing on it.
        attribute === "traveler" ? ["1", "25", "50", "75", "89"] : undefined,
      );
      expect(values.every(Number.isFinite), `${theme} ${fund}`).toBe(true);
      for (let i = 1; i < values.length; i++)
        expect(values[i] * direction).toBeGreaterThan(
          values[i - 1] * direction,
        );
    }
    for (const [theme, fund, attribute, whole] of [
      ["gold", "emergency", "coin", 18],
      ["gold", "rainy_day", "coin", 16],
      ["fire", "sinking", "flame", 5],
      ["earth", "emergency", "brick", 18],
    ] as const) {
      const values = ["0", "1", "25", "50", "75", "100"].map((p) =>
        count(theme, fund, attribute, p),
      );
      expect(values.slice(0, 2)).toEqual([0, 1]);
      expect(values.at(-1)).toBe(whole);
      expect(values).toEqual([...values].sort((a, b) => a - b));
    }
  });
});

describe("goal drawing", () => {
  const draw = (percent: number | null) =>
    renderToStaticMarkup(createElement(GoalPicture, { percent }));
  it("climbs with the share saved and marks only a goal reached", () => {
    const heights = [0, 10, 40, 60, 90].map((percent) =>
      Number(
        draw(percent).match(/data-climber="" cx="[^"]+" cy="([^"]+)"/)?.[1],
      ),
    );
    expect(heights.every(Number.isFinite)).toBe(true);
    for (let i = 1; i < heights.length; i++)
      expect(heights[i]).toBeLessThan(heights[i - 1]);
    expect(draw(99)).not.toContain("data-done");
    expect(draw(100)).toContain("data-done");
    expect(draw(250)).toBe(draw(100));
  });
  it("claims no progress when there is none to show", () => {
    expect(draw(null)).not.toMatch(/data-climber|data-done|NaN/);
  });
});

describe("earth illustrations", () => {
  it("provides a distinct landscape for every existing illustration context", () => {
    const scenes = [
      "garden",
      "jar",
      "sprout",
      "harvest",
      "grove",
      "path",
      "shelter",
      "balance",
    ] as const;
    const drawings = scenes.map((variant) =>
      renderToStaticMarkup(createElement(EarthScene, { variant })),
    );
    expect(new Set(drawings).size).toBe(scenes.length);
    for (const drawing of drawings) expect(drawing).toContain("<path");
  });
});
