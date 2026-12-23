import { expect, test, type Page } from "@playwright/test";
import { openReviewAccount } from "./helpers/review-account";
import { showAllJars } from "./helpers/jar-list";

// Compares every page with pictures taken from an earlier commit on the same
// machine and day: `npm run test:visual -- --update-snapshots` before a change,
// `npm run test:visual` after it. Pictures stay in artifacts/visual, never in
// git, because fonts and "today" differ between machines and days.
test.describe.configure({ mode: "serial" });

const pages = [
  "overview",
  "income",
  "budgets",
  "savings",
  "investments",
  "funds",
  "goals",
  "reports",
  "settings",
];
const themes = ["water", "gold", "fire", "earth"];

async function open(page: Page, path: string) {
  await page.goto(`/${path}`);
  await expect(page.locator("main h1").first()).toBeVisible();
  await page.waitForLoadState("networkidle");
  if (path === "budgets") await showAllJars(page);
}
const shoot = (page: Page, name: string, fullPage = true) =>
  expect.soft(page).toHaveScreenshot(`${name}.png`, {
    fullPage,
    maxDiffPixels: 60,
    timeout: 15_000,
  });

test("pages look as they did", async ({ page }, info) => {
  test.setTimeout(300_000);
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  // The friendly note is drawn at random on every page view.
  await page.addInitScript(() => {
    Math.random = () => 0.5;
  });
  await openReviewAccount(page, `visual-${info.project.name}`);
  for (const path of pages) {
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ reducedMotion: "reduce", colorScheme: scheme });
      if (scheme === "light") await open(page, path);
      await shoot(page, `${path}-${scheme}`);
    }
  }
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await open(page, "budgets");
  await page.getByRole("button", { name: "Du lịch", exact: true }).click();
  await shoot(page, "jar-details", false);
  await page.goto("/budgets?add=spend");
  await expect(page.locator("dialog[open]")).toBeVisible();
  await shoot(page, "quick-spend", false);
  for (const theme of themes)
    for (const path of ["overview", "budgets"]) {
      await open(page, path);
      await page.evaluate(
        (value) =>
          document.documentElement.setAttribute("data-visual-theme", value),
        theme,
      );
      await shoot(page, `${path}-${theme}`);
    }
});
