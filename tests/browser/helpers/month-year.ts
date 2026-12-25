import { expect, type Locator, type Page } from "@playwright/test";

/** The month a page shows ("‹ Tháng 12/2026 ›"), inside `scope`. */
export const viewedPeriod = (scope: Page | Locator) =>
  scope.locator(".month-year-field.is-stepper").first();

/** Opens the panel with the twelve months and the years; opening twice is safe. */
export async function openPeriod(scope: Page | Locator) {
  const field = viewedPeriod(scope);
  const trigger = field.locator(".period-trigger");
  if ((await trigger.getAttribute("aria-expanded")) !== "true")
    await trigger.click();
  const panel = field.getByRole("dialog");
  await expect(panel).toBeVisible();
  return panel;
}

async function turnToYear(scope: Page | Locator, year: string) {
  const panel = await openPeriod(scope);
  await panel
    .getByRole("combobox", { name: /^(Năm|Year)$/ })
    .selectOption(year);
  return panel;
}

/** Another year in the same month, or in the nearest month that can be chosen. */
export async function selectViewedYear(scope: Page | Locator, year: string) {
  const shown = viewedPeriod(scope).locator(".period-trigger time");
  const current = Number((await shown.getAttribute("datetime"))!.slice(5, 7));
  const panel = await turnToYear(scope, year);
  const free = await panel
    .getByRole("button")
    .evaluateAll((months) =>
      months.flatMap((month, index) =>
        (month as HTMLButtonElement).disabled ? [] : [index + 1],
      ),
    );
  const nearest = free.reduce((best, month) =>
    Math.abs(month - current) < Math.abs(best - current) ? month : best,
  );
  await panel
    .getByRole("button")
    .nth(nearest - 1)
    .click();
  await expect(shown).toHaveAttribute("datetime", new RegExp(`^${year}-`));
}

/** `month` counts from 1. Choosing it closes the panel. */
export async function selectViewedMonth(
  scope: Page | Locator,
  month: number | string,
) {
  const panel = await openPeriod(scope);
  await panel
    .getByRole("button")
    .nth(Number(month) - 1)
    .click();
  await expect(panel).toHaveCount(0);
}

/** `period` is "YYYY-MM", or a pattern when only one part matters. */
export async function expectViewedPeriod(
  scope: Page | Locator,
  period: string | RegExp,
) {
  await expect(
    viewedPeriod(scope).locator(".period-trigger time"),
  ).toHaveAttribute("datetime", period);
}

/** Exercise the visible controls rather than writing the combined hidden value. */
export async function selectMonthYear(
  scope: Page | Locator,
  label: string,
  value: string,
) {
  const group = scope.getByRole("group", { name: label, exact: true });
  await expect(group).toBeVisible();
  if (await group.locator(".period-trigger").count()) {
    // `viewedPeriod` looks inside its scope, so step out to the group's parent.
    const parent = group.locator("..");
    await turnToYear(parent, value.slice(0, 4));
    await selectViewedMonth(parent, value.slice(5, 7));
    return;
  }
  // Forms keep two fields, year first.
  await group
    .getByRole("combobox", { name: /(Năm|Year)$/ })
    .selectOption(value.slice(0, 4));
  await group
    .getByRole("combobox", { name: /(Tháng|Month)$/ })
    .selectOption(String(Number(value.slice(5, 7))));
}
