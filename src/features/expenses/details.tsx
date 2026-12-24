"use client";
import { AnimatedDetails } from "@/components/animated-details";
import { StatusBadge } from "@/components/status-badge";
import { useI18n } from "@/i18n/provider";

import {
  DialogFacts,
  DialogList,
  DialogNote,
  DialogSummary,
  DialogTabs,
  dateLabel,
} from "@/components/dialog-content";
import { useMoney } from "@/components/privacy";
import {
  isBalancePending,
  jarLevel,
  moneyLeft,
  needsAttention,
} from "@/domain/expenses/balance";
import { jarEmoji } from "@/domain/expenses/emoji";
import { JarVessel } from "@/components/jar-vessel";
import type { ExpenseBook, ExpenseRow } from "@/domain/expenses/types";
import {
  Archive,
  CalendarCheck,
  Trash2 as DeleteActionIcon,
  Pencil as EditActionIcon,
  Palette,
  Settings2,
} from "lucide-react";
import type { ReactNode } from "react";
import type { EditorMode } from "./editor-config";
import { historyAction, historyAmount } from "./history";
import { isFixedJar } from "@/domain/expenses/daily";
import type { Purchase } from "@/domain/expenses/purchases";
import { PurchaseButtons, type PurchaseActions } from "./purchase-list";
import { monthName } from "./format";
import { LabelName } from "./label-visual";
import { Modal as ExpenseModal } from "@/components/modal";

