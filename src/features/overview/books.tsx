"use client";
import Link from "next/link";
import { LoadingSpinner } from "@/components/loading";
import { useMoney, useMoneyHidden } from "@/components/privacy";
import { widgetCatalog } from "@/domain/overview/layout";
import type { BookId } from "@/domain/overview/segments";
import { breaks } from "@/components/page-hero";
import { useI18n } from "@/i18n/provider";
import { formatMonthOnly } from "@/i18n/format";
import {
  Chevron,
  RoundIcon,
  SourceError,
  widgetState,
  type WidgetProps,
} from "./figures";

const books: Record<BookId, { name: string; empty: string; action: string }> = {
  income: {
    name: "Thu nhập",
    empty:
      "Chưa ghi nhận thu nhập. Bắt đầu bằng nguồn thu như lương hoặc một khoản thu thêm.",
    action: "Mở Thu nhập để ghi nhận",
  },
  savings: {
    name: "Tiết kiệm",
    empty:
      "Chưa có khoản tiết kiệm. Thêm tiền tiết kiệm, sổ tiền gửi hoặc vàng bạn đang có.",
    action: "Mở Tiết kiệm để cập nhật",
  },
  investments: {
    name: "Đầu tư",
    empty:
      "Chưa có khoản đầu tư. Tạo khoản rồi ghi tiền chờ hoặc tài sản đang giữ.",
    action: "Mở Đầu tư để cập nhật",
  },
  funds: {
    name: "Quỹ an toàn",
    empty:
      "Chưa thiết lập quỹ. Chọn chi phí sinh hoạt và đặt mức dự phòng phù hợp với bạn.",
    action: "Mở Quỹ an toàn để chuẩn bị",
  },
};

/** One card for the books that stand together: a row each, the whole row opens it. */
export function OverviewBooks({
  ids,
  titled,
  ...props
}: WidgetProps & {
  ids: BookId[];
  /** Only the first card of several books carries the title. */
  titled: boolean;
}) {
  const { t } = useI18n("overview");
  return (
    <section
      className="panel overview-widget overview-books"
      aria-labelledby={titled ? "overview-books" : undefined}
      aria-label={titled ? undefined : t("Các sổ của bạn")}
    >
      {titled && (
        <header>
          <h2 id="overview-books">{t("Các sổ của bạn")}</h2>
        </header>
      )}
      <ul>
        {ids.map((id) => (
          <Book key={id} id={id} heading={titled ? "h3" : "h2"} {...props} />
        ))}
      </ul>
      {titled && (
        <p className="overview-fine">
          {t(
            "Các sổ có thể cùng ghi một khoản tiền nên không cộng thành tổng.",
          )}
        </p>
      )}
    </section>
  );
}

type Figure = {
  label: string;
  value: string | null;
  notes: (string | false)[];
  warnings: (string | false)[];
};

function Book({
  id,
  heading: Heading,
  ...props
}: WidgetProps & { id: BookId; heading: "h2" | "h3" }) {
  const { t, locale, numberLocale } = useI18n("overview"),
    money = useMoney(),
    hidden = useMoneyHidden();
  const { today, widgets, loading, onRetry } = props;
  const state = widgetState(id, props);
  const number = (v: number) => new Intl.NumberFormat(numberLocale).format(v);
  // "Cần chú ý" already lists these; repeat them only when it is hidden.
  const alone = !widgets.includes("attention");
  const book = books[id];
  const source = state.data(id);
  let figure: Figure | null = null;
  if (source && !source.empty) {
    const income = id === "income" ? state.data("income") : undefined,
      savings = id === "savings" ? state.data("savings") : undefined,
      investments =
        id === "investments" ? state.data("investments") : undefined,
      funds = id === "funds" ? state.data("funds") : undefined;
    if (income)
      figure = {
        label: t("Tổng thực nhận"),
        value: income.total,
        notes: [t("Đã nhận {0}", { 0: formatMonthOnly(today, locale) })],
        warnings: [
          alone &&
            income.missing > 0 &&
            t("{0} khoản thu cố định chưa nhập", {
              0: number(income.missing),
            }),
        ],
      };
    if (savings)
      figure = {
        label: t(
          savings.missing ? "Giá trị đã biết" : "Giá trị trong Tiết kiệm",
        ),
        value: savings.missing ? savings.knownValue : savings.total,
        notes: [t(savings.missing ? "Giá trị đã biết" : "Giá trị hiện tại")],
        warnings: [
          savings.missing > 0 &&
            t("{0} khoản chưa định giá", { 0: number(savings.missing) }),
          alone &&
            savings.stale > 0 &&
            t("{0} khoản có định giá cũ hoặc thiếu giá", {
              0: number(savings.stale),
            }),
        ],
      };
    if (investments)
      figure = {
        label: t(
          investments.missing
            ? "Giá trị đã biết trong Đầu tư"
            : "Giá trị trong Đầu tư",
        ),
        value: investments.missing ? investments.knownValue : investments.total,
        notes: [
          investments.missing > 0 && t("Giá trị đã biết"),
          investments.unrealized === null
            ? t("Lãi/lỗ: chưa đủ dữ liệu")
            : hidden
              ? t("Lãi/lỗ: {0}", { 0: money(investments.unrealized) })
              : t(
                  investments.unrealized.startsWith("-") ? "Lỗ {0}" : "Lãi {0}",
                  { 0: money(investments.unrealized.replace("-", "")) },
                ),
        ],
        warnings: [
          (alone || investments.missing > 0) &&
            investments.stale > 0 &&
            t("{0} khoản có định giá cũ hoặc thiếu giá", {
              0: number(investments.stale),
            }),
        ],
      };
    if (funds)
      figure = {
        label: t("Tổng dự phòng"),
        value: funds.total,
        notes: [
          t("Đủ sống {0} tháng", {
            0: new Intl.NumberFormat(numberLocale, {
              maximumFractionDigits: 2,
            }).format(Number(funds.emergencyMonths)),
          }),
        ],
        warnings: [
          alone &&
            funds.sourceChanged &&
            t(
              "Nguồn tính mục tiêu quỹ đã thay đổi. Mở Quỹ an toàn để kiểm tra.",
            ),
        ],
      };
  }
  return (
    <li data-widget={id} aria-busy={loading && state.pending}>
      <Link
        className="overview-book overview-next-step"
        href={widgetCatalog[id].href!}
      >
        <RoundIcon name={id} />
        <span className="overview-book-text">
          <span className="overview-book-name">
            <Heading>{t(book.name)}</Heading>
            {figure?.notes.map(
              (note) => note && <small key={note}>{note}</small>,
            )}
            {source?.empty && <small>{t(book.empty)}</small>}
            {state.pending && loading && (
              <small role="status">
                <LoadingSpinner /> {t("Đang tải thẻ thông tin…")}
              </small>
            )}
          </span>
          {figure && (
            <dl>
              <dt className="sr-only">{figure.label}</dt>
              <dd data-breaks={breaks(figure.value)}>
                {figure.value === null
                  ? t("Chưa đủ dữ liệu")
                  : money(figure.value)}
              </dd>
            </dl>
          )}
        </span>
        <Chevron />
        <span className="sr-only">{t(book.action)}</span>
      </Link>
      {figure?.warnings.map(
        (warning) =>
          warning && (
            <p className="overview-warning" key={warning}>
              {warning}
            </p>
          ),
      )}
      {state.failed && (
        <SourceError stale={state.stale} loading={loading} onRetry={onRetry} />
      )}
    </li>
  );
}
