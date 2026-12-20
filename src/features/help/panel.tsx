"use client";
import { useI18n } from "@/i18n/provider";

import { ThemeIcon } from "@/components/theme-decoration";
import { Modal as ExpenseModal } from "@/components/modal";
import { ArrowRight, Check, Lightbulb, Search, X } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import "./help.css";
import { helpPageForPath, helpPages as helpPagesSource } from "./registry";
import { GuideSummary } from "./page-guide";
import { buildHelpIndex, searchHelp, type HelpResult } from "./search";
import { HelpText } from "./text";
import type { HelpArticles, HelpPageId } from "./types";
import type { HelpRequest } from "./types";
export function HelpPanel({
  request,
  onClose,
}: {
  request: HelpRequest;
  onClose: () => void;
}) {
  const { t: tr, locale, config: localize } = useI18n();

  const [loaded, setLoaded] = useState<{
    locale: string;
    articles: HelpArticles;
  } | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // A search result can show another page's guide inside the same panel.
  const [shown, setShown] = useState<{ pageId: HelpPageId; anchor?: string }>({
    pageId: request.pageId,
    anchor: request.sectionId,
  });
  // Jump once to the requested section; clearing a later search keeps the
  // reader's place instead of jumping back.
  const pendingAnchor = useRef(request.sectionId);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const root = useRef<HTMLDivElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const pages = localize(helpPagesSource);
  const page = pages.find((page) => page.id === shown.pageId)!;
  const currentPage = helpPageForPath(request.pathname);
  const articles = loaded?.locale === locale ? loaded.articles : null;
  const article = articles?.[shown.pageId] ?? null;
  useEffect(() => {
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Clear a failed load before retrying the lazy guide content.
    setError(false);
    (locale === "en" ? import("./content-en") : import("./content"))
      .then(({ articles }) => {
        if (active) setLoaded({ locale, articles });
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [attempt, locale]);
  const index = useMemo(
    () => (articles ? buildHelpIndex(articles, pages) : []),
    // `pages` is rebuilt each render from the same source and locale.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [articles, locale],
  );
  const searching = deferredQuery.trim().length >= 2;
  const results = useMemo(
    () => (searching ? searchHelp(index, deferredQuery) : []),
    [index, deferredQuery, searching],
  );

  function jump(id: string) {
    const target = root.current?.querySelector<HTMLElement>(
      `[data-help-id="${id}"]`,
    );
    if (!target) return;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start" });
  }
  useEffect(() => {
    if (!article || searching || !pendingAnchor.current) return;
    jump(pendingAnchor.current);
    pendingAnchor.current = undefined;
  }, [article, searching, shown]);

  function openResult(result: HelpResult) {
    setQuery("");
    pendingAnchor.current = result.anchor;
    setShown({ pageId: result.pageId, anchor: result.anchor });
  }

  const groups = results.reduce<
    { pageId: HelpPageId; title: string; results: HelpResult[] }[]
  >((list, result) => {
    const group = list.find((g) => g.pageId === result.pageId);
    if (group) group.results.push(result);
    else
      list.push({
        pageId: result.pageId,
        title: result.pageTitle,
        results: [result],
      });
    return list;
  }, []);

  return (
    <ExpenseModal
      title={tr("Hướng dẫn · {0}", { 0: page.title })}
      // "Có trong bản hiện tại" says nothing to someone using the page.
      description={page.implemented ? undefined : page.status}
      size="help"
      onClose={onClose}
      initialFocusRef={request.focusSearch ? searchInput : undefined}
    >
      <div className="help-content" ref={root}>
        <form
          role="search"
          className="help-search"
          onSubmit={(event) => {
            event.preventDefault();
            if (results[0]) openResult(results[0]);
          }}
        >
          <label htmlFor="help-search-input" className="help-search-label">
            {tr("Tìm trong tất cả hướng dẫn")}
          </label>
          <div className="help-search-field">
            <Search size={18} aria-hidden="true" />
            <input
              ref={searchInput}
              id="help-search-input"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              spellCheck={false}
              value={query}
              placeholder={tr("Ví dụ: giá vàng, quỹ khẩn cấp, hũ chi")}
              aria-describedby="help-search-hint"
              aria-controls={searching ? "help-search-results" : undefined}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                // Esc clears the search first; a second Esc closes the guide.
                if (event.key === "Escape" && query) {
                  event.preventDefault();
                  event.stopPropagation();
                  setQuery("");
                }
              }}
            />
            {query && (
              <button
                type="button"
                className="help-search-clear"
                aria-label={tr("Xóa từ khóa")}
                onClick={() => {
                  setQuery("");
                  searchInput.current?.focus();
                }}
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
          <p id="help-search-hint" className="help-search-hint">
            {tr("Gõ có dấu hoặc không dấu.")}{" "}
            <span className="help-search-shortcut">
              {tr("Phím tắt: Ctrl+K (Windows) hoặc ⌘K (Mac).")}
            </span>
          </p>
        </form>
        <p role="status" className="help-search-status">
          {searching && articles
            ? results.length
              ? tr("Tìm thấy {0} mục phù hợp.", { 0: String(results.length) })
              : tr("Chưa thấy mục nào cho “{0}”.", { 0: deferredQuery.trim() })
            : ""}
        </p>
        {searching && articles && (
          <div id="help-search-results" className="help-search-results">
            {results.length === 0 && (
              <p className="help-search-empty">
                {tr(
                  "Thử từ ngắn hơn hoặc từ quen thuộc như “chi tiêu”, “tiết kiệm”, “sao lưu”.",
                )}
              </p>
            )}
            {groups.map((group) => (
              <section key={group.pageId} className="help-search-group">
                <h3>{group.title}</h3>
                <ul>
                  {group.results.map((result) => (
                    <li key={`${result.pageId}-${result.anchor}`}>
                      <button
                        type="button"
                        className="help-search-result"
                        onClick={() => openResult(result)}
                      >
                        <span className="help-search-result-title">
                          {result.title}
                        </span>
                        <span className="help-search-result-section">
                          {result.sectionTitle}
                        </span>
                        <span className="help-search-result-snippet">
                          {result.snippet.map((part, i) =>
                            part.hit ? (
                              <mark key={i}>{part.text}</mark>
                            ) : (
                              <span key={i}>{part.text}</span>
                            ),
                          )}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
        {!searching && shown.pageId !== request.pageId && (
          <div className="help-other-page">
            <p>
              {tr("Bạn đang xem hướng dẫn của trang {0}.", { 0: page.title })}
            </p>
            <div className="action-group">
              {page.implemented && currentPage?.id !== shown.pageId && (
                <Link href={`/${shown.pageId}`} className="expense-secondary">
                  {tr("Mở trang {0}", { 0: page.title })}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
              <button
                type="button"
                className="expense-secondary"
                onClick={() => setShown({ pageId: request.pageId })}
              >
                {tr("Về hướng dẫn trang này")}
              </button>
            </div>
          </div>
        )}
        {!searching && !article && !error && (
          <p role="status">{tr("Đang tải hướng dẫn…")}</p>
        )}
        {error && (
          <div role="alert">
            <p>
              {tr(
                "Chưa tải được hướng dẫn. Bạn có thể thử lại hoặc đóng để tiếp tục công việc.",
              )}
            </p>
            <button
              type="button"
              className="expense-secondary"
              onClick={() => setAttempt((value) => value + 1)}
            >
              {tr("Thử lại hướng dẫn")}
            </button>
          </div>
        )}
        {!searching && article && (
          <>
            <div className="help-quick-purpose">
              <strong>{tr("Trang này giúp gì")}</strong>
              <p>
                <HelpText
                  text={
                    article.sections.find((section) => section.id === "purpose")
                      ?.paragraphs?.[0] ?? ""
                  }
                />
              </p>
            </div>
            <GuideSummary pageId={shown.pageId} />
            <nav aria-label={tr("Mục lục hướng dẫn")} className="help-toc">
              <p className="help-eyebrow">{tr("Nội dung hướng dẫn")}</p>
              <ol>
                {article.sections.map((section, index) => (
                  <li key={section.id}>
                    <button type="button" onClick={() => jump(section.id)}>
                      <span className="help-toc-number" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>{section.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
            {article.sections.map((section, index) => (
              <section
                className={`help-section help-section-${section.id}`}
                key={section.id}
              >
                <h3 tabIndex={-1} data-help-id={section.id}>
                  <span className="help-section-number" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{section.title}</span>
                </h3>
                {section.paragraphs && (
                  <div className="help-section-copy">
                    {section.id === "mindset" && (
                      <p className="help-callout-label">
                        <ThemeIcon size={18} /> {tr("Nguyên tắc cốt lõi")}
                      </p>
                    )}
                    {section.id === "pitfalls" && (
                      <p className="help-callout-label">
                        <Lightbulb size={18} aria-hidden="true" />{" "}
                        {tr("Cần nhớ")}
                      </p>
                    )}
                    {section.paragraphs.map((text) => (
                      <p key={text}>
                        <HelpText text={text} />
                      </p>
                    ))}
                  </div>
                )}
                {section.items?.map((item, itemIndex) => (
                  <div className="help-item" key={item.id}>
                    <h4 tabIndex={-1} data-help-id={item.id}>
                      <span className="help-item-number" aria-hidden="true">
                        {index + 1}.{itemIndex + 1}
                      </span>
                      <span>{item.title}</span>
                    </h4>
                    {item.paragraphs.map((text) => (
                      <p key={text}>
                        <HelpText text={text} />
                      </p>
                    ))}
                    {item.steps && (
                      <ol>
                        {item.steps.map((step) => (
                          <li key={step}>
                            <HelpText text={step} />
                          </li>
                        ))}
                      </ol>
                    )}
                    {item.result && (
                      <p className="help-result">
                        <Check size={17} aria-hidden="true" />
                        <span>
                          <HelpText text={item.result} />
                        </span>
                      </p>
                    )}
                  </div>
                ))}
              </section>
            ))}
          </>
        )}
      </div>
    </ExpenseModal>
  );
}
