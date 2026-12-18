"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useId, type ReactNode } from "react";
import { useI18n } from "@/i18n/provider";
import { monthInYear } from "@/lib/month-period";
import "./month-year-select.css";

export function MonthYearSelect({
  value,
  onChange,
  min,
  max,
  label,
  labelAccessory,
  id,
  name,
  disabled = false,
  required = false,
  invalid = false,
  describedBy,
  yearLabel,
  children,
  monthDisabled,
  stepper = false,
}: {
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  label?: string;
  labelAccessory?: ReactNode;
  id?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
  yearLabel?: (year: number) => string;
  children?: ReactNode;
  monthDisabled?: (period: string) => boolean;
  /** One line with previous/next arrows, for choosing the period being viewed. */
  stepper?: boolean;
}) {
  const { t: tr, locale } = useI18n();
  const generated = useId();
  const controlId = id ?? generated;
  const year = value.slice(0, 4);
  const month = value.slice(5, 7);
  // Without bounds, a short list around today instead of a whole century:
  // ten years back for older records, and next year for planning.
  const thisYear = new Date().getFullYear();
  min ??= `${thisYear - 10}-01`;
  max ??= `${thisYear + 1}-12`;
  const firstYear = Math.min(Number(min.slice(0, 4)), Number(year));
  const lastYear = Math.max(
    Math.min(Number(max.slice(0, 4)), thisYear + 1),
    Number(year),
  );
  const years = Array.from(
    { length: Math.max(0, lastYear - firstYear + 1) },
    (_, i) => firstYear + i,
  );
  const shifted = (delta: number) => {
    const index = Number(year) * 12 + Number(month) - 1 + delta;
    return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`;
  };
  const step = (delta: number) => {
    const period = shifted(delta);
    return (
      <button
        type="button"
        className="month-year-step"
        aria-label={delta < 0 ? tr("Tháng trước") : tr("Tháng sau")}
        disabled={
          disabled || period < min || period > max || monthDisabled?.(period)
        }
        onClick={() => onChange(period)}
      >
        {delta < 0 ? (
          <ChevronLeft size={20} aria-hidden="true" />
        ) : (
          <ChevronRight size={20} aria-hidden="true" />
        )}
      </button>
    );
  };
  const accessible = (part: string) => (label ? `${label} · ${part}` : part);
  const yearField = (
    <label htmlFor={controlId}>
      <span className="month-year-part">{tr("Năm")}</span>
      <select
        id={controlId}
        value={year}
        required={required}
        disabled={disabled}
        aria-label={accessible(tr("Năm"))}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(event) =>
          onChange(monthInYear(value, Number(event.target.value), min, max))
        }
      >
        {!year && (
          <option value="" disabled>
            {tr("Năm")}
          </option>
        )}
        {years.map((item) => (
          <option key={item} value={item}>
            {yearLabel?.(item) ?? item}
          </option>
        ))}
      </select>
    </label>
  );
  const monthField = (
    <label htmlFor={`${controlId}-month`} className="month-year-month">
      <span className="month-year-part">{tr("Tháng")}</span>
      <select
        id={`${controlId}-month`}
        value={month ? Number(month) : ""}
        required={required}
        disabled={disabled}
        aria-label={accessible(tr("Tháng"))}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(event) =>
          onChange(
            `${year || firstYear}-${event.target.value.padStart(2, "0")}`,
          )
        }
      >
        {!month && (
          <option value="" disabled>
            {tr("Tháng")}
          </option>
        )}
        {Array.from({ length: 12 }, (_, i) =>
          String(i + 1).padStart(2, "0"),
        ).map((item) => {
          const period = `${year || firstYear}-${item}`;
          return (
            <option
              key={item}
              value={Number(item)}
              disabled={period < min || period > max || monthDisabled?.(period)}
            >
              {locale === "vi"
                ? `${tr("Tháng")} ${Number(item)}`
                : new Intl.DateTimeFormat("en-GB", {
                    // The one-line viewer keeps "Sep" beside the year.
                    month: stepper ? "short" : "long",
                    timeZone: "UTC",
                  }).format(new Date(Date.UTC(2020, Number(item) - 1, 1)))}
            </option>
          );
        })}
      </select>
    </label>
  );
  return (
    <div
      className={`month-year-field${stepper ? " is-stepper" : ""}`}
      role="group"
      aria-label={label ?? tr("Chọn tháng và năm")}
    >
      {label && (
        <div
          className={`month-year-legend${labelAccessory ? " has-accessory" : ""}`}
        >
          <span>
            {label}
            {required && (
              <span className="required-mark" aria-hidden="true">
                *
              </span>
            )}
          </span>
          {labelAccessory}
        </div>
      )}
      <div className="month-year-controls">
        {stepper && step(-1)}
        {stepper ? (
          <>
            {monthField}
            {yearField}
          </>
        ) : (
          <>
            {yearField}
            {monthField}
          </>
        )}
        {stepper && step(1)}
      </div>
      {name && (
        <input type="hidden" name={name} value={value} disabled={disabled} />
      )}
      {children}
    </div>
  );
}
