import { type Page } from "@playwright/test";

export type LayoutIssue = {
  kind: "label-wrap" | "lone-row" | "help-drop" | "header-drop" | "overflow";
  where: string;
  label: string;
};

/** Reads the visible layout and reports buttons that fell onto an unintended line. */
export function measureButtons(page: Page): Promise<LayoutIssue[]> {
  return page.evaluate(async () => {
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
    const issues: {
      kind:
        "label-wrap" | "lone-row" | "help-drop" | "header-drop" | "overflow";
      where: string;
      label: string;
    }[] = [];
    const dialog = [...document.querySelectorAll("dialog[open]")].at(-1);
    const scope: Element = dialog ?? document.body;
    const shown = (element: Element) => {
      const box = element.getBoundingClientRect();
      return (
        box.width > 1 &&
        box.height > 1 &&
        element.checkVisibility({ checkVisibilityCSS: true }) &&
        // Skip links and off-canvas copies are not part of the visible layout.
        box.right > 0 &&
        box.bottom + window.scrollY > 0
      );
    };
    const buttonLike = (element: Element) => {
      if (element.matches('button, [role="tab"]')) return true;
      if (!element.matches("a, summary")) return false;
      const style = getComputedStyle(element);
      return (
        /flex|grid|block/.test(style.display) &&
        (style.backgroundColor !== "rgba(0, 0, 0, 0)" ||
          parseFloat(style.borderTopWidth) > 0)
      );
    };
    const name = (element: Element) =>
      (
        element.textContent?.trim() ||
        element.getAttribute("aria-label") ||
        element.className.toString()
      )
        .replace(/\s+/g, " ")
        .slice(0, 80);
    const place = (element: Element) =>
      [element, element.parentElement, element.parentElement?.parentElement]
        .map((e) => e?.classList[0] ?? e?.tagName.toLowerCase())
        .join(" < ");

    for (const element of scope.querySelectorAll(
      "button, a, summary, [role=tab]",
    )) {
      if (!buttonLike(element) || !shown(element)) continue;
      // Written to take several lines: explanations, contents lists and item names.
      if (element.matches(".help-context, ol > li > button, h2 > button"))
        continue;
      // A button that already owns its whole line has nowhere to move; long labels wrap.
      const line = element.parentElement!;
      const padding = getComputedStyle(line);
      if (
        element.getBoundingClientRect().width >=
        (line.clientWidth -
          parseFloat(padding.paddingLeft) -
          parseFloat(padding.paddingRight)) *
          0.95
      )
        continue;
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement!;
        if (!node.textContent?.trim() || !shown(parent)) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const half = parseFloat(getComputedStyle(parent).fontSize) / 2;
        const tops: number[] = [];
        for (const rect of range.getClientRects())
          if (
            rect.width > 0 &&
            !tops.some((t) => Math.abs(t - rect.top) < half)
          )
            tops.push(rect.top);
        if (tops.length > 1) {
          issues.push({
            kind: "label-wrap",
            where: place(element),
            label: name(element),
          });
          break;
        }
      }
    }

    for (const group of scope.querySelectorAll("*")) {
      const style = getComputedStyle(group);
      if (!/flex|grid/.test(style.display)) continue;
      // Suggestion chips are a free-flowing list.
      if (group.matches(".investment-suggestions")) continue;
      if (
        style.display.includes("flex") &&
        style.flexDirection.startsWith("column")
      )
        continue;
      const items = [...group.children].filter((child) => {
        if (!shown(child)) return false;
        if (getComputedStyle(child).position === "absolute") return false;
        return (
          buttonLike(child) ||
          child.matches(".action-options, .column-picker, .help-trigger")
        );
      });
      if (items.length < 2) continue;
      const rows: { bottom: number; items: Element[] }[] = [];
      for (const item of items) {
        const box = item.getBoundingClientRect();
        const row = rows.find((r) => box.top < r.bottom - 4);
        if (row) {
          row.items.push(item);
          row.bottom = Math.max(row.bottom, box.bottom);
        } else rows.push({ bottom: box.bottom, items: [item] });
      }
      if (rows.length < 2) continue;
      const width =
        group.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight);
      for (const row of rows)
        if (
          row.items.length === 1 &&
          row.items[0].getBoundingClientRect().width < width * 0.9
        )
          issues.push({
            kind: "lone-row",
            where: place(row.items[0]),
            label: items.map(name).join(" | "),
          });
    }

    for (const title of scope.querySelectorAll(".help-page-title")) {
      const heading = title.querySelector("h1");
      const help = title.querySelector(".help-trigger");
      if (!heading || !help || !shown(help)) continue;
      if (
        help.getBoundingClientRect().top >=
          heading.getBoundingClientRect().bottom - 4 ||
        heading.scrollWidth > heading.clientWidth + 1
      )
        issues.push({
          kind: "help-drop",
          where: "help-page-title",
          label: name(heading),
        });
    }

    const bar = scope.querySelector(".topbar");
    if (bar) {
      const controls = [
        ...bar.querySelectorAll(
          ".mobile-brand, .privacy-toggle, .user-menu > button, .mobile-menu > summary",
        ),
      ].filter(shown);
      const first = controls[0]?.getBoundingClientRect();
      for (const control of controls.slice(1))
        if (control.getBoundingClientRect().top >= first!.bottom)
          issues.push({
            kind: "header-drop",
            where: "topbar",
            label: name(control),
          });
    }

    if (document.documentElement.scrollWidth > innerWidth + 1)
      issues.push({
        kind: "overflow",
        where: "document",
        label: `${document.documentElement.scrollWidth}px`,
      });
    return issues;
  });
}
