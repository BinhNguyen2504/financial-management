import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { openReviewAccount } from "./helpers/review-account";
import { showAllJars } from "./helpers/jar-list";

const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const pages = [
  "/overview",
  "/income",
  "/budgets",
  "/budgets#list",
  "/savings",
  "/investments",
  "/funds",
  "/goals",
  "/reports",
  "/settings",
];

test("with a full account, buttons keep apart and nothing is cut off or pushes the page sideways", async ({
  page,
}, info) => {
  test.setTimeout(180_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openReviewAccount(page);
  const widths = info.project.name === "mobile" ? [390, 360] : [1440];
  for (const width of widths) {
    await page.setViewportSize({ width, height: width > 700 ? 1000 : 700 });
    for (const path of pages) {
      const [url, list] = path.split("#");
      await page.goto(url!);
      await expect(page.locator("main h1").first()).toBeVisible();
      await page.waitForLoadState("networkidle");
      if (url === "/budgets") {
        // The page reopens on the tab used last.
        await page
          .getByRole("group", { name: "Nội dung chi tiêu" })
          .getByRole("button", {
            name: list ? "Khoản chi" : "Theo tháng",
          })
          .click();
        if (!list) await showAllJars(page);
      }
      const found = await page.evaluate(() => {
        const visible = (e: Element) =>
          e.checkVisibility() && !e.closest(".sr-only");
        const name = (e: Element) =>
          `${e.getAttribute("aria-label") ?? e.textContent?.trim()}`.slice(
            0,
            40,
          );
        const buttons = [
          ...document.querySelectorAll<HTMLElement>("main :is(button, a)"),
        ].filter(
          (e) => visible(e) && getComputedStyle(e).borderTopWidth !== "0px",
        );
        // Joined groups (tabs, segments) share a border on purpose.
        const close = buttons.flatMap((e) => {
          const next = e.nextElementSibling;
          if (!next || !buttons.includes(next as HTMLElement)) return [];
          const a = e.getBoundingClientRect(),
            b = next.getBoundingClientRect();
          const gap =
            Math.abs(a.top - b.top) < 4 ? b.left - a.right : b.top - a.bottom;
          return gap < 6 ? [`${gap}px: ${name(e)} / ${name(next)}`] : [];
        });
        // Money that does not fit its box is the costliest thing to cut off.
        const cut = [
          ...document.querySelectorAll<HTMLElement>(
            "main :is(button, h1, h2, h3, dt, dd, .metric p)",
          ),
        ]
          .filter(visible)
          .filter(
            (e) =>
              e.scrollWidth > e.clientWidth + 1 &&
              getComputedStyle(e).display !== "inline" &&
              getComputedStyle(e).overflowX !== "visible",
          )
          .map(name);
        return {
          close,
          cut,
          sideways: Math.max(
            0,
            document.documentElement.scrollWidth - innerWidth,
          ),
        };
      });
      expect
        .soft(found, `${path} ${width}`)
        .toEqual({ close: [], cut: [], sideways: 0 });
    }
  }
});

test("the main number of a page stays readable in every theme, light and dark", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await openReviewAccount(page);
  for (const path of ["/overview", "/budgets"]) {
    await page.goto(path);
    await expect(page.locator(".jar-vessel:visible").first()).toBeVisible();
    await page.evaluate(axe);
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      for (const theme of ["forest", "water", "gold", "fire", "earth"]) {
        const found = await page.evaluate(async (value) => {
          document.documentElement.setAttribute("data-visual-theme", value);
          const { violations } = await (
            window as unknown as {
              axe: {
                run(
                  root: string,
                  options: object,
                ): Promise<{ violations: { nodes: { html: string }[] }[] }>;
              };
            }
          ).axe.run("main", { runOnly: ["color-contrast"] });
          return violations.flatMap((v) =>
            v.nodes.map((n) => n.html.slice(0, 140)),
          );
        }, theme);
        expect.soft(found, `${path} ${scheme} ${theme}`).toEqual([]);
      }
    }
  }
});

test("a jar empties as its money is spent, and shows no level while amounts are hidden", async ({
  page,
}) => {
  await openReviewAccount(page);
  await page.goto("/budgets?add=spend");
  const dialog = page.locator("dialog[open]");
  const level = async () =>
    Number(await dialog.locator(".jar-vessel").getAttribute("data-level"));
  // Several sample jars were last used on the same day, so the one chosen for
  // you varies between runs. In the largest, this purchase is under 1%.
  await dialog
    .locator(".quick-jar-choices label")
    .filter({ hasText: "Du lịch" })
    .click();
  await dialog.getByLabel("Bạn vừa chi bao nhiêu?").fill("0");
  const before = await level();
  await dialog.getByLabel("Bạn vừa chi bao nhiêu?").fill("300000");
  await expect.poll(level).toBeLessThan(before);
  await dialog.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await showAllJars(page);
  const jars = page.locator(".jar-vessel:visible");
  expect(await jars.locator(".jar-vessel-fill").count()).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Ẩn số tiền", exact: true }).click();
  await expect(jars.locator(".jar-vessel-fill")).toHaveCount(0);
  expect(await jars.first().getAttribute("data-level")).toBeNull();
  await page.goto("/overview");
  await expect(page.locator(".overview-hero .jar-vessel")).toBeAttached();
  await expect(page.locator(".jar-vessel-fill")).toHaveCount(0);
  await expect(page.locator(".overview-hero[data-long]")).toHaveCount(0);
});
