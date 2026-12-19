"use client";
import { TrendingDown, TrendingUp } from "lucide-react";
import { useMoney, useMoneyHidden } from "@/components/privacy";
import { useI18n } from "@/i18n/provider";
import "./profit-loss.css";

/**
 * A gain or a loss said in words, with a sign, an arrow and a colour, so it
 * never depends on colour alone: "Lãi +1.000.000 ₫ (6,66%)".
 */
export function ProfitLoss({
  value,
  percent,
  missing,
}: {
  value: string | null;
  /** Already formatted, e.g. "6,66%". */
  percent?: string;
  /** What to say while a price is missing. */
  missing: string;
}) {
  const { t: tr } = useI18n(),
    money = useMoney(),
    hidden = useMoneyHidden();
  if (value === null) return <span>{missing}</span>;
  const n = BigInt(value);
  const tone = n > 0n ? "gain" : n < 0n ? "loss" : "even";
  const amount = money((n < 0n ? -n : n).toString());
  const Icon = n > 0n ? TrendingUp : n < 0n ? TrendingDown : null;
  return (
    <span className={`profit-loss is-${tone}`}>
      {Icon && <Icon size={16} aria-hidden="true" />}
      {/* Word and amount wrap as wholes, so a narrow card never splits "₫". */}
      <span>
        {tone === "gain"
          ? tr("Lãi")
          : tone === "loss"
            ? tr("Lỗ")
            : tr("Hòa vốn")}
      </span>{" "}
      <span>
        {hidden
          ? amount
          : `${tone === "gain" ? "+" : tone === "loss" ? "−" : ""}${amount}`}
      </span>
      {percent && !hidden && tone !== "even" && <small> ({percent})</small>}
    </span>
  );
}
