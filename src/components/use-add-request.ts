"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * The "Ghi" menu links to a page with `?add=…`. Once that page has its data the
 * matching form opens once, and the parameter leaves the address so that going
 * back or reloading does not open the form again.
 */
export function useAddRequest(
  kind: string,
  ready: boolean,
  open: () => void,
): boolean {
  const pathname = usePathname();
  const requested = useSearchParams().get("add") === kind;
  const latest = useRef(open);
  useEffect(() => {
    latest.current = open;
  });
  useEffect(() => {
    if (!requested || !ready) return;
    window.history.replaceState(null, "", pathname);
    latest.current();
  }, [requested, ready, pathname]);
  return requested;
}
