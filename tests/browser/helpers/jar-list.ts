import { type Page } from "@playwright/test";

/**
 * Phones (and small or zoomed desktop windows) fold the jars that need nothing
 * today under "Các hũ khác (n)". Open it so a test can reach any jar by name.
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
