import { test, expect, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import postgres from "postgres";
import {
  buildReviewData,
  buildReviewSQL,
} from "../../scripts/lib/review-data.mjs";
import {
  addSavingsReviewData,
  buildSavingsReviewSQL,
} from "../../scripts/lib/savings-review-data.mjs";
import {
  addInvestmentReviewData,
  buildInvestmentCloudReviewSQL,
} from "../../scripts/lib/investment-cloud-review.mjs";
import { enterTestLoginCode } from "./helpers/test-email-login";

/** Visible button labels that break onto a second line, or an icon pushed
 * above its label in a row button. The bottom bar stacks icon over label on
 * purpose and is skipped; so does the amount under "Bỏ tiền vào" beside a jar,
 * as long as neither the words nor the amount break. */
function wrappedButtons(page: Page) {
  return page.evaluate(() => {
    const found: string[] = [];
    const root =
      document.querySelector<HTMLElement>("dialog[open]") ?? document.body;
    for (const el of root.querySelectorAll<HTMLElement>(
      'button, a.expense-primary, a.expense-secondary, [role="tab"]',
    )) {
      if (el.closest(".bottom-nav, .expense-jar-open")) continue;
      const box = el.getBoundingClientRect();
      if (!box.width || !box.height) continue;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent?.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const tops = [...range.getClientRects()]
          .filter((r) => r.width > 1)
          .map((r) => r.top)
          .sort((a, b) => a - b);
        const breaks = tops.filter((top, i) => i > 0 && top - tops[i - 1] > 4);
        const allowed = el.matches(".expense-jar-card > .expense-fund-button")
          ? 1
          : 0;
        if (breaks.length > allowed)
          found.push(el.innerText.replace(/\s+/g, " ").trim());
      }
      const icon = [...el.querySelectorAll(":scope > svg")].find(
        (svg) => svg.getBoundingClientRect().width > 0,
      );
      const label = [...el.childNodes].find(
        (n) => n.nodeType === 3 && n.textContent?.trim(),
      );
      if (icon && label && getComputedStyle(el).flexDirection === "row") {
        const range = document.createRange();
        range.selectNodeContents(label);
        const rect = range.getClientRects()[0];
        if (rect && rect.top > icon.getBoundingClientRect().bottom - 2)
          found.push(`${el.innerText.trim()} (icon above label)`);
      }
    }
    return [...new Set(found)];
  });
}

test("phone buttons keep their labels on one line at 390 and 360px", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "Phone widths only.");
  await page.goto("/login?next=/overview");
  await page
    .getByLabel("Email", { exact: true })
    .fill(`${randomUUID()}@example.test`);
  await page
    .getByRole("button", { name: "Gửi mã đăng nhập", exact: true })
    .click();
  let ownerId = "";
  await page.route("**/auth/v1/verify", async (route) => {
    const response = await route.fetch();
    ownerId = (await response.json()).user.id;
    await route.fulfill({ response });
  });
  await enterTestLoginCode(page);
  // Not a pattern: "/login?next=/overview" would match its end.
  await expect(page).toHaveURL((url) => url.pathname === "/overview");
  const admin = postgres(process.env.TEST_DATABASE_ADMIN_URL!, { max: 1 });
  try {
    const sample = addInvestmentReviewData(
      addSavingsReviewData(buildReviewData({ ownerId })),
    );
    await admin.unsafe(buildReviewSQL(sample).seed);
    await admin.unsafe(buildSavingsReviewSQL(sample).seed);
    await admin.unsafe(buildInvestmentCloudReviewSQL(sample).seed);
  } finally {
    await admin.end();
  }

  const failures: string[] = [];
  for (const width of [390, 360]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of [
      "/overview",
      "/budgets",
      "/income",
      "/savings",
      "/investments",
      "/funds",
      "/goals",
      "/reports",
      "/settings",
    ]) {
      await page.goto(path);
      await expect(page.locator("main h1").first()).toBeVisible();
      await page.waitForLoadState("networkidle");
      for (const label of await wrappedButtons(page))
        failures.push(`${width}px ${path}: ${label}`);
    }
    // Dialog footers: the overview layout dialog has four actions.
    await page.goto("/overview");
    await page
      .getByRole("button", { name: "Tùy chỉnh Tổng quan", exact: true })
      .click();
    await expect(page.locator("dialog[open]")).toBeVisible();
    for (const label of await wrappedButtons(page))
      failures.push(`${width}px overview layout dialog: ${label}`);
    await page.keyboard.press("Escape");
  }
  expect(failures).toEqual([]);
});
