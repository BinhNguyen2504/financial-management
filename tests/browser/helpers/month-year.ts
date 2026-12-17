import type { Locator, Page } from "@playwright/test";

/** Exercise both visible controls rather than writing the combined hidden value. */
export async function selectMonthYear(
  scope: Page | Locator,
  label: string,
  value: string,
) {
  const group = scope.getByRole("group", { name: label, exact: true });
  // The viewed-period stepper shows month before year; forms show year first.
  await group
    .getByRole("combobox", { name: /(Năm|Year)$/ })
    .selectOption(value.slice(0, 4));
  await group
    .getByRole("combobox", { name: /(Tháng|Month)$/ })
    .selectOption(String(Number(value.slice(5, 7))));
}
