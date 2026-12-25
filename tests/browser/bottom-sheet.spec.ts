import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { completeTestEmailLogin } from "./helpers/test-email-login";

async function login(page: Page, path: string) {
  await page.goto(`/login?next=${path}`);
  await completeTestEmailLogin(page, `${randomUUID()}@example.test`);
  await expect(page).toHaveURL(new RegExp(`${path}$`));
}

test("forms are a sheet on phones and a card on wider screens, with every action in view", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "One pass covers every width.");
  await login(page, "/goals");
  for (const [width, height, sheet] of [
    [320, 568, true],
    [390, 844, true],
    [700, 900, true],
    [701, 900, false],
    [844, 390, false],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page
      .getByRole("button", { name: "Tạo mục tiêu", exact: true })
      .first()
      .click();
    const dialog = page.getByRole("dialog");
    const save = dialog.getByRole("button", { name: "Lưu", exact: true });
    await expect(save).toBeInViewport({ ratio: 1 });
    // The sheet slides in; measure where it comes to rest.
    await dialog.evaluate((element) =>
      Promise.all(element.getAnimations().map((motion) => motion.finished)),
    );
    const box = await dialog.evaluate((element) => {
      const r = element.getBoundingClientRect();
      const body = element.querySelector(".dialog-body")!;
      return {
        left: r.left,
        top: r.top,
        below: innerHeight - r.bottom,
        beside: innerWidth - r.right,
        sideways: body.scrollWidth - body.clientWidth,
      };
    });
    expect(box.top, `${width}: top`).toBeGreaterThanOrEqual(15);
    expect(box.sideways, `${width}: sideways`).toBeLessThanOrEqual(1);
    for (const edge of [box.left, box.beside, box.below])
      if (sheet) expect(Math.abs(edge), `${width}: edge`).toBeLessThan(1);
      else expect(edge, `${width}: margin`).toBeGreaterThanOrEqual(15);
    await page.screenshot({ path: info.outputPath(`form-${width}.png`) });
    await dialog.getByRole("button", { name: "Đóng", exact: true }).click();
    await expect(dialog).toHaveCount(0);
  }
});
