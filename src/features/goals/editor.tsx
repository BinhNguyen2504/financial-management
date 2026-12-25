"use client";
import { useRef, useState } from "react";
import { Modal } from "@/components/modal";
import { PrivacyReveal, PrivacyScope } from "@/components/privacy";
import {
  sentAmount,
  useKeepUnconfirmed,
  useSaveOutcome,
} from "@/components/unconfirmed-save";
import { notSent, wasRefused } from "@/lib/save-outcome";
import { useI18n } from "@/i18n/provider";
import { userFacingError } from "@/i18n/user-facing-errors";
import { fieldErrorsFromIssues } from "@/lib/field-errors";
import {
  actionSchema,
  type GoalAction,
  type GoalCommand,
} from "@/domain/goals/schema";
import { type GoalView } from "@/domain/goals/engine";
import type { GoalCommandResult } from "@/application/goals";
import { GoalAPIError, goalsJSON } from "./api";
import { statusNames } from "./editor-config";
import { GoalFields } from "./editor-fields";
import { GoalPreview } from "./editor-preview";

export function GoalEditor(props: {
  initial: GoalAction;
  view: GoalView;
  onClose(): void;
  onSaved(view?: GoalView): void;
  onReload(): Promise<GoalView>;
  onAuthLost(): void;
}) {
  return (
    <PrivacyScope>
      <Editor {...props} />
    </PrivacyScope>
  );
}
function Editor({
  initial,
  view,
  onClose,
  onSaved,
  onReload,
  onAuthLost,
}: Parameters<typeof GoalEditor>[0]) {
  const { t: tr } = useI18n("goals");
  const [action, setAction] = useState(initial),
    [preview, setPreview] = useState<GoalCommandResult | null>(null),
    [command, setCommand] = useState<GoalCommand | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [fields, setFields] = useState<Record<string, string>>({}),
    [discard, setDiscard] = useState(false),
    [needsReload, setNeedsReload] = useState(false);
  const { setOffline, uncertain, setUncertain, notice } = useSaveOutcome();
  const keepUnconfirmed = useKeepUnconfirmed();
  const generation = useRef(view.dataGeneration ?? 0);
  const errorRef = useRef<HTMLDivElement>(null),
    dirty = JSON.stringify(action) !== JSON.stringify(initial);
  function change(next: GoalAction) {
    setAction(next);
    setPreview(null);
    setCommand(null);
    setFields({});
    setError("");
  }
  const send = (sent: GoalCommand) =>
    goalsJSON<{ view?: GoalView }>(
      "/commands?return=view",
      sent,
      generation.current,
    );
  function close() {
    if (busy) return;
    if (uncertain && command) {
      keepUnconfirmed(() => send(command), {
        what: tr(title),
        amount: sentAmount(command),
      });
      onClose();
      return;
    }
    if (
      dirty ||
      preview ||
      document
        .getElementById("goal-editor")
        ?.querySelector("[data-number-invalid=true]")
    )
      setDiscard(true);
    else onClose();
  }
  // A new goal or a new order moves no money, so there is nothing to compare.
  const direct =
    action.type === "reorder" ||
    (action.type === "saveGoal" &&
      !view.book?.goals.some((g) => g.id === action.goal.id));
  async function submit(confirmed = false) {
    const save = confirmed || direct;
    // An empty planned contribution means none.
    const parsed = actionSchema.safeParse(
      action.type === "saveGoal" && !action.goal.monthly.trim()
        ? { ...action, goal: { ...action.goal, monthly: "0" } }
        : action,
    );
    if (!parsed.success) {
      setFields(fieldErrorsFromIssues(parsed.error.issues, true));
      setError(tr("Kiểm tra các trường được đánh dấu."));
      requestAnimationFrame(() => {
        errorRef.current?.focus({ preventScroll: true });
        errorRef.current?.scrollIntoView({ block: "nearest" });
      });
      return;
    }
    setBusy(true);
    setError("");
    setOffline(false);
    // An unconfirmed save must be retried with exactly the same request.
    const payload =
      save && command
        ? command
        : {
            id: crypto.randomUUID(),
            expectedVersion: view.book?.version ?? 0,
            expectedSources: view.sources.versions,
            action: parsed.data,
          };
    if (save) setCommand(payload);
    try {
      if (save) {
        const result = await send(payload);
        onSaved(result.view);
      } else {
        const next = await goalsJSON<GoalCommandResult>(
          "/preview",
          payload,
          generation.current,
        );
        setPreview(next);
        setCommand(payload);
      }
    } catch (e) {
      if (e instanceof GoalAPIError && e.status === 401) {
        onAuthLost();
        return;
      }
      if (notSent(e)) {
        setOffline(true);
        return;
      }
      if (
        save &&
        (!(e instanceof GoalAPIError) ||
          e.status === 0 ||
          e.status >= 500 ||
          e.code === "INVALID_RESPONSE")
      ) {
        setUncertain(true);
        return;
      }
      // A clear refusal also answers an earlier attempt that got no reply.
      if (wasRefused(e)) setUncertain(false);
      setError(
        tr(
          userFacingError(
            e instanceof Error
              ? e.message
              : "Chưa thể hoàn tất thao tác. Hãy thử lại.",
            e instanceof GoalAPIError ? e.code : undefined,
          ),
        ),
      );
      if (e instanceof GoalAPIError) {
        setFields(e.fieldErrors ?? {});
        if (e.status === 409) {
          setPreview(null);
          setCommand(null);
          setNeedsReload(true);
        }
      }
      requestAnimationFrame(() => {
        errorRef.current?.focus({ preventScroll: true });
        errorRef.current?.scrollIntoView({ block: "nearest" });
      });
    } finally {
      setBusy(false);
    }
  }
  const input = action.type === "saveGoal" ? action.goal : null,
    existing = input ? view.book?.goals.find((g) => g.id === input.id) : null;
  const title = input
    ? existing
      ? "Điều chỉnh mục tiêu"
      : "Tạo mục tiêu"
    : action.type === "setStatus"
      ? statusNames[action.status]
      : action.type === "reorder"
        ? "Đổi thứ tự ưu tiên"
        : action.type === "reviseTransaction"
          ? action.replacement
            ? "Sửa giao dịch"
            : "Hủy giao dịch"
          : "Ghi giao dịch";
  const currentOrder = [...(view.book?.goals ?? [])]
    .sort((a, b) => a.rank - b.rank)
    .map((g) => g.id);
  const unchangedOrder =
    action.type === "reorder" &&
    action.ids.length === currentOrder.length &&
    action.ids.every((id, index) => id === currentOrder[index]);
  const invalidOrder =
    action.type === "reorder" &&
    (action.ids.length !== currentOrder.length ||
      currentOrder.some((id) => !action.ids.includes(id)));
  const footer = (
    <>
      <button className="expense-secondary" onClick={close} disabled={busy}>
        {uncertain ? tr("Kiểm tra sau") : tr("Hủy")}
      </button>
      {preview ? (
        <>
          <button
            className="expense-secondary"
            disabled={busy || uncertain}
            onClick={() => {
              setPreview(null);
              setCommand(null);
            }}
          >
            {tr("Quay lại")}
          </button>
          <button
            className="expense-primary"
            disabled={busy}
            onClick={() => void submit(true)}
          >
            {tr(busy ? "Đang lưu…" : "Xác nhận lưu")}
          </button>
        </>
      ) : (
        <button
          type="submit"
          form="goal-editor"
          className="expense-primary"
          disabled={busy || needsReload || unchangedOrder || invalidOrder}
        >
          {tr(
            direct
              ? busy
                ? "Đang lưu…"
                : uncertain
                  ? "Xác nhận lưu"
                  : "Lưu"
              : busy
                ? "Đang tải…"
                : "Xem trước thay đổi",
          )}
        </button>
      )}
    </>
  );
  return (
    <>
      <Modal
        title={tr(title)}
        onClose={close}
        busy={busy}
        notice={notice}
        footer={footer}
      >
        <div className="dialog-content-stack goal-editor-shell">
          <PrivacyReveal />
          {error && (
            <div
              ref={errorRef}
              tabIndex={-1}
              role="alert"
              className="expense-error action-message"
            >
              <p>{error}</p>
              {Object.entries(fields).map(([key, message]) => (
                <p key={key}>
                  <a
                    href={`#goal-field-${key.replaceAll(".", "-")}`}
                    onClick={(event) => {
                      event.preventDefault();
                      const control = document.getElementById(
                        `goal-field-${key.replaceAll(".", "-")}`,
                      );
                      if (control) {
                        event.preventDefault();
                        control.focus({ preventScroll: true });
                        control.scrollIntoView({ block: "center" });
                      }
                    }}
                  >
                    {tr(message)}
                  </a>
                </p>
              ))}
              {needsReload && (
                <button
                  className="expense-secondary"
                  onClick={() => {
                    setBusy(true);
                    void onReload()
                      .then(() => {
                        setNeedsReload(false);
                        setError("");
                      })
                      .catch(() => {})
                      .finally(() => setBusy(false));
                  }}
                >
                  {tr("Tải dữ liệu mới")}
                </button>
              )}
            </div>
          )}
          {preview ? (
            <GoalPreview
              action={action}
              view={view}
              preview={preview}
              title={title}
            />
          ) : (
            <GoalFields
              action={action}
              view={view}
              fields={fields}
              change={change}
              onSubmit={() => void submit()}
              busy={busy || uncertain}
            />
          )}
        </div>
      </Modal>
      {discard && (
        <Modal
          title={tr("Bỏ thay đổi?")}
          size="confirm"
          onClose={() => setDiscard(false)}
          footer={
            <>
              <button
                className="expense-secondary"
                onClick={() => setDiscard(false)}
              >
                {tr("Tiếp tục nhập")}
              </button>
              <button
                className="expense-primary expense-danger"
                onClick={onClose}
              >
                {tr("Bỏ thay đổi")}
              </button>
            </>
          }
        >
          <p>{tr("Nội dung chưa lưu sẽ bị bỏ.")}</p>
        </Modal>
      )}
    </>
  );
}
