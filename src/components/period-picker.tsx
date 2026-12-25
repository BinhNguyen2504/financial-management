"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { formatMonth, formatMonthShort } from "@/i18n/format";
import { useI18n } from "@/i18n/provider";
import { periodRange, shiftMonth } from "@/lib/month-period";
import "./month-year-select.css";
import "./period-picker.css";

const COLUMNS = 3;

/**
 * The month a page is showing: one line with an arrow on each side. The month
 * itself opens a panel with all twelve months and every year, so a far month
 * takes a few taps instead of many steps. Choosing a year only turns the panel
 * to it; the page moves, and loads, once a month is chosen.
 */
export function PeriodPicker({
  value,
  onChange,
  min,
  max,
  label,
  labelAccessory,
  disabled = false,
  yearLabel,
  children,
  monthDisabled,
}: {
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  label?: string;
  labelAccessory?: ReactNode;
  disabled?: boolean;
  /** The year with its state, such as "2025 · Đã chốt". */
  yearLabel?: (year: number) => string;
  children?: ReactNode;
  monthDisabled?: (period: string) => boolean;
}) {
  const { t, locale } = useI18n();
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const range = periodRange(value, min, max);
  const year = value.slice(0, 4);
  /** The year the open panel shows. */
  const [shownYear, setShownYear] = useState(year);
  const unavailable = (period: string) =>
    period < range.min || period > range.max || !!monthDisabled?.(period);

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  useLayoutEffect(() => {
    if (!open) return;
    panel.current
      ?.querySelector<HTMLElement>('[aria-pressed="true"]')
      ?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ block: "nearest" });
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent | FocusEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || document.querySelector("dialog[open]"))
        return;
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  /** Arrow keys move between months that can be chosen. */
  function moveFocus(event: ReactKeyboardEvent<HTMLDivElement>) {
    const delta = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -COLUMNS,
      ArrowDown: COLUMNS,
    }[event.key];
    if (!delta) return;
    event.preventDefault();
    const months = [
      ...event.currentTarget.querySelectorAll<HTMLButtonElement>("button"),
    ];
    let next = months.indexOf(event.target as HTMLButtonElement) + delta;
    while (months[next]?.disabled) next += delta;
    months[next]?.focus();
  }
  const step = (delta: number) => {
    const period = shiftMonth(value, delta);
    const Icon = delta < 0 ? ChevronLeft : ChevronRight;
    return (
      <button
        type="button"
        className="period-step"
        aria-label={delta < 0 ? t("Tháng trước") : t("Tháng sau")}
        disabled={disabled || unavailable(period)}
        onClick={() => onChange(period)}
      >
        <Icon size={22} aria-hidden="true" />
      </button>
    );
  };
  return (
    <div
      className="month-year-field is-stepper"
      role="group"
      aria-label={label ?? t("Chọn tháng và năm")}
    >
      {label && (
        <div
          className={`month-year-legend${labelAccessory ? " has-accessory" : ""}`}
        >
          <span>{label}</span>
          {labelAccessory}
        </div>
      )}
      <div className="period-picker" ref={root}>
        <div className="month-year-controls">
          {step(-1)}
          <button
            type="button"
            ref={trigger}
            className="period-trigger"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? id : undefined}
            disabled={disabled}
            onClick={() => {
              setShownYear(year);
              setOpen(!open);
            }}
          >
            <span>
              <time dateTime={value}>{formatMonth(value, locale)}</time>
              {yearLabel?.(Number(year)).slice(year.length)}
            </span>
            <ChevronDown size={18} aria-hidden="true" />
          </button>
          {step(1)}
        </div>
        {open && (
          <div
            ref={panel}
            id={id}
            className="period-panel"
            role="dialog"
            aria-label={t("Chọn tháng và năm")}
          >
            <label className="period-year">
              <span>{t("Năm")}</span>
              <select
                value={shownYear}
                onChange={(event) => setShownYear(event.target.value)}
              >
                {range.years.map((item) => (
                  <option key={item} value={item}>
                    {yearLabel?.(item) ?? item}
                  </option>
                ))}
              </select>
            </label>
            <div
              className="period-months"
              role="group"
              aria-label={t("Tháng")}
              onKeyDown={moveFocus}
            >
              {Array.from({ length: 12 }, (_, index) => {
                const period = `${shownYear}-${String(index + 1).padStart(2, "0")}`;
                return (
                  <button
                    key={period}
                    type="button"
                    aria-pressed={period === value}
                    disabled={unavailable(period)}
                    onClick={() => {
                      if (period !== value) onChange(period);
                      close();
                    }}
                  >
                    {period === value && <Check size={16} aria-hidden="true" />}
                    {formatMonthShort(period, locale)}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
