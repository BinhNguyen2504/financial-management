import { type Page } from "@playwright/test";

/**
 * Phones and tablets list the jars that need nothing today under
 * "Các hũ khác (n)". It starts open and can be folded; make sure it is open so
 * a test can reach any jar by name.
 */
export async function showAllJars(page: Page) {
  await page
    .locator(
      ".expense-jar-open:visible, .expense-desktop-table tbody tr:visible",
    )
    .first()
    .waitFor();
  const rest = page.locator("details.expense-jar-rest:visible").first();
  if (
    (await rest.count()) &&
    !(await rest.evaluate((d) => (d as HTMLDetailsElement).open))
  )
    await rest.locator("summary").click();
}
