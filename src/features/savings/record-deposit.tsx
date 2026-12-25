"use client";
import { useState } from "react";
import type { RecordFrame } from "@/components/record-choices";
import type { SavingsView } from "@/domain/savings/types";
import { savingsJSON } from "./api";
import { SavingsEditor } from "./editor";
import { defaultTransactionKinds, type EditorMode } from "./editor-config";

/** Taking money out, moving it and gold stay on the Savings page. */
function depositMode(view: SavingsView): EditorMode {
  if (!view.book?.categories.length) return { type: "create" };
  const open = view.state.positions.filter(
    (item) => item.active && item.kind !== "gold",
  );
  const first = open.find((item) => item.kind === "cash") ?? open[0];
  if (!first) return { type: "transaction" };
  return {
    type: "transaction",
    categoryId: first.id,
    kind: defaultTransactionKinds[first.kind],
    addsTo: open.map((item) => item.id),
  };
}

/** "Để dành" in "Ghi": the savings form, for adding money only. */
export function RecordDeposit({
  view: initialView,
  frame,
  onClose,
  onSaved,
}: {
  view: SavingsView;
  frame: RecordFrame;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [view, setView] = useState(initialView);
  const [mode] = useState(() => depositMode(initialView));
  return (
    <SavingsEditor
      frame={frame}
      mode={mode}
      view={view}
      month={view.today.slice(0, 7)}
      onClose={onClose}
      onSaved={onSaved}
      onReload={async () => setView(await savingsJSON<SavingsView>(""))}
    />
  );
}
