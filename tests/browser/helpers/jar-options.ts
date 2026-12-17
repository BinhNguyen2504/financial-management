import type { Page } from "@playwright/test";

/** The jar form folds start month, opening balance, group and description away. */
export async function openJarOptions(page: Page) {
  const options = page.locator("dialog[open] .jar-options");
  if ((await options.getAttribute("open")) === null)
    await options.locator("summary").click();
}
