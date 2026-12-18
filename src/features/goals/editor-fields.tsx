"use client";
import { GoalPriority } from "./priority";
import { LocalizedInput } from "@/components/localized-input";
import { MoneyHint } from "@/components/money-hint";
import { useMoney } from "@/components/privacy";
import { formatDate, formatDecimal } from "@/i18n/format";
import { useI18n } from "@/i18n/provider";
import type { Goal, GoalAction } from "@/domain/goals/schema";
import { sourceKey, type GoalView } from "@/domain/goals/engine";
import { availableShare } from "@/domain/goals/source-links";
import { purposeNames, sourceNames, kindNames } from "./editor-config";
export function GoalFields({
  action,
  view,
  fields,
  change,
  onSubmit,
  busy,
}: {
  action: GoalAction;
  view: GoalView;
  fields: Record<string, string>;
  change(action: GoalAction): void;
  onSubmit(): void;
  busy: boolean;
}) {
  const { t: tr, locale } = useI18n("goals"),
    money = useMoney();
  const input = action.type === "saveGoal" ? action.goal : null,
    existing = input ? view.book?.goals.find((g) => g.id === input.id) : null;
  const transaction =
    action.type === "postTransaction"
      ? action.transaction
      : action.type === "reviseTransaction"
        ? action.replacement
        : null;
  const updateGoal = (patch: Partial<NonNullable<typeof input>>) => {
    if (input) change({ type: "saveGoal", goal: { ...input, ...patch } });
  };
  const updateTransaction = (
    patch: Partial<NonNullable<typeof transaction>>,
  ) => {
    if (transaction)
      change(
        action.type === "postTransaction"
          ? { ...action, transaction: { ...transaction, ...patch } }
          : action.type === "reviseTransaction"
            ? { ...action, replacement: { ...transaction, ...patch } }
            : action,
      );
  };
  const errorKey = (key: string) =>
    key.replace(
      "transaction.",
      action.type === "reviseTransaction" ? "replacement." : "transaction.",
    );
  const fieldId = (key: string) =>
    `goal-field-${errorKey(key).replaceAll(".", "-")}`;
  const fieldProps = (key: string) => ({
    id: fieldId(key),
    "aria-invalid": fields[errorKey(key)] ? true : undefined,
    "aria-describedby": fields[errorKey(key)]
      ? `${fieldId(key)}-error`
      : undefined,
  });
  const moneyProps = (key: string, label: string) => ({
    ...fieldProps(key),
    "aria-label": label,
    "aria-describedby": [
      `${fieldId(key)}-hint`,
      fields[errorKey(key)] ? `${fieldId(key)}-error` : "",
    ]
      .filter(Boolean)
      .join(" "),
  });
  const moneyHint = (key: string, value: string) => (
    <MoneyHint id={`${fieldId(key)}-hint`} value={value} />
  );
  // One line of label text with its mark, above the control.
  const caption = (text: string, required: boolean) => (
    <span className="goal-label">
      {text}{" "}
      {required ? (
        <span className="required-mark" aria-hidden="true">
          *
        </span>
      ) : (
        <span className="goal-optional">{tr("(không bắt buộc)")}</span>
      )}
    </span>
  );
  // With a deadline, what a new goal needs each month to get there.
  const perMonth = (() => {
    if (!input?.deadline || existing || !/^\d+$/.test(input.target))
      return null;
    const index = (date: string) =>
      Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1;
    const months = index(input.deadline) - index(view.today) + 1;
    if (months < 1 || BigInt(input.target) <= 0n) return null;
    return (
      (BigInt(input.target) + BigInt(months) - 1n) /
      BigInt(months)
    ).toString();
  })();
  const fieldError = (key: string) =>
    fields[errorKey(key)] ? (
      <small
        id={`${fieldId(key)}-error`}
        className="expense-field-error"
        role="status"
      >
        {tr(fields[errorKey(key)])}
      </small>
    ) : null;
  return (
    <form
      inert={busy}
      data-goal-form={action.type}
      id="goal-editor"
      className="goal-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      {input && (
        <>
          <fieldset>
            <legend>{tr("Điều muốn đạt")}</legend>
            <label>
              {caption(tr("Tên mục tiêu"), true)}
              <input
                required
                maxLength={100}
                aria-label={tr("Tên mục tiêu")}
                {...fieldProps("goal.name")}
                value={input.name}
                onChange={(e) => updateGoal({ name: e.target.value })}
              />
              {fieldError("goal.name")}
            </label>
            <label>
              {tr("Loại mục tiêu")}
              <select
                aria-label={tr("Loại mục tiêu")}
                value={input.purpose}
                disabled={Boolean(existing)}
                onChange={(e) =>
                  updateGoal({
                    purpose: e.target.value as Goal["purpose"],
                    links: [],
                  })
                }
              >
                {Object.entries(purposeNames).map(([v, l]) => (
                  <option value={v} key={v}>
                    {tr(l)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {caption(tr("Số tiền đích (VND)"), true)}
              <LocalizedInput
                required
                numberKind="integer"
                inputMode="numeric"
                {...moneyProps("goal.target", tr("Số tiền đích (VND)"))}
                value={input.target}
                onValueChange={(target) => updateGoal({ target })}
              />
              {moneyHint("goal.target", input.target)}
              {fieldError("goal.target")}
            </label>
            <label>
              {caption(tr("Hạn hoàn thành"), false)}
              <LocalizedInput
                type="date"
                aria-label={tr("Hạn hoàn thành")}
                {...fieldProps("goal.deadline")}
                value={input.deadline ?? ""}
                onValueChange={(deadline) =>
                  updateGoal({ deadline: deadline || null })
                }
              />
              {fieldError("goal.deadline")}
              {perMonth && (
                <small className="goal-hint" role="status">
                  {tr("Cần góp khoảng {0} mỗi tháng để kịp hạn.", {
                    0: money(perMonth),
                  })}
                </small>
              )}
            </label>
          </fieldset>
          <fieldset>
            <legend>{tr("Cách chuẩn bị tiền")}</legend>
            <label>
              {tr("Cách ghi nhận")}
              <select
                aria-label={tr("Cách ghi nhận")}
                value={input.mode}
                disabled={Boolean(existing)}
                onChange={(e) =>
                  updateGoal({
                    mode: e.target.value as Goal["mode"],
                    links: [],
                  })
                }
              >
                <option value="ledger">{tr("Sổ góp riêng")}</option>
                <option value="linked">{tr("Liên kết dữ liệu sẵn có")}</option>
              </select>
            </label>
            <label>
              {caption(tr("Góp dự định / tháng (VND)"), false)}
              <LocalizedInput
                numberKind="integer"
                inputMode="numeric"
                {...moneyProps("goal.monthly", tr("Góp dự định / tháng (VND)"))}
                value={input.monthly}
                onValueChange={(monthly) => updateGoal({ monthly })}
              />
              {moneyHint("goal.monthly", input.monthly)}
              {fieldError("goal.monthly")}
            </label>
            {input.mode === "linked" && (
              <label>
                {tr("Tính tiến độ theo")}
                <select
                  aria-label={tr("Tính tiến độ theo")}
                  value={input.basis}
                  onChange={(e) =>
                    updateGoal({ basis: e.target.value as Goal["basis"] })
                  }
                >
                  <option value="value">{tr("Giá trị hiện tại")}</option>
                  <option value="capital">{tr("Vốn hiện còn")}</option>
                </select>
              </label>
            )}
            <label>
              {caption(tr("Ghi chú"), false)}
              <textarea
                maxLength={1000}
                aria-label={tr("Ghi chú")}
                value={input.note}
                onChange={(e) => updateGoal({ note: e.target.value })}
              />
            </label>
          </fieldset>
          {input.mode === "linked" && (
            <fieldset className="goal-wide">
              <legend>{tr("Nguồn liên kết")}</legend>
              <p>
                {tr(
                  input.purpose === "spending"
                    ? "Chia tỷ lệ cố định; số tiền thay đổi cùng nguồn. Tổng phần chia cho mục tiêu chi dùng không vượt 100% mỗi nguồn."
                    : "Cột mốc theo dõi toàn bộ nguồn đã chọn và có thể tham chiếu chung nguồn.",
                )}
              </p>
              <p>
                {tr(
                  "Mỗi khoản đầu tư gồm tài sản và toàn bộ tiền chờ. Giá trị hiện tại dùng giá trị tài sản; vốn hiện còn dùng giá vốn còn lại, đều cộng tiền chờ.",
                )}
              </p>
              {view.sources.items
                .filter(
                  (s) =>
                    (s.active ||
                      input.links.some(
                        (l) =>
                          sourceKey(l) === sourceKey(s) ||
                          (l.kind === s.kind &&
                            s.componentIds?.includes(l.sourceId)),
                      )) &&
                    (s.kind !== "funds" || input.purpose === "milestone"),
                )
                .map((s) => {
                  const selected = input.links.filter(
                    (l) =>
                      sourceKey(l) === sourceKey(s) ||
                      (l.kind === s.kind &&
                        s.componentIds?.includes(l.sourceId)),
                  );
                  const available = availableShare(
                    view.book?.goals ?? [],
                    view.sources,
                    s,
                    input.id,
                  );
                  const legacy =
                    s.scope === "portfolio" && selected.some((l) => !l.scope);
                  return (
                    <div className="goal-source" key={sourceKey(s)}>
                      <label>
                        <input
                          type="checkbox"
                          checked={selected.length > 0}
                          onChange={(e) =>
                            updateGoal({
                              links: e.target.checked
                                ? [
                                    ...input.links,
                                    {
                                      kind: s.kind,
                                      sourceId: s.sourceId,
                                      ...(s.scope ? { scope: s.scope } : {}),
                                      share:
                                        input.purpose === "milestone"
                                          ? 10000
                                          : Math.max(1, available),
                                    },
                                  ]
                                : input.links.filter(
                                    (l) => !selected.includes(l),
                                  ),
                            })
                          }
                        />
                        <span>
                          {s.name}
                          <small>
                            {tr(sourceNames[s.kind])} ·{" "}
                            {input.basis === "value" && s.value === null
                              ? "—"
                              : money(
                                  input.basis === "capital"
                                    ? s.capital
                                    : s.value!,
                                )}
                            {s.value === null && input.basis === "value"
                              ? ` · ${tr("Chưa có định giá")}`
                              : ""}
                            {s.valueDate
                              ? ` · ${formatDate(s.valueDate, locale)}`
                              : ""}
                          </small>
                          {legacy && (
                            <small>
                              {tr(
                                "Liên kết đã lưu vẫn theo từng phần. Bỏ chọn rồi chọn lại để dùng tổng khoản đầu tư; xem trước trước khi lưu.",
                              )}
                            </small>
                          )}
                        </span>
                      </label>
                      {input.purpose === "spending" && (
                        <span>
                          <small>
                            {tr("Còn khả dụng")}:{" "}
                            {formatDecimal(String(available / 100), locale)}%
                          </small>
                          {selected.map((l) => (
                            <label key={sourceKey(l)}>
                              {tr("Tỷ lệ (%)")}
                              {legacy &&
                                ` · ${tr(l.sourceId === s.sourceId ? "Tài sản đầu tư" : "Tiền chờ")}`}
                              <LocalizedInput
                                numberKind="decimal"
                                precision={2}
                                inputMode="decimal"
                                required
                                value={String(l.share / 100)}
                                onValueChange={(v) =>
                                  updateGoal({
                                    links: input.links.map((x) =>
                                      sourceKey(x) === sourceKey(l)
                                        ? {
                                            ...x,
                                            share: Math.round(Number(v) * 100),
                                          }
                                        : x,
                                    ),
                                  })
                                }
                              />
                            </label>
                          ))}
                        </span>
                      )}
                    </div>
                  );
                })}
              {!view.sources.items.length && (
                <p>
                  {tr(
                    "Chưa có nguồn. Tạo dữ liệu trong Tiết kiệm, Đầu tư hoặc Quỹ an toàn rồi tải lại.",
                  )}
                </p>
              )}
              {Object.entries(view.sources.versions)
                .filter(([, v]) => v === null)
                .map(([kind]) => (
                  <p key={kind}>
                    {tr(sourceNames[kind as keyof typeof sourceNames])}:{" "}
                    {tr("Nguồn liên kết chưa sẵn sàng.")}
                  </p>
                ))}
            </fieldset>
          )}
        </>
      )}
      {transaction && (
        <fieldset className="goal-wide goal-transaction-form">
          <legend>{tr("Giao dịch sổ riêng")}</legend>
          <label>
            {tr("Loại giao dịch")}
            <select
              aria-label={tr("Loại giao dịch")}
              value={transaction.kind}
              disabled={action.type === "reviseTransaction"}
              onChange={(e) =>
                updateTransaction({
                  kind: e.target.value as typeof transaction.kind,
                  toGoalId: null,
                })
              }
            >
              {Object.entries(kindNames)
                .filter(
                  ([kind]) =>
                    action.type === "reviseTransaction" ||
                    view.book?.goals.find((g) => g.id === transaction.goalId)
                      ?.status === "active" ||
                    ["withdraw", "transfer"].includes(kind),
                )
                .map(([v, l]) => (
                  <option key={v} value={v}>
                    {tr(l)}
                  </option>
                ))}
            </select>
          </label>
          {transaction.kind === "transfer" && (
            <label>
              {tr("Mục tiêu nhận")}
              <select
                required
                disabled={action.type === "reviseTransaction"}
                aria-label={tr("Mục tiêu nhận")}
                value={transaction.toGoalId ?? ""}
                onChange={(e) =>
                  updateTransaction({ toGoalId: e.target.value || null })
                }
              >
                <option value="">{tr("Chọn mục tiêu")}</option>
                {view.book?.goals
                  .filter(
                    (g) =>
                      g.id !== transaction.goalId &&
                      g.mode === "ledger" &&
                      g.status === "active",
                  )
                  .map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
              </select>
            </label>
          )}
          <label>
            {tr("Số tiền (VND)")}
            <LocalizedInput
              required
              numberKind="integer"
              inputMode="numeric"
              {...moneyProps("transaction.amount", tr("Số tiền (VND)"))}
              value={transaction.amount}
              onValueChange={(amount) => updateTransaction({ amount })}
            />
            {moneyHint("transaction.amount", transaction.amount)}
            {fieldError("transaction.amount")}
          </label>
          <label>
            {tr("Thời điểm (giờ Việt Nam)")}
            <input
              {...fieldProps("transaction.occurredAt")}
              type="datetime-local"
              required
              value={new Date(Date.parse(transaction.occurredAt) + 7 * 3600000)
                .toISOString()
                .slice(0, 16)}
              onChange={(e) => {
                if (e.target.value)
                  updateTransaction({
                    occurredAt: new Date(
                      `${e.target.value}+07:00`,
                    ).toISOString(),
                  });
              }}
            />
            {fieldError("transaction.occurredAt")}
          </label>
          <label className="goal-wide">
            {tr("Ghi chú / lý do")}
            <textarea
              required={["withdraw", "transfer"].includes(transaction.kind)}
              maxLength={1000}
              {...fieldProps("transaction.note")}
              value={transaction.note}
              onChange={(e) => updateTransaction({ note: e.target.value })}
            />
            {fieldError("transaction.note")}
          </label>
        </fieldset>
      )}
      {action.type === "reviseTransaction" && (
        <label className="goal-wide">
          {tr("Lý do sửa hoặc hủy")}
          <textarea
            required
            maxLength={1000}
            {...fieldProps("reason")}
            value={action.reason}
            onChange={(e) => change({ ...action, reason: e.target.value })}
          />
          {fieldError("reason")}
        </label>
      )}
      {action.type === "setStatus" && (
        <p className="goal-wide goal-note">
          {tr("Xem trước thay đổi trạng thái và số tiền trước khi xác nhận.")}
        </p>
      )}
      {action.type === "reorder" && (
        <GoalPriority action={action} view={view} change={change} />
      )}
    </form>
  );
}
