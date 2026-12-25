"use client";
import type { ReactNode } from "react";
import { useI18n } from "@/i18n/provider";
import { ModuleIcon } from "./module-icon";

/** What can be recorded today, the most frequent first. */
const records = [
  {
    kind: "spend",
    icon: "budgets",
    title: "Vừa chi",
    hint: "Trừ số tiền vừa chi khỏi một hũ.",
  },
  {
    kind: "income",
    icon: "income",
    title: "Vừa nhận tiền",
    hint: "Ghi lương hoặc một khoản thu khác.",
  },
  {
    kind: "deposit",
    icon: "savings",
    title: "Để dành",
    hint: "Ghi tiền vừa cất vào khoản tiết kiệm.",
  },
] as const;
export type RecordKind = (typeof records)[number]["kind"];

/** What "Ghi" adds to a form that also opens on its own page. */
export interface RecordFrame {
  kind: RecordKind;
  /** Sits above the fields. `leave` asks before a typed value is lost. */
  header: (leave: (next: () => void) => void, disabled: boolean) => ReactNode;
}

export const recordTitle = (kind: RecordKind) =>
  records.find((item) => item.kind === kind)!.title;

export function RecordChoices({
  onChoose,
}: {
  onChoose: (kind: RecordKind) => void;
}) {
  const { t: tr } = useI18n();
  return (
    <ul className="sheet-choices">
      {records.map((item) => (
        <li key={item.kind}>
          <button type="button" onClick={() => onChoose(item.kind)}>
            <span className="sheet-icon">
              <ModuleIcon name={item.icon} size={22} />
            </span>
            <span>
              <strong>{tr(item.title)}</strong>
              <small>{tr(item.hint)}</small>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** The same choice at the top of an open form. */
export function RecordKinds({
  current,
  disabled,
  onChoose,
}: {
  current: RecordKind;
  disabled?: boolean;
  onChoose: (kind: RecordKind) => void;
}) {
  const { t: tr } = useI18n();
  return (
    <nav className="record-kinds" aria-label={tr("Bạn muốn ghi gì?")}>
      {records.map(({ kind, title }) =>
        kind === current ? (
          <span key={kind} aria-current="true">
            {tr(title)}
          </span>
        ) : (
          <button
            type="button"
            key={kind}
            disabled={disabled}
            onClick={() => onChoose(kind)}
          >
            {tr(title)}
          </button>
        ),
      )}
    </nav>
  );
}
