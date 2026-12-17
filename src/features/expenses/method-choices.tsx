"use client";
import { useI18n } from "@/i18n/provider";

import type { Label } from "@/domain/expenses/types";
import { Plus } from "lucide-react";
import { LabelVisual } from "./label-visual";

/** Ready-made places to keep money, offered until the user adds a method of their own. */
const starterMethods = ["Tiền mặt", "Ngân hàng", "Ví điện tử"];

export interface MethodChoice {
  name: string;
  /** Not in the classification list yet: saved together with the jar. */
  isNew: boolean;
}

/**
 * The starter choices, or null once the list holds any other method: from then
 * on the user's own list is the only source.
 */
export function methodChoices(
  labels: Label[],
  translate: (name: string) => string,
): MethodChoice[] | null {
  const methods = labels.filter((label) => label.kind === "method");
  const choices = starterMethods.map((name) => translate(name));
  if (methods.some((label) => !choices.includes(label.name))) return null;
  return choices.map((name) => ({
    name,
    isNew: !methods.some((label) => label.name === name),
  }));
}

export function MethodChoices({
  choices,
  labels,
  value,
  onChange,
  onAdd,
  error,
}: {
  choices: MethodChoice[];
  labels: Label[];
  value: string;
  onChange(value: string): void;
  onAdd(): void;
  error?: string;
}) {
  const { t: tr } = useI18n("expenses");
  const id = "expense-field-method";
  return (
    <div className="method-choices-field">
      <span id={`${id}-label`} className="method-choices-label">
        {tr("Phương thức")}
        <span className="required-mark" aria-hidden="true">
          *
        </span>
      </span>
      <small id={`${id}-hint`} className="expense-muted">
        {tr("Tiền của hũ này đang để ở đâu?")}
      </small>
      <div
        id={id}
        role="radiogroup"
        tabIndex={-1}
        className="method-choices"
        aria-labelledby={`${id}-label`}
        aria-required="true"
        aria-invalid={!!error}
        aria-describedby={`${id}-hint${error ? ` ${id}-error` : ""}`}
      >
        {choices.map((choice) => (
          <label key={choice.name}>
            <input
              type="radio"
              name="method"
              value={choice.name}
              checked={value === choice.name}
              onChange={() => onChange(choice.name)}
            />
            <LabelVisual
              name={choice.name}
              label={labels.find(
                (label) =>
                  label.kind === "method" && label.name === choice.name,
              )}
            />
            {choice.name}
          </label>
        ))}
      </div>
      <button type="button" className="method-choices-add" onClick={onAdd}>
        <Plus size={16} aria-hidden="true" />
        {tr("Nơi khác")}
      </button>
      {error && (
        <small className="field-error" id={`${id}-error`}>
          {tr(error)}
        </small>
      )}
    </div>
  );
}
