import { completeTestEmailLogin } from "./helpers/test-email-login";
import { closeMultiFilter, openMultiFilter } from "./helpers/multi-filter";
import { test, expect, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { jarNames } from "./helpers/save-form";
import { vietnamClock } from "../../src/domain/expenses/engine";
import type { ExpenseView } from "../../src/domain/expenses/types";
import type { ExpenseAction } from "../../src/domain/expenses/schema";

const current = vietnamClock().today.slice(0, 7);
const email = () => `${randomUUID()}@example.test`;

// Months from 2026-11 start unfunded; earlier months keep their historical figures.
test.skip(current < "2026-11", "The funded mark applies from November 2026.");

async function view(page: Page): Promise<ExpenseView> {
  const response = await page.request.get("/api/v1/expenses");
  expect(response.ok()).toBe(true);
  return response.json();
}
async function command(page: Page, action: ExpenseAction) {
  const data = await view(page);
  const response = await page.request.post("/api/v1/expenses/commands", {
    headers: { origin: process.env.TEST_BASE_URL! },
    data: {
      id: randomUUID(),
      expectedVersion: data.book?.version ?? 0,
      action,
    },
  });
  expect(response.ok(), await response.text()).toBe(true);
}
async function seed(page: Page) {
  await page.goto("/login?next=/budgets");
  await completeTestEmailLogin(page, email());
  await expect(page).toHaveURL(/\/budgets$/);
  await command(page, { type: "initialize", start: current });
  await command(page, {
    type: "upsertLabel",
    id: randomUUID(),
    kind: "method",
    name: "Tiền mặt",
  });
  for (const [name, amount] of [
    ["Alpha", "3000000"],
    ["Beta", "1000000"],
    ["Gamma", "2000000"],
  ])
    await command(page, {
      type: "createJar",
      id: randomUUID(),
      kind: "monthly",
      start: current,
      opening: "0",
      description: "",
      group: "",
      method: "Tiền mặt",
      name,
      amount,
    });
  await page.reload();
  await expect(page.locator(jarNames)).toHaveCount(3);
}
const names = async (page: Page) =>
  (await page.locator(jarNames).allInnerTexts()).map((text) =>
    text.trim().split("\n").pop()!.trim(),
  );
const rowOf = async (page: Page, name: string) =>
  (await view(page)).rows.find((r) => r.month === current && r.name === name)!;
const fund = (page: Page, name: string) =>
  page
    .getByRole("button", { name: new RegExp(`^Bỏ tiền vào .+ · ${name}$`) })
    .filter({ visible: true });
/** The desktop table undoes on the row; on phones it is inside the jar. */
async function undoFunding(page: Page, name: string) {
  const undo = page
    .getByRole("button", { name: `Hoàn tác bỏ tiền vào ${name}`, exact: true })
    .filter({ visible: true });
  if (!(await undo.count()))
    await page.locator(".expense-jar-open:visible", { hasText: name }).click();
  await undo.click();
}
const fundedRow = (page: Page, name: string) =>
  page.locator(".is-funded:visible", { hasText: name }).first();
const unfundedRow = (page: Page, name: string) =>
  page.locator(".is-unfunded:visible", { hasText: name }).first();
async function openFilters(page: Page) {
  const trigger = page.locator(".filter-options-trigger");
  if (
    (await trigger.isVisible()) &&
    (await trigger.getAttribute("aria-expanded")) === "false"
  )
    await trigger.click();
}

test("a new month starts unfunded and one tap marks and unmarks a jar", async ({
  page,
}) => {
  await seed(page);
  const alpha = await rowOf(page, "Alpha");
  expect(alpha).toMatchObject({ funded: false, funding: "0", spent: "0" });
  expect(alpha.required).toBe("3000000");
  // The button says what it does, the row and its label say the state.
  await expect(unfundedRow(page, "Alpha")).toBeVisible();
  await expect(
    page.locator(".expense-desktop-table tbody td [data-size]"),
  ).toHaveCount(0);
  await expect(fund(page, "Alpha")).toContainText("Bỏ tiền vào 3.000.000");
  await fund(page, "Alpha").click();
  await expect(fundedRow(page, "Alpha")).toBeVisible();
  await expect(fund(page, "Alpha")).toHaveCount(0);
  await expect
    .poll(async () => (await rowOf(page, "Alpha")).funding)
    .toBe("3000000");
  expect(await rowOf(page, "Alpha")).toMatchObject({
    funded: true,
    spent: "3000000",
  });
  // The other jars are untouched.
  expect(await rowOf(page, "Beta")).toMatchObject({
    funded: false,
    funding: "0",
  });
  await page.reload();
  await expect(fundedRow(page, "Alpha")).toBeVisible();
  await undoFunding(page, "Alpha");
  await expect.poll(async () => (await rowOf(page, "Alpha")).funding).toBe("0");
});

test("filters jars that still wait for money and resets", async ({ page }) => {
  await seed(page);
  await fund(page, "Beta").click();
  await expect(fundedRow(page, "Beta")).toBeVisible();
  await openFilters(page);
  const group = await openMultiFilter(page, "Đã bỏ tiền chưa?");
  await group.getByRole("checkbox", { name: /^Chưa bỏ tiền/ }).check();
  await closeMultiFilter(page);
  expect((await names(page)).sort()).toEqual(["Alpha", "Gamma"]);
  await page.reload();
  await expect(page.locator(jarNames)).toHaveCount(2);
  await openFilters(page);
  expect((await names(page)).sort()).toEqual(["Alpha", "Gamma"]);
  const again = await openMultiFilter(page, "Đã bỏ tiền chưa?");
  await again.getByRole("checkbox", { name: /^Chưa bỏ tiền/ }).uncheck();
  await again.getByRole("checkbox", { name: /^Đã bỏ tiền/ }).check();
  await closeMultiFilter(page);
  expect(await names(page)).toEqual(["Beta"]);
  await page
    .getByRole("button", { name: "Đặt lại bộ lọc", exact: true })
    .click();
  await expect(page.locator(jarNames)).toHaveCount(3);
});

test("a funded and an unfunded jar look different without relying on colour alone", async ({
  page,
}) => {
  await seed(page);
  await fund(page, "Alpha").click();
  await expect(fundedRow(page, "Alpha")).toBeVisible();
  const funded = page.locator(".is-funded:visible", { hasText: "Alpha" });
  const unfunded = page.locator(".is-unfunded:visible", { hasText: "Beta" });
  await expect(funded.first()).toContainText(
    (page.viewportSize()?.width ?? 0) >= 900 ? "Đã bỏ tiền" : "Vừa chi",
  );
  await expect(unfunded.first()).toContainText("Chưa bỏ tiền");
  // Table rows paint their cells, cards paint themselves.
  const paint = (el: Element) =>
    getComputedStyle(el.matches("tr") ? el.children[1] : el).backgroundColor;
  const [a, b] = await Promise.all([
    funded.first().evaluate(paint),
    unfunded.first().evaluate(paint),
  ]);
  expect(a).not.toBe(b);
  // And the first cell carries a thicker edge bar on a waiting row than on a funded one.
  if ((page.viewportSize()?.width ?? 0) >= 900) {
    const bar = (el: Element) =>
      getComputedStyle(el.children[0]).boxShadow.match(/([\d.]+)px/)?.[1] ?? "";
    expect(await unfunded.first().evaluate(bar)).not.toBe(
      await funded.first().evaluate(bar),
    );
  }
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  ).toBeLessThanOrEqual(1);
});

