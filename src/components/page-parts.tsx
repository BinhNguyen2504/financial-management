import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import "./page-parts.css";

/** The figures behind the main number: what it is, a plain word, how much. */
export function FigureRows({
  rows,
}: {
  rows: { label: string; note?: string; value: ReactNode }[];
}) {
  return (
    <dl className="figure-rows">
      {rows.map(({ label, note, value }) => (
        <div key={label}>
          <dt>
            {label}
            {note && <small>{note}</small>}
          </dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** One card of rows. `help` is a round "?" beside the title. */
export function PageCard({
  title,
  help,
  tools,
  className = "",
  children,
}: {
  title: string;
  help?: ReactNode;
  tools?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`page-card ${className}`.trim()}>
      <header>
        <h2>{title}</h2>
        {help}
        {tools}
      </header>
      {children}
    </section>
  );
}

export type RowTone = "warm" | "info" | "quiet";

/** Decoration at the start of a row; the words beside it say the same. */
export function RowIcon({
  tone,
  children,
}: {
  tone?: RowTone;
  children: ReactNode;
}) {
  return (
    <span className="page-row-icon" data-tone={tone} aria-hidden="true">
      {children}
    </span>
  );
}

/** Opens the row it stands in: the whole row answers, the name says which. */
export function RowOpen({
  label,
  onClick,
}: {
  label: string;
  onClick(): void;
}) {
  return (
    <button
      type="button"
      className="page-row-open"
      aria-label={label}
      onClick={onClick}
    >
      <ChevronRight size={20} aria-hidden="true" />
    </button>
  );
}
