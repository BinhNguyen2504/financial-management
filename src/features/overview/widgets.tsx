"use client";
import { useState, type ReactNode } from "react";
import {
  CalendarClock,
  Flag,
  House,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useI18n } from "@/i18n/provider";
import { formatDate, formatDecimal } from "@/i18n/format";
import { useMoney } from "@/components/privacy";
import { EmptyState } from "@/components/empty-state";
import { LoadingStatus } from "@/components/loading";
import { widgetCatalog, type WidgetId } from "@/domain/overview/layout";
import type { BookId } from "@/domain/overview/segments";
import { sum } from "@/domain/overview/summary";
import type { ModuleIcon as IconName } from "@/features/catalog";
import {
  Chevron,
  RoundIcon,
  SourceError,
  widgetState,
  type WidgetProps,
} from "./figures";
import { SpendingHero, SpendingPace } from "./lead";

export function OverviewWidget({
  id,
  note,
  ...props
}: WidgetProps & {
  id: Exclude<WidgetId, BookId>;
  /** The daily note, for the card that holds it. */
  note: ReactNode;
}) {
  const { t, locale, numberLocale } = useI18n("overview"),
    money = useMoney();
  const { loading, today, jarIds, widgets, onRetry } = props;
  const catalog = widgetCatalog[id],
    { needed, failed, stale, pending, data } = widgetState(id, props);
  const number = (v: number) => new Intl.NumberFormat(numberLocale).format(v);
  let content: ReactNode = null;
  let action = t("Xem chi tiết");
  if (id === "expenses") {
    const v = data("expenses");
    action = t("Mở Chi tiêu để kiểm tra hũ");
    if (v && !v.empty && v.total)
      return (
        <section
          className="overview-widget overview-lead page-lead"
          data-widget={id}
          aria-labelledby={`overview-widget-${id}`}
          aria-busy={loading && pending}
        >
          <h2 className="sr-only" id={`overview-widget-${id}`}>
            {t(catalog.title)}
          </h2>
          <SpendingHero data={v} today={today} />
          <div className="page-hero-card overview-lead-card">
            {failed && (
              <SourceError stale={stale} loading={loading} onRetry={onRetry} />
            )}
            <SpendingPace data={v} today={today} widgets={widgets} />
          </div>
        </section>
      );
    if (v)
      content = (
        <EmptyState
          title={t("Chưa có dữ liệu")}
          description={t(
            "Chưa có số liệu chi tiêu. Tạo hũ cho một mục đích như sinh hoạt rồi đặt số tiền dự kiến.",
          )}
        />
      );
  }
  if (id === "peace") content = note;
  if (id === "goals") {
    const v = data("goals");
    action =
      v && v.count > v.items.length
        ? t("Xem cả {0} mục tiêu", { 0: number(v.count) })
        : t("Mở Mục tiêu để xem tiến độ");
    if (v)
      content = v.empty ? (
        <EmptyState
          title={t("Chưa có dữ liệu")}
          description={t(
            "Chưa có mục tiêu đang theo đuổi. Đặt tên cho điều bạn muốn và số tiền cần có.",
          )}
        />
      ) : (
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
                {goal.current === null
                  ? t("Chưa đủ dữ liệu")
                  : money(goal.current)}{" "}
                / {money(goal.target)}
              </small>
            </li>
          ))}
        </ul>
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
            <p className="overview-fine">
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
  if (id === "attention") content = <Attention {...props} />;
  return (
    <section
      className="panel overview-widget"
      data-widget={id}
      aria-labelledby={`overview-widget-${id}`}
      aria-busy={loading && pending}
    >
      <header>
        <h2 id={`overview-widget-${id}`}>{t(catalog.title)}</h2>
      </header>
      {failed && (
        <SourceError stale={stale} loading={loading} onRetry={onRetry} />
      )}
      {pending && loading && needed.length > 0 && (
        <LoadingStatus>{t("Đang tải thẻ thông tin…")}</LoadingStatus>
      )}
      {content}
      {catalog.href && (
        <Link className="text-link overview-next-step" href={catalog.href}>
          {action}
          <span className="sr-only"> · {t(catalog.title)}</span>
          <Chevron />
        </Link>
      )}
    </section>
  );
}

type AttentionItem = {
  key: string;
  count: number;
  label: string;
  values?: Record<string, string>;
  href: string;
  hint: string;
  icon: LucideIcon | IconName;
  /** Money or a date is at stake, not only a figure to refresh. */
  warm?: boolean;
};