const actionNames: Record<string, string> = {
  createJar: "Tạo hũ",
  setJarEmoji: "Đổi biểu tượng",
  configureJar: "Đổi cấu hình",
  editMonth: "Sửa kế hoạch tháng",
  setJarFunded: "Đánh dấu đã bỏ tiền",
  unsetJarFunded: "Bỏ đánh dấu đã bỏ tiền",
  stopJar: "Ngừng cấp tiền",
  deleteJar: "Xóa hũ",
  quickSpend: "Ghi khoản vừa chi",
  undoQuickSpend: "Xóa khoản vừa chi",
  upsertSpend: "Ghi / sửa lần sử dụng",
  deleteSpend: "Xóa lần sử dụng",
};
export function ExpenseDetails({
  row,
  yearRows,
  book,
  year,
  readonly,
  actions,
  purchases,
  onFixedJars,
  onClose,
  onEdit,
  onEditPurchase,
  onRemovePurchase,
}: {
  row: ExpenseRow;
  yearRows: ExpenseRow[];
  book: ExpenseBook;
  year: number;
  readonly: boolean;
  /** What can be done with the jar in this month, most likely first. */
  actions?: ReactNode;
  onClose(): void;
  onEdit(mode: EditorMode): void;
  /** Every purchase of the book; this jar's are picked here. */
  purchases: Purchase[];
  onFixedJars(): void;
  onEditPurchase: PurchaseActions["onEdit"];
  onRemovePurchase: PurchaseActions["onRemove"];
}) {
  const { t: tr, locale, numberLocale, config: localize } = useI18n("expenses");
  const localizedActionNames = localize(actionNames);

  const money = useMoney();
  const actionName = (a: ExpenseBook["audit"][number]) =>
    localizedActionNames[historyAction(a)] ?? a.action;
  const actionAmount = (a: ExpenseBook["audit"][number]) => {
    const figure = historyAmount(a);
    if (!figure) return null;
    return figure.kind === "spent"
      ? money(figure.amount)
      : tr("Còn lại {0}", { 0: money(figure.amount) });
  };
  const pending = (r: ExpenseRow) => isBalancePending(r, book.inputs);
  const spent = (r: ExpenseRow) =>
    pending(r) ? tr("Chưa ghi") : money(r.spent);
  const months = yearRows
    .filter((r) => r.jarId === row.jarId)
    .slice()
    .sort((a, b) => b.month.localeCompare(a.month));
  const jarPurchases = purchases.filter(
    (p) => p.jarId === row.jarId && p.date.startsWith(String(year)),
  );
  const fixed = book.jars.some((j) => j.id === row.jarId && isFixedJar(j));
  const spends = book.spends
    .filter((s) => s.jarId === row.jarId && s.date.startsWith(String(year)))
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  // The engine refuses to delete a jar that appears in a closed year; say so before the user tries.
  const inClosedYear = book.years.some((y) =>
    y.snapshot?.some((r) => r.jarId === row.jarId),
  );
  const audit = book.audit
    .filter((a) => {
      const detail = a.detail as Record<string, unknown>;
      return (
        detail.jarId === row.jarId ||
        detail.id === row.jarId ||
        book.spends.some((s) => s.jarId === row.jarId && s.id === detail.id)
      );
    })
    .slice()
    .reverse();
  return (
    <ExpenseModal
      title={row.name}
      size="detail"
      description={`${monthName(row.month, locale)} · ${row.kind === "monthly" ? tr("Chi trong tháng") : tr("Tích lũy")}`}
      onClose={onClose}
    >
      <DialogSummary
        label={
          row.status === "planned"
            ? tr("Còn lại theo kế hoạch")
            : pending(row)
              ? tr("Có trong hũ")
              : tr("Còn lại trong hũ")
        }
        value={money(moneyLeft(row, pending(row)))}
        picture={
          <JarVessel
            size="large"
            level={jarLevel(moneyLeft(row, pending(row)), row)}
            low={needsAttention(row, pending(row))}
          >
            {jarEmoji(row.name, row.kind, row.emoji)}
          </JarVessel>
        }
      >
        <DialogFacts
          items={[
            { label: tr("Mức tháng"), value: money(row.target) },
            {
              label: tr("Đã bỏ vào"),
              value: money(
                (BigInt(row.funding) + BigInt(row.extra)).toString(),
              ),
            },
            { label: tr("Đã chi"), value: spent(row) },
          ]}
        />
        {row.status !== "actual" && (
          <p className="expense-muted">
            {row.status === "planned"
              ? tr("Tháng kế hoạch")
              : pending(row)
                ? tr("Chưa ghi khoản chi nào")
                : tr("Số liệu tạm tính")}
          </p>
        )}
      </DialogSummary>
      <div className="expense-actions expense-detail-actions">
        {actions}
        {!readonly && row.kind === "accumulation" && (
          <button
            type="button"
            className="expense-secondary"
            onClick={() => onEdit({ mode: "spend", row })}
          >
            {tr("Ghi lần sử dụng theo ngày")}
          </button>
        )}
        {!readonly && (
          <button
            type="button"
            className="expense-secondary"
            onClick={() => onEdit({ mode: "month", row })}
          >
            <EditActionIcon size={17} aria-hidden="true" />
            {tr("Sửa kế hoạch tháng này")}
          </button>
        )}
      </div>
      <DialogTabs
        tabs={[
          {
            id: "months",
            label: tr("Theo tháng"),
            count: months.length,
            content: (
              <DialogList
                items={months}
                rowKey={(r) => r.month}
                label={tr("Các tháng trong năm {0}", { 0: year })}
                columns={[
                  {
                    label: tr("Tháng"),
                    render: (r) => (
                      <span className="status-stack">
                        {dateLabel(r.month, locale)}
                        {r.status !== "actual" && (
                          <StatusBadge
                            size="compact"
                            tone={r.status === "planned" ? "info" : "warning"}
                          >
                            {r.status === "planned"
                              ? tr("Kế hoạch")
                              : tr("Tạm tính")}
                          </StatusBadge>
                        )}
                        {r.funded === false && (
                          <StatusBadge size="compact" tone="warning">
                            {tr("Chưa bỏ tiền")}
                          </StatusBadge>
                        )}
                      </span>
                    ),
                  },
                  {
                    label: tr("Mức tháng"),
                    numeric: true,
                    render: (r) => money(r.target),
                  },
                  {
                    label: tr("Đã bỏ vào"),
                    numeric: true,
                    render: (r) =>
                      money((BigInt(r.funding) + BigInt(r.extra)).toString()),
                  },
                  {
                    label: tr("Đã chi"),
                    numeric: true,
                    render: spent,
                  },
                  {
                    label: tr("Còn lại"),
                    numeric: true,
                    render: (r) => (
                      <strong>
                        {money(pending(r) ? r.available : r.closing)}
                      </strong>
                    ),
                  },
                ]}
              />
            ),
          },
          ...(row.kind === "accumulation"
            ? [
                {
                  id: "spends",
                  label: tr("Các lần sử dụng"),
                  count: spends.filter((s) => !s.deleted).length,
                  content: (
                    <DialogList
                      items={spends}
                      rowKey={(s) => s.id}
                      label={tr("Các lần sử dụng · {0}", { 0: year })}
                      searchText={(s) => s.note}
                      getDate={(s) => s.date}
                      filters={[
                        {
                          label: tr("Trạng thái"),
                          initial: "active",
                          value: (s) => (s.deleted ? "deleted" : "active"),
                          options: [
                            { value: "active", label: tr("Đang có hiệu lực") },
                            { value: "", label: tr("Tất cả") },
                            { value: "deleted", label: tr("Đã xóa") },
                          ],
                        },
                      ]}
                      columns={[
                        {
                          label: tr("Ngày"),
                          render: (s) => dateLabel(s.date, locale),
                        },
                        {
                          label: tr("Nội dung"),
                          render: (s) => (
                            <>
                              <DialogNote
                                text={s.note || tr("Không có ghi chú")}
                              />
                              {s.deleted && <p>{tr("Đã xóa")}</p>}
                            </>
                          ),
                        },
                        {
                          label: tr("Số tiền"),
                          numeric: true,
                          render: (s) => <strong>{money(s.amount)}</strong>,
                        },
                        {
                          label: tr("Thao tác"),
                          render: (s) =>
                            !readonly && !s.deleted ? (
                              <div className="expense-actions">
                                <button
                                  type="button"
                                  className="expense-secondary icon-action action-edit"
                                  onClick={() =>
                                    onEdit({ mode: "spend", row, spend: s })
                                  }
                                  aria-label={tr("Sửa")}
                                  data-tooltip={tr("Sửa")}
                                >
                                  <EditActionIcon
                                    size={18}
                                    aria-hidden="true"
                                  />
                                </button>
                                <button
                                  type="button"
                                  className="expense-secondary icon-action action-delete"
                                  onClick={() =>
                                    onEdit({ mode: "deleteSpend", spend: s })
                                  }
                                  aria-label={tr("Xóa")}
                                  data-tooltip={tr("Xóa")}
                                >
                                  <DeleteActionIcon
                                    size={18}
                                    aria-hidden="true"
                                  />
                                </button>
                              </div>
                            ) : (
                              "—"
                            ),
                        },
                      ]}
                    />
                  ),
                },
              ]
            : [
                {
                  id: "purchases",
                  label: tr("Khoản chi"),
                  count: jarPurchases.length,
                  content: (
                    <DialogList
                      items={jarPurchases}
                      rowKey={(p) => p.key}
                      label={tr("Khoản chi")}
                      empty="Chưa ghi khoản chi nào trong năm này."
                      searchText={(p) => `${p.note} ${p.amount}`}
                      columns={[
                        {
                          label: tr("Ngày"),
                          render: (p) => dateLabel(p.date, locale),
                        },
                        {
                          label: tr("Ghi chú"),
                          render: (p) => p.note || "—",
                        },
                        {
                          label: tr("Số tiền"),
                          numeric: true,
                          render: (p) => <strong>{money(p.amount)}</strong>,
                        },
                        {
                          label: tr("Thao tác"),
                          render: (p) =>
                            readonly || !p.removable ? (
                              "—"
                            ) : (
                              <PurchaseButtons
                                purchase={p}
                                name={row.name}
                                readonly={readonly}
                                onEdit={onEditPurchase}
                                onRemove={onRemovePurchase}
                              />
                            ),
                        },
                      ]}
                    />
                  ),
                },
              ]),
          {
            id: "audit",
            label: tr("Lịch sử thay đổi"),
            count: audit.length,
            content: (
              <DialogList
                items={audit}
                rowKey={(a) => String(a.version)}
                label={tr("Lịch sử thay đổi")}
                searchText={(a) => `${actionName(a)} ${actionAmount(a) ?? ""}`}
                columns={[
                  {
                    label: tr("Thời điểm"),
                    render: (a) =>
                      new Date(a.at).toLocaleString(numberLocale, {
                        timeZone: "Asia/Ho_Chi_Minh",
                      }),
                  },
                  {
                    label: tr("Thay đổi"),
                    render: (a) => (
                      <span className="expense-history-entry">
                        <strong>{actionName(a)}</strong>
                        {actionAmount(a) && <span>{actionAmount(a)}</span>}
                      </span>
                    ),
                  },
                  { label: tr("Lần ghi"), render: (a) => `#${a.version}` },
                ]}
              />
            ),
          },
        ]}
      />
      <AnimatedDetails className="dialog-secondary-section" open>
        <summary>{tr("Thông tin và quản lý hũ")}</summary>
        <DialogNote text={row.description || tr("Chưa có mô tả.")} />
        <p className="expense-muted">
          <LabelName name={row.method} labels={book.labels} />
          {row.group && (
            <>
              {" "}
              · <LabelName name={row.group} labels={book.labels} kind="group" />
            </>
          )}
        </p>
        {fixed && (
          <p className="expense-muted">
            {tr("Hũ cố định: không tính vào số còn được tiêu mỗi ngày.")}
          </p>
        )}
        {!readonly && (
          <div className="expense-actions">
            {row.kind === "monthly" && row.active && (
              <button
                type="button"
                className="expense-secondary"
                onClick={onFixedJars}
              >
                <CalendarCheck size={18} aria-hidden="true" />
                {tr("Chọn hũ cố định")}
              </button>
            )}
            <button
              type="button"
              className="expense-secondary"
              onClick={() => onEdit({ mode: "emoji", row })}
            >
              <Palette size={18} aria-hidden="true" />
              {tr("Đổi biểu tượng")}
            </button>
            <button
              type="button"
              className="expense-secondary"
              onClick={() => onEdit({ mode: "configure", row })}
            >
              <Settings2 size={18} aria-hidden="true" />
              {tr("Sửa hũ / mức mặc định")}
            </button>
            {row.active && (
              <button
                type="button"
                className="expense-secondary expense-warning"
                onClick={() => onEdit({ mode: "stop", row })}
              >
                <Archive size={18} aria-hidden="true" />
                {tr("Ngừng cấp tiền")}
              </button>
            )}
            <button
              type="button"
              className="expense-secondary action-delete"
              disabled={inClosedYear}
              aria-describedby={inClosedYear ? "delete-jar-closed" : undefined}
              onClick={() => onEdit({ mode: "deleteJar", row })}
            >
              <DeleteActionIcon size={18} aria-hidden="true" />
              {tr("Xóa hũ")}
            </button>
            {inClosedYear && (
              <p id="delete-jar-closed" className="expense-muted">
                {tr(
                  "Hũ có dữ liệu trong năm đã chốt nên không thể xóa. Dùng “Ngừng cấp tiền” để giữ lịch sử.",
                )}
              </p>
            )}
          </div>
        )}
      </AnimatedDetails>
    </ExpenseModal>
  );
}

