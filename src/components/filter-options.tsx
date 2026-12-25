"use client";

import { useI18n } from "@/i18n/provider";
import { useId, useState, type ReactNode } from "react";

/** The controls stay mounted, so hidden filters retain their values and labels. */
export function FilterOptions({
  count,
  onReset,
  resetPlacement = "before",
  label,
  before,
  after,
  children,
}: {
  count: number;
  onReset(): void;
  /**
   * "after" puts the reset row below the controls, so choosing the first filter value
   * cannot push the controls down under the pointer (needed when several values are picked in a row).
   */
  resetPlacement?: "before" | "after";
  /** What the button opens, when it holds more than filters. */
  label?: string;
  /** Actions that share the button's row on phones. */
  before?: ReactNode;
  after?: ReactNode;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const id = useId();
  const reset = count > 0 && (
    <button type="button" className="expense-secondary" onClick={onReset}>
      {t("Đặt lại bộ lọc")}
    </button>
  );
  return (
    <div className="filter-options" data-expanded={open}>
      <div
        className="filter-options-tools"
        data-active={resetPlacement === "before" && count > 0}
      >
        {before}
        <button
          type="button"
          className="expense-secondary filter-options-trigger"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          {label ?? t("Bộ lọc")}
          {count > 0 && (
            <span className="filter-count">
              <span>{" · "}</span>
              {count}
            </span>
          )}
        </button>
        {after}
        {resetPlacement === "before" && reset}
      </div>
      <div id={id} className="filter-options-body">
        {children}
      </div>
      {resetPlacement === "after" && reset && (
        <div className="filter-options-reset">{reset}</div>
      )}
    </div>
  );
}
