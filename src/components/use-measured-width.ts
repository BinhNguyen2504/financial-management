"use client";
import { useEffect, useRef, useState } from "react";

/** The element's current inner width, so a chart can be drawn at its real
 * size and keep 12px labels instead of shrinking a fixed drawing. */
export function useMeasuredWidth<T extends HTMLElement>(fallback = 720) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      const next = Math.round(element.clientWidth);
      if (next > 0) setWidth(next);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Which month labels fit: every k-th, counted back from the latest month. */
export function tickEvery(count: number, width: number, room = 48) {
  const fit = Math.max(2, Math.floor(width / room));
  return Math.max(1, Math.ceil(count / fit));
}
