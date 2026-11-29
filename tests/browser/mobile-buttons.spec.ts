import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import postgres from "postgres";
import { completeTestEmailLogin } from "./helpers/test-email-login";
import { measureButtons, type LayoutIssue } from "./helpers/button-layout";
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
import {
  buildFundReviewData,
  buildFundReviewSQL,
} from "../../scripts/lib/fund-review-data";
import {
  applyGoalReviewData,
  buildGoalReviewData,
} from "../../scripts/lib/goal-review-data";
import { postgresGoalRepository } from "../../src/server/goal-repository";
import { readGoalView } from "../../src/application/goals";
import { vietnamClock } from "../../src/domain/shared/clock";

const widths = [320, 360, 390];
const routes = [
  "/overview",
  "/budgets",
  "/income",
  "/savings",
  "/investments",
  "/funds",
  "/goals",
  "/reports",
  "/settings",
  "/profile",
  "/transactions",
  "/accounts",
  "/",
];

type Found = LayoutIssue & { locale: string; state: string; width: number };

async function seed(ownerId: string) {
  // Both URLs belong to the isolated runner; never use .env.local/cloud in this test.
  const admin = postgres(process.env.TEST_DATABASE_ADMIN_URL!, { max: 1 }),
    runtime = postgres(process.env.TEST_DATABASE_URL!, {
      max: 1,
      prepare: false,
    });
  try {
    const base = addInvestmentReviewData(
      addSavingsReviewData(buildReviewData({ ownerId })),
    );
    await admin.unsafe(buildReviewSQL(base).seed);
    await admin.unsafe(buildSavingsReviewSQL(base).seed);
    await admin.unsafe(buildInvestmentCloudReviewSQL(base).seed);
    await admin.unsafe(buildFundReviewSQL(buildFundReviewData(base)).seed);
    const repo = postgresGoalRepository(runtime),
      clock = vietnamClock(),
      original = await readGoalView(repo, ownerId, clock);
    await applyGoalReviewData(
      repo,
      buildGoalReviewData({ ownerId, sources: original.sources, clock }),
      clock.today,
    );
  } finally {
    await admin.end();
    await runtime.end();
  }
}

async function open(page: Page, route: string) {
  await page.goto(route);
  await page.waitForLoadState("networkidle");
  await expect(page.locator("main [role=status] .loading-spinner")).toHaveCount(
    0,
  );
}

test("buttons keep deliberate lines on phone widths in both languages", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "Phone layout only");
  test.setTimeout(900_000);
  const found: Found[] = [];
  const seen = new Set<string>();
  await mkdir("artifacts/mobile-buttons", { recursive: true });

  async function check(locale: string, state: string) {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 844 });
      for (const issue of await measureButtons(page)) {
        const key = [
          locale,
          width,
          issue.kind,
          issue.where,
          issue.label,
        ].join();
        if (seen.has(key)) continue;
        seen.add(key);
        found.push({ ...issue, locale, state, width });
        await page.screenshot({
          path: `artifacts/mobile-buttons/${found.length}-${locale}-${width}-${issue.kind}.png`,
        });
      }
    }
    await page.setViewportSize({ width: 320, height: 844 });
  }

  await page.setViewportSize({ width: 320, height: 844 });
  const speak = (locale: string) =>
    page
      .context()
      .addCookies([
        { name: "fm-locale", value: locale, url: process.env.TEST_BASE_URL! },
      ]);
  // Vietnamese last: the cookie also drives the login helper's labels.
  for (const locale of ["en", "vi"]) {
    await speak(locale);
    for (const route of ["/", "/login"]) {
      await open(page, route);
      await check(locale, `guest ${route}`);
    }
  }

  let owner = "";
  await page.route("**/auth/v1/verify", async (route) => {
    const response = await route.fetch();
    owner = (await response.json()).user.id;
    await route.fulfill({ response });
  });
  await page.goto("/login?next=/overview");
  await completeTestEmailLogin(page, `${randomUUID()}@example.test`);
  await expect(page).toHaveURL(/\/overview$/);
  await page.waitForLoadState("networkidle");
  // Empty states have their own action rows.
  for (const route of routes) {
    await open(page, route);
    await check("vi", `empty ${route}`);
  }
  await seed(owner);

  for (const locale of ["vi", "en"]) {
    await speak(locale);
    for (const route of routes) {
      await open(page, route);
      await check(locale, route);
      const tabs = page.locator("main [role=tab]:visible");
      const tabCount = route === "/" ? 0 : await tabs.count();
      const visited = new Set<string>();
      for (let tab = -1; tab < tabCount; tab++) {
        const select = async () => {
          if (tab < 0) return;
          await tabs.nth(tab).click();
          await page.waitForLoadState("networkidle");
        };
        await open(page, route);
        await select();
        if (tab >= 0) await check(locale, `${route} tab ${tab}`);
        for (const selector of [
          ".action-options-trigger",
          ".filter-options-trigger",
        ]) {
          const trigger = page.locator(`main ${selector}:visible`).first();
          if (!(await trigger.count())) continue;
          await trigger.click();
          await check(locale, `${route} tab ${tab} ${selector}`);
          await trigger.click();
        }
        // Open one dialog for each distinct kind of button on this view.
        const openers = await page
          .locator("main button:visible:enabled:not([role=tab])")
          .evaluateAll((buttons) =>
            buttons.map((button, index) => ({
              index,
              kind: `${button.className} ${(button.textContent?.trim() || button.getAttribute("aria-label") || "").split(" ").slice(0, 3).join(" ")}`,
            })),
          );
        for (const { index, kind } of openers) {
          if (route === "/" || visited.has(kind)) continue;
          visited.add(kind);
          await open(page, route);
          await select();
          const button = page
            .locator("main button:visible:enabled:not([role=tab])")
            .nth(index);
          if (!(await button.count())) continue;
          await button.click({ timeout: 3000 }).catch(() => {});
          const dialog = page.locator("dialog[open]").last();
          if (
            !(await dialog
              .waitFor({ timeout: 700 })
              .then(() => true)
              .catch(() => false))
          )
            continue;
          await page.waitForLoadState("networkidle");
          await check(locale, `${route} dialog ${kind}`);
          const inner = dialog.locator("[role=tab]:visible");
          for (let i = 1; i < (await inner.count()); i++) {
            await inner.nth(i).click();
            await check(locale, `${route} dialog ${kind} tab ${i}`);
          }
        }
      }
    }
  }

  await writeFile(
    "artifacts/mobile-buttons/issues.json",
    JSON.stringify(found, null, 2) + "\n",
  );
  expect(
    found.map(
      (f) =>
        `${f.locale} ${f.width} ${f.state} ${f.kind} [${f.where}] ${f.label}`,
    ),
  ).toEqual([]);
});
