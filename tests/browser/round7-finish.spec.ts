import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { vietnamClock } from "../../src/domain/shared/clock";
import {
  buildReviewData,
  buildReviewSQL,
} from "../../scripts/lib/review-data.mjs";
import { enterTestLoginCode } from "./helpers/test-email-login";

/** Signs in a fresh account and loads the 18-jar review dataset into it. */
async function reviewAccount(page: Page) {
  await page.goto("/login?next=/budgets");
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
  // The sign-in address also ends in the page it returns to.
  await expect(page).toHaveURL((url) => url.pathname === "/budgets");
  const admin = postgres(process.env.TEST_DATABASE_ADMIN_URL!, { max: 1 });
  try {
    await admin.unsafe(buildReviewSQL(buildReviewData({ ownerId })).seed);
  } finally {
    await admin.end();
  }
}

test("a long phone jar list puts jars that need attention first and can fold the rest", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "The card list is phone-only.");
  await reviewAccount(page);
  await page.goto("/budgets");
  const cards = page.locator(".expense-mobile-cards");
  await expect(cards.getByRole("heading", { name: "Cần để ý" })).toBeVisible();
  const rest = cards.locator(".expense-jar-rest");
  const hidden = await rest.locator(".expense-jar-card").count();
  expect(hidden).toBeGreaterThan(6);
  await expect(rest.locator("summary")).toHaveText(`Các hũ khác (${hidden})`);
  // Every jar is one tap away at first; the list still folds.
  await expect(rest.locator(".expense-jar-open").first()).toBeVisible();
  await rest.locator("summary").click();
  await expect(rest.locator(".expense-jar-open").first()).toBeHidden();
  await cards.screenshot({ path: info.outputPath("budgets-folded.png") });
  await rest.locator("summary").click();
  await expect(rest.locator(".expense-jar-open").first()).toBeVisible();
  await expect(page.locator(".expense-jar-card")).toHaveCount(18);
});

test("Income shows last month under the total", async ({ page }, info) => {
  const today = vietnamClock().today;
  test.skip(
    today.slice(5, 7) === "01",
    "January has no earlier month in the same year's book.",
  );
  await reviewAccount(page);
  await page.goto("/income");
  const line = page.locator(".income-month .page-hero-notes > p").last();
  await expect(line).toContainText(/^Cả tháng \d{1,2}\/\d{4}: /);
  await page.locator(".income-month").screenshot({
    path: info.outputPath("income-previous.png"),
  });
  await page.getByRole("button", { name: "Ẩn số tiền", exact: true }).click();
  await expect(line).not.toContainText(/\d{1,3}(\.\d{3})+ ₫/);
  await page.getByRole("button", { name: "Hiện số tiền", exact: true }).click();
});
