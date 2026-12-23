import { expect, type Page } from "@playwright/test";
import crypto, { randomUUID } from "node:crypto";
import { syncBuiltinESMExports } from "node:module";
import postgres from "postgres";
import {
  buildReviewData,
  buildReviewSQL,
} from "../../../scripts/lib/review-data.mjs";
import {
  addSavingsReviewData,
  buildSavingsReviewSQL,
} from "../../../scripts/lib/savings-review-data.mjs";
import {
  addInvestmentReviewData,
  buildInvestmentCloudReviewSQL,
} from "../../../scripts/lib/investment-cloud-review.mjs";
import {
  buildFundReviewData,
  buildFundReviewSQL,
} from "../../../scripts/lib/fund-review-data";
import { completeTestEmailLogin } from "./test-email-login";

/**
 * Signs in to a new account that already holds the full review dataset. An
 * empty account hides most rows and buttons, so layout checks need this one.
 */
export async function openReviewAccount(
  page: Page,
  /**
   * The same email and record ids on every run, so rows with equal dates keep
   * their order between two runs. Pass a different name per account.
   */
  repeatable?: string,
) {
  let ownerId = "";
  await page.route("**/auth/v1/verify", async (route) => {
    const response = await route.fetch();
    ownerId = (await response.json()).user.id;
    await route.fulfill({ response });
  });
  await page.goto("/login?next=/profile");
  await completeTestEmailLogin(
    page,
    `${repeatable ?? randomUUID()}@example.test`,
  );
  await expect(page).toHaveURL((url) => url.pathname === "/profile");
  await page.unroute("**/auth/v1/verify");
  // This connection is supplied only by the isolated local runner.
  const admin = postgres(process.env.TEST_DATABASE_ADMIN_URL!, { max: 1 });
  const original = crypto.randomUUID;
  if (repeatable) {
    const prefix = crypto
      .createHash("sha256")
      .update(repeatable)
      .digest("hex")
      .slice(0, 8);
    let next = 0;
    crypto.randomUUID = () =>
      `${prefix}-0000-4000-8000-${(++next).toString(16).padStart(12, "0")}`;
    syncBuiltinESMExports();
  }
  try {
    const sample = addInvestmentReviewData(
      addSavingsReviewData(buildReviewData({ ownerId })),
    );
    await admin.unsafe(buildReviewSQL(sample).seed);
    await admin.unsafe(buildSavingsReviewSQL(sample).seed);
    await admin.unsafe(buildInvestmentCloudReviewSQL(sample).seed);
    await admin.unsafe(buildFundReviewSQL(buildFundReviewData(sample)).seed);
  } finally {
    crypto.randomUUID = original;
    syncBuiltinESMExports();
    await admin.end();
  }
}