/** What to look at first, each line leading to where it is settled. */
function Attention(props: WidgetProps) {
  const { t, numberLocale } = useI18n("overview"),
    money = useMoney();
  const [expanded, setExpanded] = useState(false);
  const { needed, failed, pending, data } = widgetState("attention", props);
  const number = (v: number) => new Intl.NumberFormat(numberLocale).format(v);
  const e = data("expenses"),
    i = data("income"),
    s = data("savings"),
    inv = data("investments"),
    f = data("funds"),
    g = data("goals");
  const list: AttentionItem[] = [
    {
      key: "due",
      count: s?.dueCount ?? 0,
      label: "Sổ đã hoặc sắp đến hạn",
      href: "/savings",
      hint: "Trong 7 ngày tới.",
      icon: CalendarClock,
      warm: true,
    },
    ...(e?.watch ?? []).map((jar): AttentionItem => {
      const over = BigInt(jar.over) > 0n;
      return {
        key: jar.jarId,
        count: 1,
        label: over ? "{0} vượt {1}" : "{0} chỉ còn {1}",
        values: { 0: jar.name, 1: money(over ? jar.over : jar.left) },
        href: "/budgets",
        hint: over
          ? "Đã chi nhiều hơn mức tháng."
          : "Dưới một phần năm mức tháng.",
        icon: TriangleAlert,
        warm: true,
      };
    }),
    ...(g?.overdue ?? []).map((goal): AttentionItem => ({
      key: goal.id,
      count: 1,
      label: "{0} đã quá hạn",
      values: { 0: goal.name },
      href: "/goals",
      hint: "Đổi hạn hoặc mức góp hằng tháng cho mục tiêu này.",
      icon: Flag,
      warm: true,
    })),
    {
      key: "income",
      count: i?.missing ?? 0,
      label: "Thu cố định chưa nhập",
      href: "/income",
      hint: "Trong tháng hiện tại.",
      icon: "income",
    },
    {
      key: "savings",
      count: s?.stale ?? 0,
      label: "Tiết kiệm cần cập nhật giá",
      href: "/savings",
      hint: "Giá cũ hoặc chưa có giá.",
      icon: "savings",
    },
    {
      key: "investments",
      count: inv?.stale ?? 0,
      label: "Đầu tư cần cập nhật giá",
      href: "/investments",
      hint: "Giá cũ hoặc chưa có giá.",
      icon: "investments",
    },
    {
      key: "funds",
      count: f?.sourceChanged ? 1 : 0,
      label: "Nguồn tính quỹ thay đổi",
      href: "/funds",
      hint: f?.sourceUnavailable
        ? "Nguồn chi phí sinh hoạt không còn đầy đủ."
        : "Mở Quỹ an toàn để xem trước và áp dụng.",
      icon: "funds",
    },
  ];
  const items = list.filter((item) => item.count > 0);
  // A suggestion, not a problem: it goes once any choice has been saved.
  const askFixed = !!e?.daily && !e.daily.chosen;
  const row = (
    { icon: Icon, ...item }: Omit<AttentionItem, "key">,
    key: string,
  ) => (
    <li key={key}>
      <Link href={item.href}>
        {typeof Icon === "string" ? (
          <RoundIcon name={Icon} warm={item.warm} />
        ) : (
          <RoundIcon warm={item.warm}>
            <Icon size={22} strokeWidth={1.7} aria-hidden="true" />
          </RoundIcon>
        )}
        <span>
          <strong>{t(item.label, item.values)}</strong>
          <small>{t(item.hint)}</small>
        </span>
        {!item.values && item.count > 0 && (
          <span className="overview-count">{number(item.count)}</span>
        )}
        <Chevron />
      </Link>
    </li>
  );
  return (
    <>
      {!needed.length && (
        <p>
          {t("Bật thẻ thông tin của một chức năng để xem các khoản cần chú ý.")}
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
      {(items.length > 0 || askFixed) && (
        <ul className="overview-attention">
          {(expanded ? items : items.slice(0, 5)).map((item) =>
            row(item, item.key),
          )}
          {askFixed &&
            row(
              {
                count: 0,
                label: "Chọn hũ cố định",
                href: "/budgets?add=fixed",
                hint: "Tách tiền nhà, điện khỏi số mỗi ngày.",
                icon: House,
              },
              "fixed",
            )}
        </ul>
      )}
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
