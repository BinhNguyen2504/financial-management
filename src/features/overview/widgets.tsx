"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useI18n } from "@/i18n/provider";
import { formatDate, formatDecimal, formatMonth } from "@/i18n/format";
import { JarVessel } from "@/components/jar-vessel";
import { MoneyFigure, useMoney, useMoneyHidden } from "@/components/privacy";
import { jarLevel } from "@/domain/expenses/balance";
import { EmptyState } from "@/components/empty-state";
import { FigureReason } from "@/components/figure-reason";
import { DailyNote } from "@/components/daily-note";
import { LoadingStatus, LoadingSpinner } from "@/components/loading";
import { widgetCatalog, type WidgetId } from "@/domain/overview/layout";
import {
  sum,
  type OverviewData,
  type OverviewSummary,
  type SourceId,
} from "@/domain/overview/summary";
import { sourcesForWidget } from "@/domain/overview/summary";

export function OverviewWidget({
  id,
  sources,
  staleSources,
  loading,
  today,
  jarIds,
  widgets,
  onRetry,
}: {
  id: WidgetId;
  sources: OverviewSummary["sources"];
  staleSources: Set<SourceId>;
  loading: boolean;
  today: string;
  jarIds: string[];
  widgets: readonly WidgetId[];
  onRetry: () => void;
}) {
  const { t, locale, numberLocale } = useI18n("overview"),
    money = useMoney(),
    hidden = useMoneyHidden();
  const [expanded, setExpanded] = useState(false);
  const catalog = widgetCatalog[id],
    needed = sourcesForWidget(id, widgets);
  const failed = needed.some(
    (k) => sources[k]?.status === "error" || staleSources.has(k),
  );
  const expenses = sources.expenses;
  const savings = sources.savings;
  const missingDetail =
    (id === "jars" && expenses?.status === "ready" && !expenses.data.jars) ||
    (id === "allocation" &&
      expenses?.status === "ready" &&
      !expenses.data.groups) ||
    (id === "maturities" && savings?.status === "ready" && !savings.data.due);
  const pending = needed.some((k) => !sources[k]) || missingDetail;
  const data = <K extends SourceId>(key: K): OverviewData[K] | undefined => {
    if (!needed.includes(key) || missingDetail) return undefined;
    const result = sources[key];
    return result?.status === "ready" ? result.data : undefined;
  };
  const number = (v: number) => new Intl.NumberFormat(numberLocale).format(v);
  const amount = (v: string | null) =>
    v === null ? t("Chưa đủ dữ liệu") : money(v);
  const metric = (label: string, v: string | null, main = false) => (
    <div className={main ? "overview-value-main" : "overview-value"}>
      <dt>{t(label)}</dt>
      <dd>{main && v !== null ? <MoneyFigure value={v} /> : amount(v)}</dd>
    </div>
  );
  const nextSteps: Partial<
    Record<WidgetId, { empty: string; action: string }>
  > = {
    income: {
      empty:
        "Chưa ghi nhận thu nhập. Bắt đầu bằng nguồn thu như lương hoặc một khoản thu thêm.",
      action: "Mở Thu nhập để ghi nhận",
    },
    expenses: {
      empty:
        "Chưa có số liệu chi tiêu. Tạo hũ cho một mục đích như sinh hoạt rồi đặt số tiền dự kiến.",
      action: "Mở Chi tiêu để kiểm tra hũ",
    },
    savings: {
      empty:
        "Chưa có khoản tiết kiệm. Thêm tiền tiết kiệm, sổ tiền gửi hoặc vàng bạn đang có.",
      action: "Mở Tiết kiệm để cập nhật",
    },
    investments: {
      empty:
        "Chưa có khoản đầu tư. Tạo khoản rồi ghi tiền chờ hoặc tài sản đang giữ.",
      action: "Mở Đầu tư để cập nhật",
    },
    goals: {
      empty:
        "Chưa có mục tiêu đang theo đuổi. Đặt tên cho điều bạn muốn và số tiền cần có.",
      action: "Mở Mục tiêu để xem tiến độ",
    },
    funds: {
      empty:
        "Chưa thiết lập quỹ. Chọn chi phí sinh hoạt và đặt mức dự phòng phù hợp với bạn.",
      action: "Mở Quỹ an toàn để chuẩn bị",
    },
  };
  const nextStep = nextSteps[id];
  const empty = (
    <EmptyState
      title={t("Chưa có dữ liệu")}
      description={t(nextStep?.empty ?? "Chưa có dữ liệu")}
    />
  );
  let content: ReactNode = null;
  if (id === "peace") content = <DailyNote showLabel={false} showDate />;
  if (id === "income") {
    const v = data("income");
    if (v)
      content = v.empty ? (
        empty
      ) : (
        <>
          <dl>{metric("Tổng thực nhận", v.total, true)}</dl>
          {v.missing > 0 && (
            <p className="overview-warning">
              {t("{0} khoản thu cố định chưa nhập", { 0: number(v.missing) })}
            </p>
          )}
        </>
      );
  }
  if (id === "expenses") {
    const v = data("expenses");
    if (v)
      content =
        v.empty || !v.total ? (
          empty
        ) : (
          <>
            <div
              className="overview-hero"
              // From 100 million up, a phone needs the whole width.
              data-long={(!hidden && (v.left?.length ?? 0) > 8) || undefined}
            >
              <dl>
                {v.left === null && v.reserve !== null
                  ? metric("Đang để dành", v.reserve, true)
                  : metric("Còn tiêu được", v.left ?? "0", true)}
                {v.daily && metric("Còn được tiêu mỗi ngày", v.daily.amount)}
              </dl>
              {v.month && v.left && (
                <JarVessel
                  size="large"
                  level={jarLevel(v.left, {
                    available: v.month.held,
                    target: v.month.target,
                  })}
                />
              )}
            </div>
            {v.daily && (
              <p className="overview-daily">
                {t(
                  v.daily.fixed > 0
                    ? "Chia đều cho {0} ngày còn lại, tính cả hôm nay, không gồm {1} hũ cố định."
                    : v.daily.chosen
                      ? "Chia đều cho {0} ngày còn lại, tính cả hôm nay."
                      : "Chia đều cho {0} ngày còn lại. Đang gồm cả tiền nhà, điện… nên có thể cao hơn thực tế.",
                  { 0: number(v.daily.days), 1: number(v.daily.fixed) },
                )}{" "}
                <Link href="/budgets?add=fixed">
                  {t(v.daily.chosen ? "Đổi hũ cố định" : "Chọn hũ cố định")}
                </Link>
              </p>
            )}
            <dl>
              {v.main && metric("Tiền đã có trong hũ", v.main.held)}
              {metric("Đã chi", v.main?.spent ?? "0")}
              {metric("Mức tháng", v.main?.target ?? "0")}
            </dl>
            {v.month && BigInt(v.month.savingsSpent) > 0n && (
              <p className="expense-muted">
                {t("Đã chi chưa gồm {0} lấy từ hũ tích lũy.", {
                  0: money(v.month.savingsSpent),
                })}
              </p>
            )}
            {v.over > 0 && (
              <p className="overview-warning">
                {t("{0} hũ vượt mức tháng", { 0: number(v.over) })}
              </p>
            )}
            <p className="expense-muted">
              {v.pending > 0
                ? t(
                    "Tạm tính: {0} hũ chưa ghi khoản chi, đang tính là còn nguyên.",
                    { 0: number(v.pending) },
                  )
                : t("Tính từ các hũ bạn đã ghi, không phải số dư tài khoản.")}
            </p>
            {v.month && v.left && (
              <FigureReason
                lines={[
                  {
                    label: t("Còn dư từ tháng trước"),
                    value: v.month.opening,
                  },
                  {
                    label: t("Đã bỏ vào hũ chi tháng này"),
                    value: v.month.added,
                    href: "/budgets",
                  },
                  {
                    label: t("Đã chi từ các hũ đó"),
                    value: v.month.spent,
                    minus: true,
                    href: "/budgets",
                  },
                ]}
                total={{ label: t("Còn tiêu được"), value: v.left }}
                notes={[
                  v.reserve !== null &&
                    BigInt(v.reserve) > 0n &&
                    t(
                      "Không gồm {0} đang để dành trong hũ tích lũy, vì tiền đó dành cho đợt chi sau.",
                      { 0: money(v.reserve) },
                    ),
                  v.pending > 0 &&
                    t("Tính từ các hũ bạn đã ghi, không phải số dư tài khoản."),
                ]}
              />
            )}
          </>
        );
  }
  if (id === "savings") {
    const v = data("savings");
    if (v)
      content = v.empty ? (
        empty
      ) : (
        <>
          <dl>
            {metric(
              v.missing ? "Giá trị đã biết" : "Giá trị trong Tiết kiệm",
              v.missing ? v.knownValue : v.total,
              true,
            )}
          </dl>
          {v.missing > 0 && (
            <p className="overview-warning">
              {t("{0} khoản chưa định giá", { 0: number(v.missing) })}
            </p>
          )}
          {v.stale > 0 && (
            <p className="expense-muted">
              {t("{0} khoản có định giá cũ hoặc thiếu giá", {
                0: number(v.stale),
              })}
            </p>
          )}
        </>
      );
  }
  if (id === "investments") {
    const v = data("investments");
    if (v)
      content = v.empty ? (
        empty
      ) : (
        <>
          <dl>
            {metric(
              v.missing
                ? "Giá trị đã biết trong Đầu tư"
                : "Giá trị trong Đầu tư",
              v.missing ? v.knownValue : v.total,
              true,
            )}
            {metric("Lãi/lỗ phần đang giữ", v.unrealized)}
          </dl>
          {(v.missing > 0 || v.stale > 0) && (
            <p className="overview-warning">
              {t("{0} khoản có định giá cũ hoặc thiếu giá", {
                0: number(v.stale),
              })}
            </p>
          )}
        </>
      );
  }
  if (id === "goals") {
    const v = data("goals");
    if (v)
      content = v.empty ? (
        empty
      ) : (
        <>
          <ul className="overview-goals">
            {v.items.map((goal) => (
              <li key={goal.id}>
                <div>
                  <strong>{goal.name}</strong>
                  <span>
                    {goal.percent === null
                      ? t("Chưa đủ dữ liệu")
                      : `${formatDecimal(goal.percent, locale)}%`}
                  </span>
                </div>
                {goal.percent !== null && (
                  <progress
                    max={100}
                    value={Math.min(100, Number(goal.percent))}
                    aria-label={t("Tiến độ {0}", { 0: goal.name })}
                  />
                )}
                <small>
                  {amount(goal.current)} / {money(goal.target)}
                </small>
              </li>
            ))}
          </ul>
          {v.count > v.items.length && (
            <p className="expense-muted">
              {t("Còn {0} mục tiêu khác.", {
                0: number(v.count - v.items.length),
              })}
            </p>
          )}
        </>
      );
  }
  if (id === "funds") {
    const v = data("funds");
    if (v)
      content = v.empty ? (
        empty
      ) : (
        <>
          <dl>{metric("Tổng dự phòng", v.total, true)}</dl>
          <p className="expense-muted">
            {t("Quỹ khẩn cấp đủ trang trải {0} tháng", {
              0: new Intl.NumberFormat(numberLocale, {
                maximumFractionDigits: 2,
              }).format(Number(v.emergencyMonths)),
            })}
          </p>
          {v.sourceChanged && (
            <p className="overview-warning">
              {t(
                "Nguồn tính mục tiêu quỹ đã thay đổi. Mở Quỹ an toàn để kiểm tra.",
              )}
            </p>
          )}
        </>
      );
  }
  if (id === "allocation") {
    const v = data("expenses");
    if (v) {
      const groups = (v.groups ?? []).filter((g) => BigInt(g.value) > 0n),
        total = BigInt(sum(groups.map((g) => g.value))),
        items =
          groups.length > 4
            ? [
                ...groups.slice(0, 4),
                {
                  name: t("Khác"),
                  value: sum(groups.slice(4).map((g) => g.value)),
                  unlabeled: false,
                },
              ]
            : groups;
      content = !items.length ? (
        <p>{t("Chưa có khoản đã chi để phân bổ.")}</p>
      ) : (
        <>
          <table className="overview-allocation">
            <caption className="sr-only">
              {t("Đã chi theo nhóm mục đích")}
            </caption>
            <thead className="sr-only">
              <tr>
                <th>{t("Nhóm")}</th>
                <th>{t("Đã chi")}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((g, index) => (
                <tr key={`${index}:${g.name}`}>
                  <th scope="row">
                    {g.unlabeled ? t(g.name) : g.name}
                    <span className="overview-bar" aria-hidden="true">
                      <span
                        style={{
                          width: `${Number((BigInt(g.value) * 10000n) / total) / 100}%`,
                        }}
                      />
                    </span>
                  </th>
                  <td>
                    {money(g.value)}
                    <small>
                      {new Intl.NumberFormat(numberLocale, {
                        style: "percent",
                        maximumFractionDigits: 1,
                      }).format(
                        Number((BigInt(g.value) * 10000n) / total) / 10000,
                      )}
                    </small>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {v.total?.provisional && (
            <p className="expense-muted">
              {t("Tạm tính · đối chiếu số dư hũ để chính xác hơn.")}
            </p>
          )}
        </>
      );
    }
  }
  if (id === "jars") {
    const v = data("expenses");
    if (v)
      content = !jarIds.length ? (
        <p>{t("Chọn hũ trong Tùy chỉnh Tổng quan để bắt đầu theo dõi.")}</p>
      ) : (
        <ul className="overview-list">
          {jarIds.map((jarId) => {
            const j = v.jars?.find((j) => j.jarId === jarId);
            return (
              <li key={jarId}>
                <span>
                  <strong>
                    {j?.name ?? t("Hũ không còn trong tháng này")}
                  </strong>
                  <small>
                    {!j || !j.active
                      ? t("Đã ngừng")
                      : j.kind === "monthly"
                        ? t("Chi trong tháng")
                        : t("Đang tích lũy")}
                    {j?.pending
                      ? ` · ${t("Chưa cập nhật số còn lại")}`
                      : j?.status === "provisional"
                        ? ` · ${t("Tạm tính")}`
                        : ""}
                  </small>
                </span>
                <span>
                  {j ? money(j.pending ? j.available : j.closing) : "—"}
                  {j && !j.pending && BigInt(j.over) > 0n && (
                    <small className="overview-warning">{t("Vượt mức")}</small>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      );
  }
  if (id === "maturities") {
    const v = data("savings");
    if (v)
      content = !v.dueCount ? (
        <p>{t("Không có sổ đến hạn trong 7 ngày tới.")}</p>
      ) : (
        <>
          <ul className="overview-list">
            {(v.due ?? []).slice(0, 5).map((s) => (
              <li key={s.id}>
                <span>
                  <strong>{s.name}</strong>
                  <small>
                    {formatDate(s.maturity, locale)} ·{" "}
                    {t(s.maturity <= today ? "Đã đến hạn" : "Sắp đến hạn")}
                  </small>
                </span>
                <span>{money(s.principal)}</span>
              </li>
            ))}
          </ul>
          {v.dueCount > 5 && (
            <p>
              {t("Còn {0} sổ. Mở Tiết kiệm để xem tất cả.", {
                0: number(v.dueCount - 5),
              })}
            </p>
          )}
        </>
      );
  }
  if (id === "attention") {
    const e = data("expenses"),
      i = data("income"),
      s = data("savings"),
      inv = data("investments"),
      f = data("funds"),
      g = data("goals");
    const items: {
      key: string;
      count: number;
      label: string;
      values?: Record<string, string>;
      href: string;
      hint: string;
    }[] = [
      {
        key: "due",
        count: s?.dueCount ?? 0,
        label: "Sổ đã hoặc sắp đến hạn",
        href: "/savings",
        hint: "Trong 7 ngày tới, gồm sổ đã đến hạn chưa xử lý.",
      },
      ...(e?.watch ?? []).map((jar) => ({
        key: jar.jarId,
        count: 1,
        label: BigInt(jar.over) > 0n ? "{0} vượt {1}" : "{0} chỉ còn {1}",
        values: {
          0: jar.name,
          1: money(BigInt(jar.over) > 0n ? jar.over : jar.left),
        },
        href: "/budgets",
        hint:
          BigInt(jar.over) > 0n
            ? "Đã chi nhiều hơn mức tháng."
            : "Dưới một phần năm mức tháng.",
      })),
      ...(g?.overdue ?? []).map((goal) => ({
        key: goal.id,
        count: 1,
        label: "{0} đã quá hạn",
        values: { 0: goal.name },
        href: "/goals",
        hint: "Đổi hạn hoặc mức góp hằng tháng cho mục tiêu này.",
      })),
      {
        key: "income",
        count: i?.missing ?? 0,
        label: "Thu cố định chưa nhập",
        href: "/income",
        hint: "Trong tháng hiện tại.",
      },
      {
        key: "savings",
        count: s?.stale ?? 0,
        label: "Tiết kiệm cần kiểm tra định giá",
        href: "/savings",
        hint: "Giá đã cũ theo tháng hoặc chưa có giá.",
      },
      {
        key: "investments",
        count: inv?.stale ?? 0,
        label: "Đầu tư cần kiểm tra định giá",
        href: "/investments",
        hint: "Giá đã cũ theo tháng hoặc chưa có giá.",
      },
      {
        key: "funds",
        count: f?.sourceChanged ? 1 : 0,
        label: "Nguồn tính quỹ thay đổi",
        href: "/funds",
        hint: f?.sourceUnavailable
          ? "Nguồn chi phí sinh hoạt không còn đầy đủ."
          : "Mở Quỹ an toàn để xem trước và áp dụng.",
      },
    ].filter((v) => v.count > 0);
    content = (
      <>
        {!needed.length && (
          <p>
            {t(
              "Bật thẻ thông tin của một chức năng để xem các khoản cần chú ý.",
            )}
          </p>
        )}
        {!!needed.length && !items.length && !pending && (
          <p>
            {t(
              failed
                ? "Chưa kiểm tra đủ các chức năng."
                : "Chưa có khoản cần chú ý từ dữ liệu đã ghi.",
            )}
          </p>
        )}
        <ul className="overview-attention">
          {(expanded ? items : items.slice(0, 5)).map((item) => (
            <li key={item.key}>
              <Link href={item.href}>
                <span>
                  <strong>{t(item.label, item.values)}</strong>
                  <small>{t(item.hint)}</small>
                </span>
                <span>{item.values ? t("Xem") : number(item.count)} →</span>
              </Link>
            </li>
          ))}
        </ul>
        {items.length > 5 && (
          <button
            className="text-link"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {t(expanded ? "Thu gọn" : "Xem tất cả")}
          </button>
        )}
      </>
    );
  }
  return (
    <section
      className="panel overview-widget"
      data-widget={id}
      aria-labelledby={`overview-widget-${id}`}
      aria-busy={loading && pending}
    >
      <header>
        <div>
          <h2 id={`overview-widget-${id}`}>{t(catalog.title)}</h2>
          {id !== "peace" && (
            <p>
              {id === "income" ||
              id === "expenses" ||
              id === "allocation" ||
              id === "jars"
                ? formatMonth(today.slice(0, 7), locale)
                : t("Đến {0}", { 0: formatDate(today, locale) })}
            </p>
          )}
        </div>
      </header>
      {failed && (
        <div className="overview-source-error" role="status">
          <p>
            {t(
              staleSources.size && needed.some((s) => staleSources.has(s))
                ? "Chưa cập nhật được. Đang hiển thị số liệu lần tải trước."
                : "Chưa tải được nguồn dữ liệu của thẻ thông tin.",
            )}
          </p>
          <button
            disabled={loading}
            aria-busy={loading}
            className="text-link"
            onClick={onRetry}
          >
            {loading && <LoadingSpinner />}
            {t("Thử tải lại")}
          </button>
        </div>
      )}
      {pending && loading && (
        <LoadingStatus>{t("Đang tải thẻ thông tin…")}</LoadingStatus>
      )}
      {content}
      {catalog.href && (
        <Link className="text-link overview-next-step" href={catalog.href}>
          {t(nextStep?.action ?? "Xem chi tiết")}
          <span className="sr-only"> · {t(catalog.title)}</span>
          <span aria-hidden="true"> →</span>
        </Link>
      )}
    </section>
  );
}
