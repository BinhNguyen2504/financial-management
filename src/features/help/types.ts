import type { Module } from "@/features/catalog";

export type HelpPageId = Module["slug"] | "profile";
export type HelpItem = {
  id: string;
  title: string;
  paragraphs: string[];
  steps?: string[];
  result?: string;
};
export type HelpSection = {
  id: string;
  title: string;
  paragraphs?: string[];
  items?: HelpItem[];
};
export type HelpArticle = { sections: HelpSection[] };
export type HelpArticles = Record<HelpPageId, HelpArticle>;

export type HelpRequest = {
  pageId: HelpPageId;
  sectionId?: string;
  pathname: string;
  /** Opened from the keyboard shortcut: start in the search box. */
  focusSearch?: boolean;
  /** Distinguishes repeated requests so the panel starts fresh each time. */
  nonce: number;
};
