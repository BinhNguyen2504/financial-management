import { expect, type Page } from "@playwright/test";

/**
 * Saves the open form whichever way it asks for: "Lưu" when the change only
 * affects the current month, otherwise the preview followed by the
 * confirmation. Use explicit clicks where the way itself is under test.
 */
export async function saveForm(page: Page) {
  const direct = page.getByRole("button", { name: "Lưu", exact: true });
  const preview = page.getByRole("button", {
    name: "Xem trước thay đổi",
    exact: true,
  });
  await expect(direct.or(preview).first()).toBeVisible();
  if (await direct.isVisible()) await direct.click();
  else {
    await preview.click();
    await page
      .getByRole("button", { name: "Xác nhận lưu", exact: true })
      .click();
  }
  await expect(page.locator("dialog[open]")).toHaveCount(0);
}

/** Jar names as shown: a link in the desktop table, the whole row on phones. */
export const jarNames =
  ".expense-name-button:visible, .expense-jar-text > strong:visible";
