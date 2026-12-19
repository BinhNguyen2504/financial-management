"use client";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { useState } from "react";
import { useMoney, useMoneyHidden } from "@/components/privacy";
import { formatDate } from "@/i18n/format";
import type { Locale } from "@/i18n/locale";
import { useI18n } from "@/i18n/provider";
import {
  valueHistory,
  type ValueHistoryRow,
} from "@/domain/shared/value-history";
import "./value-history.css";

const RECENT = 10;

/** "313" basis points → "3,13%" (vi) / "3.13%" (en), without a sign. */
export function basisPointsLabel(value: string, locale: Locale) {
  const n = BigInt(value);
  const abs = n < 0n ? -n : n;
  const whole = (abs / 100n).toString();
  const fraction = (abs % 100n).toString().padStart(2, "0");
  return `${whole}${locale === "vi" ? "," : "."}${fraction}%`;
}

/**
 * A rise or a fall said in words, with an arrow and a sign besides the colour:
 * "Tăng +600.000 ₫ (3,33%)". Privacy Mode keeps the word, hides the rest.
 */
export function ValueChange({
  value,
  basisPoints,
}: {
  value: string;
  basisPoints?: string;
}) {
  const { t: tr, locale } = useI18n();
  const money = useMoney(),
    hidden = useMoneyHidden();
  const n = BigInt(value);
  const tone = n > 0n ? "up" : n < 0n ? "down" : "even";
  const Icon = n > 0n ? ArrowUpRight : n < 0n ? ArrowDownRight : Minus;
  const amount = money((n < 0n ? -n : n).toString());
  return (
    <span className={`value-history-change is-${tone}`}>
      <Icon size={15} aria-hidden="true" />
      <span>
        {tone === "up"
          ? tr("Tăng")
          : tone === "down"
            ? tr("Giảm")
            : tr("Không đổi")}
      </span>
      {tone !== "even" && (
        <>
          {" "}
          <span>
            {hidden ? amount : `${tone === "up" ? "+" : "−"}${amount}`}
          </span>
          {basisPoints !== undefined && !hidden && (
            <small> ({basisPointsLabel(basisPoints, locale)})</small>
          )}
        </>
      )}
    </span>
  );
}

/** Evenly spaced by date, scaled to the series' own range. */
function sparkPoints(rows: ValueHistoryRow[], width: number, height: number) {
  const times = rows.map((r) => Date.parse(`${r.date}T00:00:00Z`));
  const values = rows.map((r) => BigInt(r.value));
  const minT = Math.min(...times),
    maxT = Math.max(...times);
  let minV = values[0],
    maxV = values[0];
  for (const v of values) {
    if (v < minV) minV = v;
    if (v > maxV) maxV = v;
  }
  const spanV = maxV - minV;
  const pad = 6;
  return rows.map((_, i) => {
    const x =
      maxT === minT
        ? rows.length === 1
          ? width / 2
          : pad + ((width - 2 * pad) * i) / (rows.length - 1)
        : pad + ((width - 2 * pad) * (times[i] - minT)) / (maxT - minT);
    // Scale in BigInt to permille first; only the drawing position is a float.
    const permille =
      spanV === 0n ? 500 : Number(((values[i] - minV) * 1000n) / spanV);
    const y = height - pad - ((height - 2 * pad) * permille) / 1000;
    return { x, y };
  });
}

