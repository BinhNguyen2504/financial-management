"use client";
import "./figure-reason.css";
import Link from "next/link";
import type { ReactNode } from "react";
import { AnimatedDetails } from "@/components/animated-details";
import { useMoney } from "@/components/privacy";
import { useI18n } from "@/i18n/provider";

export type ReasonLine = {
  label: string;
  value: string;
  /** Taken off the sum instead of added to it. */
  minus?: boolean;
  /** Where this line can be checked or corrected. */
  href?: string;
};

/**
 * Shows how a main number comes about. The lines must add up to `total`, so
 * they never disagree with the number they explain.
 */
export function FigureReason({
  lines,
  total,
  notes = [],
}: {
  lines: ReasonLine[];
  total: Pick<ReasonLine, "label" | "value">;
  notes?: ReactNode[];
}) {
  const { t } = useI18n();
  const money = useMoney();
  return (
    <AnimatedDetails className="figure-reason">
      <summary>{t("Vì sao ra số này?")}</summary>
      <div>
        <dl>
          {lines.map(({ label, value, minus, href }, index) => (
            <div key={label}>
              <dt>{href ? <Link href={href}>{label}</Link> : label}</dt>
              <dd>
                {minus ? "− " : index > 0 ? "+ " : ""}
                {money(value)}
              </dd>
            </div>
          ))}
          <div className="figure-reason-total">
            <dt>{total.label}</dt>
            <dd>= {money(total.value)}</dd>
          </div>
        </dl>
        {notes.some(Boolean) && (
          <ul>
            {notes.map((note, index) => note && <li key={index}>{note}</li>)}
          </ul>
        )}
      </div>
    </AnimatedDetails>
  );
}