test("marking a future month through the API is rejected", async ({ page }) => {
  await seed(page);
  const data = await view(page);
  const future = `${Number(current.slice(0, 4))}-12`;
  test.skip(future <= current, "December is the current month.");
  const response = await page.request.post("/api/v1/expenses/commands", {
    headers: { origin: process.env.TEST_BASE_URL! },
    data: {
      id: randomUUID(),
      expectedVersion: data.book!.version,
      action: {
        type: "setJarFunded",
        jarId: data.book!.jars[0].id,
        month: future,
        funded: true,
      },
    },
  });
  expect(response.status()).toBe(422);
});

test("shows progress while saving, queues quick taps and keeps every action on one line", async ({
  page,
}) => {
  await seed(page);
  // An accumulation jar has a third action (Dùng tiền) that used to wrap onto a second line.
  await command(page, {
    type: "createJar",
    id: randomUUID(),
    kind: "accumulation",
    start: current,
    opening: "0",
    description: "",
    group: "",
    method: "Tiền mặt",
    name: "Delta",
    amount: "500000",
  });
  await page.reload();
  await expect(page.locator(jarNames)).toHaveCount(4);
  if ((page.viewportSize()?.width ?? 0) >= 900) {
    const lines = await page
      .locator(".expense-row-actions:visible")
      .evaluateAll((groups) =>
        groups.map(
          (group) =>
            new Set(
              [...group.children].map((child) =>
                Math.round(child.getBoundingClientRect().top),
              ),
            ).size,
        ),
      );
    expect(lines).toHaveLength(4);
    expect(lines.every((count) => count === 1)).toBe(true);
  }
  await page.route("**/api/v1/expenses/commands*", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    await route.continue();
  });
  const alpha = fund(page, "Alpha");
  const beta = fund(page, "Beta");
  await alpha.click();
  const saving = page.locator('[aria-busy="true"]:visible');
  await expect(saving.first()).toBeDisabled();
  await expect(page.locator(".is-updating:visible").first()).toBeVisible();
  // Another jar can be tapped while the first is still saving; both end up marked.
  await beta.click();
  await expect(fundedRow(page, "Alpha")).toBeVisible();
  await expect(fundedRow(page, "Beta")).toBeVisible();
  await expect(page.locator(".is-updating")).toHaveCount(0);
  expect(await rowOf(page, "Alpha")).toMatchObject({ funded: true });
  expect(await rowOf(page, "Beta")).toMatchObject({ funded: true });
  expect(await rowOf(page, "Gamma")).toMatchObject({ funded: false });
});