export function ValueHistory<Source extends string>({
  rows,
  sourceLabel,
  valueLabel,
  unit,
  label,
  empty,
  showOverall = false,
}: {
  rows: ValueHistoryRow<Source>[];
  sourceLabel: (source: Source) => string;
  /** Column meaning, e.g. "Giá bán lại / chỉ" or "Giá trị". */
  valueLabel: string;
  /** Suffix after each value, e.g. "/ chỉ". */
  unit?: string;
  /** Accessible name of the list. */
  label: string;
  empty: string;
  /** Show first → latest change; only for series where every step is a price move. */
  showOverall?: boolean;
}) {
  const { t: tr, locale } = useI18n();
  const money = useMoney(),
    hidden = useMoneyHidden();
  const [all, setAll] = useState(false);
  if (!rows.length) return <p className="value-history-empty">{empty}</p>;
  const newestFirst = [...rows].reverse();
  const shown = all ? newestFirst : newestFirst.slice(0, RECENT);
  const first = rows[0],
    last = rows.at(-1)!;
  const width = 320,
    height = 72;
  const points = sparkPoints(rows, width, height);
  const overall = BigInt(last.value) - BigInt(first.value);
  // Same rounding as each row: compare the first and latest point directly.
  const overallBasis = valueHistory([
    { ...first, comparable: true },
    { ...last, comparable: true },
  ])[1].changeBasisPoints;

  function change(row: ValueHistoryRow<Source>) {
    if (row.change === null) return null;
    return (
      <ValueChange
        value={row.change}
        basisPoints={row.changeBasisPoints ?? undefined}
      />
    );
  }

  return (
    <div className="value-history">
      {rows.length > 1 && (
        <figure className="value-history-chart">
          <div className="value-history-plot">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              preserveAspectRatio="none"
              role="img"
              aria-label={tr("Xu hướng {0} lần ghi, từ {1} đến {2}", {
                0: String(rows.length),
                1: formatDate(first.date, locale),
                2: formatDate(last.date, locale),
              })}
            >
              {points.slice(1).map((p, i) => (
                <line
                  key={rows[i + 1].id}
                  x1={points[i].x}
                  y1={points[i].y}
                  x2={p.x}
                  y2={p.y}
                  className={
                    rows[i + 1].comparable === false ? "is-flow" : undefined
                  }
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
            {points.map((p, i) => (
              <span
                key={rows[i].id}
                className={`value-history-dot${i === points.length - 1 ? " is-latest" : ""}${rows[i].comparable === false ? " is-flow" : ""}`}
                style={{
                  left: `${(p.x / width) * 100}%`,
                  top: `${(p.y / height) * 100}%`,
                }}
                aria-hidden="true"
              />
            ))}
          </div>
          <figcaption>
            <span className="value-history-range">
              <span>{formatDate(first.date, locale)}</span>
              <span>{formatDate(last.date, locale)}</span>
            </span>
            {showOverall && overall !== 0n && (
              <strong
                className={`value-history-change is-${overall > 0n ? "up" : "down"}`}
              >
                {tr("Từ lần đầu")}:{" "}
                {hidden
                  ? money((overall < 0n ? -overall : overall).toString())
                  : `${overall > 0n ? "+" : "−"}${money((overall < 0n ? -overall : overall).toString())}`}
                {overallBasis !== null && !hidden && (
                  <small> ({basisPointsLabel(overallBasis, locale)})</small>
                )}
              </strong>
            )}
            {rows.some((row) => row.comparable === false) && (
              <span>
                {tr(
                  "Nét đứt: giá trị đổi vì tiền vào/ra (mua thêm, bán bớt), không phải tăng/giảm giá.",
                )}
              </span>
            )}
          </figcaption>
        </figure>
      )}
      <ol className="value-history-list" aria-label={label}>
        {shown.map((row) => (
          <li key={row.id}>
            <div className="value-history-when">
              <time dateTime={row.date}>{formatDate(row.date, locale)}</time>
              <span>{sourceLabel(row.source)}</span>
            </div>
            <div className="value-history-value">
              <strong>
                <span className="sr-only">{valueLabel}: </span>
                {money(row.value)}
                {unit ? ` ${unit}` : ""}
              </strong>
              {change(row)}
            </div>
          </li>
        ))}
      </ol>
      {rows.length > RECENT && (
        <button
          type="button"
          className="expense-secondary value-history-more"
          aria-expanded={all}
          onClick={() => setAll((value) => !value)}
        >
          {all
            ? tr("Chỉ xem {0} lần gần nhất", { 0: String(RECENT) })
            : tr("Xem tất cả {0} lần", { 0: String(rows.length) })}
        </button>
      )}
    </div>
  );
}
