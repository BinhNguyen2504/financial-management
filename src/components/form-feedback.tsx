"use client";
import { useI18n } from "@/i18n/provider";

import type { Locale } from "@/i18n/locale";
import { translator } from "@/i18n/translate";
import { AlertCircle } from "lucide-react";

export type FieldErrors = Record<string, string>;
function revealField(target?: HTMLElement | null) {
  target
    ?.closest<HTMLDetailsElement>("details:not([open])")
    ?.setAttribute("open", "");
}
export function focusFirstInvalid(
  scope: HTMLElement | null,
  fallback?: HTMLElement | null,
) {
  requestAnimationFrame(() => {
    const input = scope?.querySelector<HTMLElement>('[aria-invalid="true"]');
    const target = input ?? fallback;
    // A field inside a closed disclosure cannot take focus until it is shown.
    revealField(target);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "center" });
  });
}
export function nativeErrors(
  form: HTMLFormElement,
  locale: Locale = "vi",
): FieldErrors {
  const errors: FieldErrors = {};
  for (const input of Array.from(form.elements)) {
    if (
      !(
        input instanceof HTMLInputElement ||
        input instanceof HTMLSelectElement ||
        input instanceof HTMLTextAreaElement
      ) ||
      input.disabled ||
      !input.willValidate
    )
      continue;
    if (!input.validity.valid) {
      const label =
        input.getAttribute("aria-label") ||
        input.labels?.[0]?.textContent?.trim() ||
        "Thông tin";
      const message = input.validity.valueMissing
        ? "Vui lòng nhập hoặc chọn thông tin bắt buộc."
        : input.validity.typeMismatch
          ? "Nhập đúng định dạng, ví dụ binh@example.com cho email."
          : input.validity.rangeUnderflow && input instanceof HTMLInputElement
            ? `Giá trị phải từ ${input.min} trở lên.`
            : input.validity.rangeOverflow && input instanceof HTMLInputElement
              ? `Giá trị không được vượt ${input.max}.`
              : "Giá trị chưa đúng định dạng. Kiểm tra hướng dẫn bên dưới.";
      errors[input.name || input.id] =
        `${label}: ${translator(locale)(message)}`;
    }
  }
  return errors;
}
export function FormErrorSummary({
  errors,
  prefix,
}: {
  errors: FieldErrors;
  prefix: string;
}) {
  const { t: tr } = useI18n();

  const entries = Object.entries(errors).filter(([, message]) => !!message);
  if (!entries.length) return null;
  return (
    <div className="form-error-summary" role="alert" tabIndex={-1}>
      <strong>
        <AlertCircle size={18} aria-hidden="true" />
        {tr("Kiểm tra thông tin được đánh dấu")}
      </strong>
      <ul>
        {entries.map(([key, message]) => (
          <li key={key}>
            <a
              href={`#${prefix}${key}`}
              onClick={(event) => {
                event.preventDefault();
                const target = document.getElementById(`${prefix}${key}`);
                revealField(target);
                target?.focus({ preventScroll: true });
                target?.scrollIntoView({ block: "center" });
              }}
            >
              {tr(message)}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
