"use client";
import type { ReactNode } from "react";
import { JarVessel } from "@/components/jar-vessel";
import { useMoney } from "@/components/privacy";
import { jarLevel, moneyLeft, needsAttention } from "@/domain/expenses/balance";
import { jarEmoji } from "@/domain/expenses/emoji";
import type { ExpenseRow } from "@/domain/expenses/types";
import { useI18n } from "@/i18n/provider";
import { JarProgress } from "./jar-progress";
import { canMarkFunded, isFunded } from "./use-funded-toggle";

/** More jars than this with nothing to do today can be folded away. */
const FOLD_AFTER = 6;

/**
 * Phone list: one short row per jar. Tapping it opens the jar with every figure
 * and action; only the action that fits the jar right now stays on the row.
 */
export function JarCards({
  rows,
  grouped,
  balancePending,
  rowClass,
  action,
  onOpen,
}: {
  rows: ExpenseRow[];
  /** The user's own sort order wins over "needs attention first". */
  grouped: boolean;
  balancePending: (row: ExpenseRow) => boolean;
  rowClass: (row: ExpenseRow) => string;
  action: (row: ExpenseRow) => ReactNode;
  onOpen: (row: ExpenseRow) => void;
}) {
  const { t: tr } = useI18n("expenses");
  const money = useMoney();
  const attention = grouped
    ? rows.filter((row) => needsAttention(row, balancePending(row)))
    : [];
  const rest = rows.filter((row) => !attention.includes(row));
  const card = (row: ExpenseRow) => {
    const pending = balancePending(row);
    const waiting = canMarkFunded(row) && !isFunded(row);
    return (
      <li key={row.jarId} className={`expense-jar-card ${rowClass(row)}`}>
        {/* Named by the jar like the desktop link; the figures are its description. */}
        <button
          type="button"
          className="expense-jar-open"
          aria-label={row.name}
          aria-describedby={`jar-${row.jarId}-figures`}
          onClick={() => onOpen(row)}
        >
          <JarVessel
            size="large"
            level={jarLevel(moneyLeft(row, pending), row)}
            low={needsAttention(row, pending)}
          >
            {jarEmoji(row.name, row.kind, row.emoji)}
          </JarVessel>
          <span className="expense-jar-text" id={`jar-${row.jarId}-figures`}>
            <strong>{row.name}</strong>
            <span className="expense-jar-left">
              <strong>{money(moneyLeft(row, pending))}</strong>{" "}
              <span>
                {row.status === "planned"
                  ? tr("dự kiến")
                  : row.kind === "accumulation"
                    ? tr("để dành")
                    : tr("còn lại")}
              </span>
            </span>
            {BigInt(row.over) > 0n && !pending && (
              <span className="expense-over">
                {tr("Vượt")} {money(row.over)}
              </span>
            )}
            {waiting ? (
              <span className="jar-growth">{tr("Chưa bỏ tiền tháng này")}</span>
            ) : !row.active ? (
              <span className="jar-growth">{tr("Đã ngừng")}</span>
            ) : (
              // "để dành" beside the amount already says what a savings jar is.
              row.kind !== "accumulation" && (
                <JarProgress row={row} pending={pending} />
              )
            )}
          </span>
        </button>
        {action(row)}
      </li>
    );
  };
  // Every jar is one tap from recording a spend, so the list starts open; a
  // long one can still be folded to see only the jars that need something.
  const foldable = attention.length > 0 && rest.length > FOLD_AFTER;
  return (
    <div className="expense-mobile-cards">
      {attention.length > 0 && (
        <>
          <h3>{tr("Cần để ý")}</h3>
          <ul>{attention.map(card)}</ul>
          {rest.length > 0 && !foldable && <h3>{tr("Các hũ khác")}</h3>}
        </>
      )}
      {foldable ? (
        <details className="expense-jar-rest" open>
          <summary>
            <span>{tr("Các hũ khác ({0})", { 0: rest.length })}</span>
          </summary>
          <ul>{rest.map(card)}</ul>
        </details>
      ) : (
        rest.length > 0 && <ul>{rest.map(card)}</ul>
      )}
    </div>
  );
}
