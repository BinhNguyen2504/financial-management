import type { Locator, Page } from "@playwright/test";

const names = {
  rainy_day: "Quỹ phát sinh",
  sinking: "Quỹ chi dự kiến",
} as const;

/**
 * Fills the "how many months" step of the safety fund setup: a preset or
 * "Khác" for the emergency fund, then the optional funds that are wanted.
 */
export async function chooseFundMonths(
  scope: Page | Locator,
  months: { emergency: string; rainy_day?: string; sinking?: string },
) {
  if (["3", "6", "9"].includes(months.emergency))
    await scope
      .getByRole("radio", { name: `${months.emergency} tháng`, exact: true })
      .check();
  else {
    await scope.getByRole("radio", { name: "Khác", exact: true }).check();
    await scope
      .getByLabel("Số tháng của Quỹ khẩn cấp", { exact: true })
      .fill(months.emergency);
  }
  for (const fund of ["rainy_day", "sinking"] as const) {
    const value = months[fund];
    if (value === undefined) continue;
    await scope
      .getByRole("checkbox", { name: new RegExp(`^${names[fund]}`) })
      .check();
    await scope
      .getByLabel(`Số tháng của ${names[fund]}`, { exact: true })
      .fill(value);
  }
}
