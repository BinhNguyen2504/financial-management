"use client";
import { useState } from "react";
import type { RecordFrame } from "@/components/record-choices";
import { RecordShell } from "@/components/record-shell";
import type { IncomeRow, IncomeView } from "@/domain/income/types";
import { useI18n } from "@/i18n/provider";
import { generationOf } from "@/lib/data-generation";
import { incomeJSON } from "./api";
import { IncomeEditor } from "./editor";
import { missingIncomeRows } from "./missing-income";

/** "Vừa nhận tiền" in "Ghi": the income forms, with their source chosen here. */
export function RecordIncome({
  view: initialView,
  frame,
  onClose,
  onSaved,
  onAuthLost,
}: {
  view: IncomeView;
  frame: RecordFrame;
  onClose: () => void;
  onSaved: () => Promise<void>;
  onAuthLost: () => void;
}) {
  const { t: tr } = useI18n("income");
  const [view, setView] = useState(initialView);
  const month = view.today.slice(0, 7);
  // Fixed when the form opens, so a reload never swaps the row being filled in.
  const [sources] = useState(() => {
    const waiting = view.rows.filter(
      (row) =>
        row.month === month &&
        row.kind === "fixed" &&
        row.active &&
        row.amount === null,
    );
    const due = missingIncomeRows(waiting, view.today);
    return {
      due,
      all: [...due, ...waiting.filter((row) => !due.includes(row))],
    };
  });
  // One source is waiting: that is what arrived. With several, the person says
  // which, because a guess could put the money under the wrong name.
  const [source, setSource] = useState<IncomeRow | "oneoff" | null>(
    sources.due.length > 1 ? null : (sources.due[0] ?? "oneoff"),
  );
  const framed: RecordFrame = {
    ...frame,
    header: (leave, disabled) => (
      <>
        {frame.header(leave, disabled)}
        {sources.all.length > 0 && (
          <fieldset className="record-sources" disabled={disabled}>
            <legend>{tr("Khoản nào vừa về?")}</legend>
            {[...sources.all, "oneoff" as const].map((item) => (
              <button
                type="button"
                key={item === "oneoff" ? item : item.key}
                aria-pressed={item === source}
                onClick={() => {
                  if (item !== source) leave(() => setSource(item));
                }}
              >
                {item === "oneoff" ? tr("Khoản thu khác") : item.name}
              </button>
            ))}
          </fieldset>
        )}
      </>
    ),
  };
  if (!source) return <RecordShell frame={framed} onClose={onClose} />;
  return (
    <IncomeEditor
      key={source === "oneoff" ? source : source.key}
      frame={framed}
      mode={
        source === "oneoff"
          ? { type: "oneoff" }
          : { type: "monthly", row: source }
      }
      month={month}
      today={view.today}
      version={view.book?.version ?? 0}
      dataGeneration={generationOf(view)}
      onClose={onClose}
      onSaved={onSaved}
      onReload={async () => setView(await incomeJSON<IncomeView>(""))}
      onAuthLost={onAuthLost}
    />
  );
}