export function ExpenseLabels({
  book,
  onClose,
  onEdit,
}: {
  book: ExpenseBook;
  onClose(): void;
  onEdit(mode: EditorMode): void;
}) {
  const { t: tr } = useI18n("expenses");

  return (
    <ExpenseModal
      title={tr("Nơi để tiền và nhóm")}
      stableTabs
      size="detail"
      description={tr(
        "Danh sách lựa chọn khi thêm hũ. Các hũ giữ phân loại theo từng tháng.",
      )}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            className="expense-primary"
            onClick={() => onEdit({ mode: "label" })}
          >
            {tr("Thêm phân loại")}
          </button>
        </>
      }
    >
      <DialogTabs
        tabs={(["method", "group"] as const).map((kind) => ({
          id: kind,
          label: kind === "method" ? tr("Nơi để tiền") : tr("Nhóm mục đích"),
          count: book.labels.filter((l) => l.kind === kind).length,
          content: (
            <DialogList
              items={book.labels.filter((l) => l.kind === kind)}
              rowKey={(l) => l.id}
              label={
                kind === "method" ? tr("Nơi để tiền") : tr("Nhóm mục đích")
              }
              searchText={(l) => l.name}
              renderItem={(label) => (
                <div className="expense-label-row">
                  <strong>
                    <LabelName
                      name={label.name}
                      labels={book.labels}
                      kind={label.kind}
                    />
                  </strong>
                  <div className="expense-actions">
                    <button
                      type="button"
                      className="expense-secondary icon-action action-edit"
                      onClick={() => onEdit({ mode: "label", label })}
                      aria-label={tr("Sửa {0}", { 0: label.name })}
                      data-tooltip={tr("Sửa")}
                    >
                      <EditActionIcon size={18} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="expense-secondary icon-action action-delete"
                      onClick={() => onEdit({ mode: "deleteLabel", label })}
                      aria-label={tr("Xóa {0}", { 0: label.name })}
                      data-tooltip={tr("Xóa")}
                    >
                      <DeleteActionIcon size={18} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            />
          ),
        }))}
      />
    </ExpenseModal>
  );
}
