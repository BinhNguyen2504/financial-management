import { expect, test } from "@playwright/test";
import { openReviewAccount } from "./helpers/review-account";
import { showAllJars } from "./helpers/jar-list";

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
