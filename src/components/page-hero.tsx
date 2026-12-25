"use client";
import type { CSSProperties, ReactNode } from "react";
import { JarVessel } from "@/components/jar-vessel";
import { ModuleIcon } from "@/components/module-icon";
import { MoneyFigure, useMoneyHidden } from "@/components/privacy";
import type { ModuleIcon as IconName } from "@/features/catalog";
import "./page-hero.css";

/** Roughly how wide the amount is, in ems, so that it fills its line and fits. */
const figureWidth = (value: string) =>
  Number(
    (
      value.length * 0.6 +
      Math.floor((value.length - 1) / 3) * 0.25 +
      0.7
    ).toFixed(2),
  );

/** An amount too long for one line on a phone may break; the rest never do. */
export const breaks = (value: string | null) =>
  (value !== null && value.length > 15) || undefined;

/** The one number a page is opened for, its jar, and how it comes about. */
export function PageHero({
  label,
  value,
  missing,
  level,
  icon,
  notes = [],
  reason,
  className = "",
  children,
}: {
  label: string;
  value: string | null;
  /** What to say while there is no number. */
  missing?: string;
  /** 0–100, from `jarLevel`; without it no jar is drawn. */
  level?: number;
  /** Stands where the jar would, for money that is not in a jar. */
  icon?: IconName;
  /** Short lines under the number, the most needed first. */
  notes?: ReactNode[];
  /** "Vì sao ra số này?" */
  reason?: ReactNode;
  className?: string;
  /** Further terms and figures under the number. */
  children?: ReactNode;
}) {
  const hidden = useMoneyHidden();
  return (
    <div
      className={`page-hero ${className}`.trim()}
      // From 100 million up, a phone needs the whole width.
      data-long={(!hidden && value !== null && value.length > 8) || undefined}
      style={
        {
          "--figure-em": hidden || value === null ? 5 : figureWidth(value),
        } as CSSProperties
      }
    >
      <dl>
        <div className="page-hero-main">
          <dt>{label}</dt>
          <dd
            data-breaks={breaks(value)}
            data-missing={value === null || undefined}
          >
            {value === null ? missing : <MoneyFigure value={value} />}
          </dd>
        </div>
        {children}
      </dl>
      {level !== undefined && <JarVessel size="large" level={level} />}
      {icon && (
        <span className="page-hero-icon">
          <ModuleIcon name={icon} size={30} />
        </span>
      )}
      {notes.some(Boolean) && (
        <div className="page-hero-notes">
          {notes.map((note, index) => note && <p key={index}>{note}</p>)}
        </div>
      )}
      {reason}
    </div>
  );
}
