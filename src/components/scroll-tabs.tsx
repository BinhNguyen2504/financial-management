"use client";

import { useEffect, useRef, type HTMLAttributes } from "react";

/** Reveal a tab by scrolling its own strip, without scrolling a page or dialog. */
export function ScrollTabs({
  as: Tag = "div",
  className = "",
  children,
  ...props
}: HTMLAttributes<HTMLElement> & { as?: "div" | "nav" }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = ref.current;
    if (!strip) return;
    let frame = 0;
    let hold = 0;
    // A tab swaps its whole panel, and the new one may still grow for a few
    // frames (charts size to their width). Scroll anchoring would pin the page
    // to whatever survives and move it, so it stays off until the panel settles.
    // <html> is touched only while held and left exactly as it was afterwards.
    function release() {
      if (!hold) return;
      clearTimeout(hold);
      hold = 0;
      const root = document.documentElement;
      root.style.removeProperty("overflow-anchor");
      if (!root.getAttribute("style")) root.removeAttribute("style");
    }
    function holdPage() {
      clearTimeout(hold);
      document.documentElement.style.overflowAnchor = "none";
      hold = window.setTimeout(release, 600);
    }
    // Mark the edges that still hide tabs, so CSS can fade them as a hint.
    function edges() {
      if (!strip) return;
      const max = strip.scrollWidth - strip.clientWidth;
      strip.toggleAttribute("data-more-start", strip.scrollLeft > 1);
      strip.toggleAttribute("data-more-end", strip.scrollLeft < max - 1);
    }
    function reveal() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        edges();
        if (!strip || getComputedStyle(strip).flexDirection === "column")
          return;
        const focused = document.activeElement;
        const selected =
          (focused instanceof HTMLElement && strip.contains(focused)
            ? focused.closest("button")
            : null) ??
          strip.querySelector<HTMLElement>(
            '[aria-selected="true"], [aria-pressed="true"]',
          );
        if (!selected) return;
        const box = strip.getBoundingClientRect();
        const tab = selected.getBoundingClientRect();
        // Clear of the 40px edge fade where it fits, so a focused tab is never
        // dimmed; a tab wider than that room still lines up whole.
        const gutter = Math.max(4, Math.min(40, (box.width - tab.width) / 2));
        if (tab.left < box.left + gutter)
          strip.scrollLeft += tab.left - box.left - gutter;
        else if (tab.right > box.right - gutter)
          strip.scrollLeft += tab.right - box.right + gutter;
        edges();
      });
    }
    const resize = new ResizeObserver(reveal);
    function observeSizes() {
      resize.disconnect();
      resize.observe(strip!);
      for (const child of strip!.children) resize.observe(child);
    }
    const mutation = new MutationObserver((records) => {
      if (records.some((record) => record.type === "childList")) observeSizes();
      reveal();
    });
    mutation.observe(strip, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["aria-selected", "aria-pressed"],
    });
    observeSizes();
    strip.addEventListener("focusin", reveal);
    strip.addEventListener("scroll", edges, { passive: true });
    // Capture runs before React's delegated handlers change the tab.
    strip.addEventListener("click", holdPage, true);
    strip.addEventListener("keydown", holdPage, true);
    reveal();
    return () => {
      cancelAnimationFrame(frame);
      release();
      mutation.disconnect();
      resize.disconnect();
      strip.removeEventListener("focusin", reveal);
      strip.removeEventListener("scroll", edges);
      strip.removeEventListener("click", holdPage, true);
      strip.removeEventListener("keydown", holdPage, true);
    };
  }, []);
  return (
    <Tag {...props} ref={ref} className={`scroll-tabs ${className}`}>
      {children}
    </Tag>
  );
}
