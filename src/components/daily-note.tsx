"use client";

import { usePathname } from "next/navigation";
import { QuoteCard } from "@/features/quotes/card";
import { useQuote } from "@/features/quotes/provider";

export function DailyNote({ showLabel = true }: { showLabel?: boolean }) {
  return <QuoteCard quote={useQuote()} showLabel={showLabel} />;
}

/** Overview places its own quote; on Budgets the jars come first and last. */
const withoutQuote = ["/overview", "/budgets"];
export function PageQuote() {
  return withoutQuote.includes(usePathname()) ? null : <DailyNote />;
}
