"use client";
import { QuoteCard } from "@/features/quotes/card";
import { AnimatedDetails } from "@/components/animated-details";
import { StatusBadge } from "@/components/status-badge";
import { formatMoney, formatMonth } from "@/i18n/format";
import { useI18n } from "@/i18n/provider";

import { ScrollTabs } from "@/components/scroll-tabs";
import { AppLogo } from "@/components/app-logo";
import { AssetScene } from "@/components/asset-scene";
import { Garden } from "@/components/garden";
import { SafetyScene } from "@/components/safety-scene";
import { ThemeIcon, ThemeText } from "@/components/theme-decoration";

import { JarPicture } from "@/components/jar-vessel";
import { ModuleIcon } from "@/components/module-icon";
import { modules, navigationModules } from "@/features/catalog";
import { ProgressScene } from "@/features/funds/progress-scene";
import { ChevronRight, Eye, EyeOff } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { percent, sample, sampleJars } from "./sample";
import "./product-preview.css";

const tabs = navigationModules.filter((item) =>
  [
    "overview",
    "income",
    "budgets",
    "savings",
    "investments",
    "funds",
    "goals",
    "reports",
  ].includes(item.slug),
);
const helpPreview = {
  reports:
    "Tab Tổng hợp cộng tài sản đã ghi nhận và xếp mức từng chỉ số sức khỏe tài chính. Báo cáo dùng kỳ tháng, quý hoặc năm, có chi tiết số liệu và xuất CSV theo tab. Kỳ hiện tại so với toàn bộ kỳ trước, có nhãn chưa kết thúc. Mục tiêu luôn là tiến độ hiện tại.",
  goals:
    "Mục tiêu dùng nguồn đã liên kết hoặc sổ góp riêng, có kế hoạch góp và lịch sử. Mỗi khoản đầu tư là một nguồn gồm tài sản và toàn bộ tiền chờ. Xem trước rồi xác nhận lưu.",
  overview:
    "Thẻ đầu tiên cho biết còn bao nhiêu trong các hũ chi tháng này. Bảy thẻ hiện sẵn, thêm hoặc ẩn trong 11 loại; Cần chú ý gọi tên từng hũ sắp hết. Các sổ không cộng thành tài sản ròng.",
  budgets:
    "Chia trước, chi sau. Hũ là phần tiền dành cho một mục đích; ngân hàng, ví hay tiền mặt là nơi bạn để tiền. Mỗi lần chi, bấm Vừa chi và nhập số tiền để biết hũ còn bao nhiêu.",
  income:
    "Nguồn thu đều đặn là nguồn thu lặp lại, không có nghĩa số tiền cố định. Khoản thu khác là khoản riêng lẻ. Chưa nhập khác với đã ghi nhận 0 đồng. Xóa nguồn thu khi không còn số thu ở bất kỳ tháng nào; nếu còn số thu, dùng Ngừng.",
  savings:
    "Tách tài sản mở đầu, tiền góp mới và lãi/lỗ. Chuyển giữa các khoản tiết kiệm chỉ đổi nơi giữ, không làm tăng tổng tài sản. Với vàng mở đầu, ghi tổng giá vốn và giá bán lại dự kiến cho một đơn vị đã chọn.",
  investments:
    "Mỗi khoản đầu tư gồm tài sản đã mua và tiền chờ. Lãi/lỗ chỉ tính trên phần đang giữ; cập nhật định giá không thay đổi tiền trong ví. Xem trước rồi xác nhận giao dịch. Trong ứng dụng, lọc theo ngày, khoản đầu tư/ví và loại; có thể hiện cả giao dịch đã hủy.",
  funds:
    "Chọn muốn đủ sống mấy tháng, ứng dụng tính số tiền cần có từ các hũ sinh hoạt. Quỹ phát sinh và Quỹ chi dự kiến là tùy chọn. Đổi mục tiêu không tự thêm tiền vào quỹ. Có thể gắn khoản tiền mặt hoặc tiền gửi trong Tiết kiệm vào một quỹ; giao dịch làm quỹ giảm sẽ được cảnh báo trước khi lưu.",
};
type Figure = { label: string } & ({ money: string } | { text: string });
type Row = {
  name: string;
  note: string;
  /** Said instead while amounts are hidden, when the note names one. */
  hiddenNote?: string;
  emoji: string;
  amount: string;
  percent: number;
};
type Book = {
  subtitle: string;
  /** The one number the page is opened for. */
  main: Figure;
  figures: Figure[];
  columns: [string, string];
  rows: Row[];
  chartLabel: string;
  bars: readonly number[];
};
// Fixed illustrative data, including in server-rendered public SEO content.
// Never substitute account data or fetch financial APIs for this preview.
const data = {
  reports: {
    subtitle:
      "Thu–chi minh họa; trong ứng dụng còn có tài sản đã ghi nhận và sức khỏe tài chính.",
    main: {
      label: "Thu nhiều hơn chi",
      money: (BigInt(sample.income) - BigInt(sample.spent)).toString(),
    },
    figures: [
      { label: "Thu nhập đã ghi nhận", money: sample.income },
      { label: "Đã chi", money: sample.spent },
    ],
    columns: ["Nguồn số liệu", "Số tiền VND"],
    rows: [
      {
        name: "Thu nhập",
        note: "Tổng thực nhận",
        emoji: "",
        amount: sample.income,
        percent: 100,
      },
      {
        name: "Chi tiêu",
        note: "Chi tiêu theo sổ hũ",
        emoji: "",
        amount: sample.spent,
        percent: percent(sample.spent, sample.income),
      },
    ],
    chartLabel: "Thu và chi sáu tháng",
    bars: [],
  },
  goals: {
    subtitle: "Sổ riêng và kế hoạch góp; số liệu minh họa cố định.",
    main: { label: "Đã chuẩn bị cho Mua xe", money: sample.goal.current },
    figures: [
      {
        label: "Còn thiếu",
        money: (
          BigInt(sample.goal.target) - BigInt(sample.goal.current)
        ).toString(),
      },
      { label: "Góp mỗi tháng", money: sample.goal.monthly },
    ],
    columns: ["Mục tiêu", "Đã đạt"],
    rows: [
      {
        name: "Mua xe",
        note: "Sổ riêng · 40 / 100 triệu",
        hiddenNote: "Sổ riêng",
        emoji: "",
        amount: sample.goal.current,
        percent: percent(sample.goal.current, sample.goal.target),
      },
    ],
    chartLabel: "Kế hoạch góp minh họa",
    bars: [],
  },
  overview: {
    subtitle: "Theo dõi tiền đã thu, đã chi và các khoản bạn đang tích lũy.",
    main: { label: "Còn tiêu được trong tháng 6", money: sample.left },
    figures: [],
    columns: ["", ""],
    rows: [],
    chartLabel: "",
    bars: [],
  },
  funds: {
    subtitle: "Chuẩn bị từng quỹ dự phòng theo nhu cầu sinh hoạt của bạn.",
    main: { label: "Quỹ khẩn cấp đủ trang trải", text: "3 tháng" },
    figures: [
      { label: "Tổng dự phòng", money: sample.funds },
      { label: "Mức sinh hoạt mỗi tháng", money: sample.living },
    ],
    columns: ["Quỹ an toàn", "Đã dự phòng"],
    rows: [
      {
        name: "Quỹ khẩn cấp",
        note: "27 / 54 triệu · Hoàn thành 50%",
        hiddenNote: "Hoàn thành 50%",
        emoji: "🌳",
        amount: "27000000",
        percent: 50,
      },
      {
        name: "Quỹ phát sinh",
        note: "6,75 / 9 triệu · Hoàn thành 75%",
        hiddenNote: "Hoàn thành 75%",
        emoji: "☂️",
        amount: "6750000",
        percent: 75,
      },
      {
        name: "Quỹ chi dự kiến",
        note: "9 / 18 triệu · Hoàn thành 50%",
        hiddenNote: "Hoàn thành 50%",
        emoji: "🌉",
        amount: "9000000",
        percent: 50,
      },
    ],
    chartLabel: "Quỹ khẩn cấp: đủ 3 trong 6 tháng",
    bars: [],
  },
  income: {
    subtitle:
      "Thu cố định và phát sinh phân biệt rõ; khoản chưa nhập có nhắc bổ sung.",
    main: { label: "Tổng thực nhận", money: sample.income },
    figures: [{ label: "Nguồn thu trong tháng", text: "2 nguồn" }],
    columns: ["Nguồn thu", "Thực nhận"],
    rows: [
      {
        name: "Lương",
        note: "Cố định · Đã ghi nhận",
        emoji: "🌿",
        amount: "25000000",
        percent: 88,
      },
      {
        name: "Dự án cá nhân",
        note: "Phát sinh · Khoản thu một lần",
        emoji: "☀️",
        amount: "3500000",
        percent: 12,
      },
    ],
    chartLabel: "Thực nhận theo tháng",
    bars: sample.flow.map(([income]) => income),
  },
  budgets: {
    subtitle:
      "Bỏ tiền vào hũ đầu tháng, bấm Vừa chi mỗi lần chi và nhìn số còn lại của từng hũ.",
    main: { label: "Còn tiêu được", money: sample.left },
    figures: [
      { label: "Đã chi", money: sample.spent },
      { label: "Đã bỏ vào", money: sample.put },
    ],
    columns: ["Hũ chi tiêu", "Còn trong hũ"],
    rows: sampleJars.map((jar) => ({
      name: jar.name,
      note: "Đã dùng {0}%",
      emoji: jar.emoji,
      amount: jar.left,
      percent: 100 - percent(jar.left, jar.put),
    })),
    chartLabel: "Đã chi theo tháng",
    bars: sample.flow.map(([, spent]) => spent * 2),
  },
  investments: {
    subtitle:
      "Tổng giá trị gồm tài sản đã mua và tiền chờ riêng của khoản đầu tư.",
    main: { label: "Đang có trong Đầu tư", money: sample.investments },
    figures: [
      { label: "Lãi/lỗ phần đang giữ", money: sample.profit },
      { label: "Khoản đầu tư và ví", text: "1 khoản đầu tư · 1 ví" },
    ],
    columns: ["Khoản đầu tư", "Tổng giá trị hiện tại"],
    rows: [
      {
        name: "Cổ phiếu",
        note: "Tài sản 8 triệu + tiền chờ 3 triệu · Vốn 7 triệu · Lãi 1 triệu",
        hiddenNote: "Tài sản và tiền chờ của cùng khoản đầu tư",
        emoji: "📈",
        amount: sample.investments,
        percent: 100,
      },
    ],
    chartLabel: "Tài sản đầu tư cuối tháng",
    bars: [45, 55, 52, 68, 80, 85],
  },
  savings: {
    subtitle:
      "Đối chiếu giao dịch theo tháng, kỳ báo cáo và lịch sử thay đổi theo dòng thời gian.",
    main: { label: "Đang có trong Tiết kiệm", money: sample.savings },
    figures: [
      { label: "Khoản tiết kiệm đang theo dõi", text: "2 khoản tiết kiệm" },
    ],
    columns: ["Khoản tiết kiệm", "Giá trị"],
    rows: [
      {
        name: "Tiền tích lũy",
        note: "Tiền · Tích lũy đều đặn",
        emoji: "🌱",
        amount: "25000000",
        percent: 29,
      },
      {
        name: "Sổ tiết kiệm",
        note: "Tiền gửi · Theo dõi từng sổ",
        emoji: "🪴",
        amount: "60000000",
        percent: 71,
      },
    ],
    chartLabel: "Tài sản tiết kiệm cuối tháng",
    bars: [30, 42, 50, 62, 75, 90],
  },
} satisfies Record<string, Book>;
/** The books that share one card on Overview, as in the app. */
const books = [
  { slug: "income", note: "Đã nhận tháng 6", money: sample.income },
  { slug: "savings", note: "Giá trị hiện tại", money: sample.savings },
  {
    slug: "investments",
    note: "Gồm khoản đầu tư và tiền chờ",
    money: sample.investments,
  },
  { slug: "funds", note: "Đủ trang trải 3 tháng", money: sample.funds },
] as const;
type PreviewKey = keyof typeof data;

export function ProductPreview({
  appearance = "themed",
}: {
  appearance?: "themed" | "marketing";
}) {
  const { t: tr, locale } = useI18n("landing");
  const neutral = appearance === "marketing";
  const [active, setActive] = useState<PreviewKey>("overview");
  const [hidden, setHidden] = useState(false);
  const id = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const workspace = useRef<HTMLDivElement>(null);
  const selected: Book = data[active];
  const money = (value: string) =>
    hidden ? "•••••• ₫" : formatMoney(value, locale);
  const selectTab = (key: PreviewKey) => {
    setActive(key);
    workspace.current?.scrollTo({ top: 0, behavior: "instant" });
  };
  function openPreview(key: PreviewKey) {
    selectTab(key);
    buttons.current[tabs.findIndex((tab) => tab.slug === key)]?.focus({
      preventScroll: true,
    });
  }
  const show = (figure: Figure) =>
    "money" in figure ? money(figure.money) : tr(figure.text);
  /** Opens the card or row it stands in. */
  function opener(key: PreviewKey) {
    return (
      <button
        type="button"
        className="preview-open"
        onClick={() => openPreview(key)}
        aria-label={`${tr("Mở")} ${tr(modules.find((item) => item.slug === key)!.title)}`}
      >
        <ChevronRight size={20} aria-hidden="true" />
      </button>
    );
  }
  const bar = (value: number) => (
    <span className="preview-progress">
      <i style={{ width: `${value}%` }} />
    </span>
  );
  /** Six months; the pair of a month is money in, then money out. */
  const columns = (months: readonly (readonly number[])[]) => (
    <div
      className="preview-bars"
      role="img"
      aria-label={tr("Minh họa thay đổi qua sáu tháng")}
    >
      {months.map((heights, month) => (
        <div key={month}>
          <span>
            {heights.map((height, index) => (
              <i
                key={index}
                data-flow={
                  heights.length > 1 ? (index ? "spent" : "income") : undefined
                }
                style={{ height: `${hidden ? 0 : height}%` }}
              />
            ))}
          </span>
          <small>{tr("T{0}", { 0: month + 1 })}</small>
        </div>
      ))}
    </div>
  );
  const changeTab = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft")
      next = (index + tabs.length - 1) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    selectTab(tabs[next].slug as PreviewKey);
    buttons.current[next]?.focus({ preventScroll: true });
  };
  return (
    <div className="product-preview" data-ui>
      <div className="preview-toolbar">
        <span className="preview-mobile-brand" aria-hidden="true">
          <AppLogo size={22} />
        </span>
        <div className="preview-window-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <span>{tr("financial manager / không gian cá nhân")}</span>
        <StatusBadge tone="info" size="compact" className="preview-demo-label">
          {tr("Dữ liệu minh họa")}
        </StatusBadge>
        <button
          className="preview-privacy"
          aria-label={tr(
            hidden ? "Hiện số tiền minh họa" : "Ẩn số tiền minh họa",
          )}
          data-tooltip={tr(
            hidden ? "Hiện số tiền minh họa" : "Ẩn số tiền minh họa",
          )}
          data-tooltip-placement="bottom"
          aria-pressed={hidden}
          onClick={() => setHidden(!hidden)}
        >
          {hidden ? (
            <EyeOff size={18} aria-hidden="true" />
          ) : (
            <Eye size={18} aria-hidden="true" />
          )}
          <span data-tooltip-label>{tr("Riêng tư")}</span>
        </button>
      </div>
      <div className="preview-body">
        <aside className="preview-sidebar" aria-label={tr("Các mục minh họa")}>
          <span className="preview-logo">
            <AppLogo size={24} /> Financial Manager
          </span>
          <p>{tr("Không gian cá nhân")}</p>
          <ScrollTabs
            className="preview-tabs"
            role="tablist"
            aria-label={tr("Khám phá các tính năng")}
          >
            {tabs.map((item, index) => (
              <button
                key={item.slug}
                role="tab"
                id={`${id}-tab-${item.slug}`}
                aria-selected={active === item.slug}
                aria-controls={`${id}-panel-${item.slug}`}
                tabIndex={active === item.slug ? 0 : -1}
                ref={(node) => {
                  buttons.current[index] = node;
                }}
                onKeyDown={(event) => changeTab(event, index)}
                onClick={() => selectTab(item.slug as PreviewKey)}
              >
                <ModuleIcon name={item.icon} size={19} />
                {tr(item.title)}
              </button>
            ))}
          </ScrollTabs>
          <div className="preview-sidebar-note">
            <span className="status-dot" />
            {neutral ? (
              tr("Từng khoản tiền, rõ mục đích.")
            ) : (
              <ThemeText name="storyNote" />
            )}
          </div>
        </aside>
        <div
          className="preview-workspace"
          ref={workspace}
          role="region"
          aria-label={tr("Nội dung xem thử ứng dụng")}
          tabIndex={0}
        >
          {tabs.map((item) => (
            <div
              key={item.slug}
              id={`${id}-panel-${item.slug}`}
              role="tabpanel"
              aria-labelledby={`${id}-tab-${item.slug}`}
              hidden={active !== item.slug}
              tabIndex={0}
            >
              {active === item.slug && (
                <>
                  <div className="preview-top">
                    <div className="preview-heading">
                      <div>
                        <h2>{tr(item.title)}</h2>
                        <span>{tr(selected.subtitle)}</span>
                      </div>
                      {!neutral &&
                        (active === "savings" || active === "investments") && (
                          <AssetScene kind={active} />
                        )}
                      {!neutral && active === "budgets" && (
                        <Garden variant="jar" />
                      )}
                      {!neutral && active === "income" && (
                        <Garden variant="harvest" />
                      )}
                      {!neutral && active === "funds" && <SafetyScene />}
                    </div>
                    <AnimatedDetails className="preview-help" key={active}>
                      <summary>
                        {tr("Hướng dẫn ·")}{" "}
                        {tr(
                          modules.find((item) => item.slug === active)!.title,
                        )}
                      </summary>
                      <p>{tr(helpPreview[active])}</p>
                      <small>
                        {tr(
                          "Mỗi mục có cách bắt đầu và giải thích số liệu. Mở Hướng dẫn khi cần các bước chi tiết.",
                        )}
                      </small>
                    </AnimatedDetails>
                    {active !== "overview" && (
                      <p
                        className="preview-period"
                        aria-label={tr("Kỳ minh họa cố định")}
                      >
                        {formatMonth(sample.period, locale)}
                      </p>
                    )}
                  </div>
                  <div className="preview-hero">
                    <dl>
                      <dt>{tr(selected.main.label)}</dt>
                      <dd>{show(selected.main)}</dd>
                    </dl>
                    {active === "overview" || active === "budgets" ? (
                      <JarPicture
                        size="large"
                        level={100 - sample.spentPercent}
                        hidden={hidden}
                      />
                    ) : (
                      <span className="preview-hero-icon" aria-hidden="true">
                        <ModuleIcon name={item.icon} size={28} />
                      </span>
                    )}
                    {active === "overview" && (
                      <p>
                        {tr("{0} mỗi ngày, còn {1} ngày", {
                          0: money(sample.perDay),
                          1: sample.daysLeft,
                        })}
                      </p>
                    )}
                  </div>
                  {active === "overview" ? (
                    <div className="preview-overview-grid">
                      <section
                        className="preview-lift"
                        aria-label={tr("Chi tiêu tháng này")}
                      >
                        <dl className="preview-figures">
                          <div>
                            <dt>{tr("Đã chi")}</dt>
                            <dd>{money(sample.spent)}</dd>
                          </div>
                          <div>
                            <dt>{tr("Tiền đã có trong hũ")}</dt>
                            <dd>{money(sample.put)}</dd>
                          </div>
                        </dl>
                        {!hidden && (
                          <>
                            {" "}
                            {bar(sample.spentPercent)}
                            <small>
                              {tr("Đã chi {0}% khi tháng đã qua {1}%", {
                                0: sample.spentPercent,
                                1: sample.monthPercent,
                              })}
                            </small>
                          </>
                        )}
                        {opener("budgets")}
                      </section>
                      <section>
                        <h3>{tr("Các sổ của bạn")}</h3>
                        <ul>
                          {books.map((book) => {
                            const page = modules.find(
                              (module) => module.slug === book.slug,
                            )!;
                            return (
                              <li key={book.slug}>
                                <span
                                  className="preview-row-emoji"
                                  aria-hidden="true"
                                >
                                  <ModuleIcon name={page.icon} size={21} />
                                </span>
                                <div className="preview-row-info">
                                  <strong>{tr(page.title)}</strong>
                                  <small>{tr(book.note)}</small>
                                </div>
                                <span className="preview-row-money">
                                  {money(book.money)}
                                </span>
                                {opener(book.slug)}
                              </li>
                            );
                          })}
                        </ul>
                      </section>
                      <section>
                        <h3>{tr("Mục tiêu")}</h3>
                        <dl className="preview-figures">
                          <div>
                            <dt>{tr(data.goals.main.label)}</dt>
                            <dd>{money(sample.goal.current)}</dd>
                          </div>
                          <div>
                            <dt>{tr("Còn thiếu")}</dt>
                            <dd>{money(data.goals.figures[0].money)}</dd>
                          </div>
                        </dl>
                        {bar(data.goals.rows[0].percent)}
                        {opener("goals")}
                      </section>
                      <p>
                        {tr(
                          "Minh họa · Các giá trị không cộng thành tài sản ròng.",
                        )}
                      </p>
                    </div>
                  ) : (
                    <>
                      <dl className="preview-metrics preview-figures preview-lift">
                        {selected.figures.map((figure) => (
                          <div key={figure.label}>
                            <dt>{tr(figure.label)}</dt>
                            <dd>{show(figure)}</dd>
                          </div>
                        ))}
                      </dl>
                      <div className="preview-detail-grid">
                        <div className="preview-rows">
                          <div className="preview-table-heading">
                            <span>{tr(selected.columns[0])}</span>
                            <span>{tr(selected.columns[1])}</span>
                          </div>
                          {selected.rows.map((row) => (
                            <div className="preview-row" key={row.name}>
                              {active === "budgets" ? (
                                <JarPicture
                                  level={100 - row.percent}
                                  hidden={hidden}
                                >
                                  {row.emoji}
                                </JarPicture>
                              ) : (
                                <span
                                  className="preview-row-emoji"
                                  aria-hidden="true"
                                >
                                  {neutral || !row.emoji ? (
                                    <ModuleIcon name={item.icon} size={21} />
                                  ) : active === "funds" ? (
                                    <ThemeIcon size={21} />
                                  ) : (
                                    row.emoji
                                  )}
                                </span>
                              )}
                              <div className="preview-row-info">
                                <strong>{tr(row.name)}</strong>
                                <small>
                                  {tr((hidden && row.hiddenNote) || row.note, {
                                    0: row.percent,
                                  })}
                                </small>
                                {bar(row.percent)}
                              </div>
                              <span className="preview-row-money">
                                {money(row.amount)}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="preview-chart">
                          <span>{tr(selected.chartLabel)}</span>
                          {active === "goals" ? (
                            <p className="preview-goal-plan">
                              <strong>
                                {money(sample.goal.monthly)}
                                {tr("/tháng")}
                              </strong>
                              {tr("Còn khoảng 12 tháng là đủ.")}
                            </p>
                          ) : active === "funds" ? (
                            neutral ? (
                              <div className="preview-months">
                                {Array.from(
                                  { length: sample.fundTarget },
                                  (_, index) => (
                                    <JarPicture
                                      key={index}
                                      level={
                                        index < sample.fundMonths ? 100 : 0
                                      }
                                      hidden={false}
                                    />
                                  ),
                                )}
                              </div>
                            ) : (
                              <ProgressScene fund="emergency" percent="50" />
                            )
                          ) : active === "reports" ? (
                            <>
                              <div className="preview-legend">
                                <span data-flow="income">{tr("Thu")}</span>
                                <span data-flow="spent">{tr("Chi")}</span>
                              </div>
                              {columns(sample.flow)}
                            </>
                          ) : (
                            columns(selected.bars.map((height) => [height]))
                          )}
                          <small>{tr("Số liệu minh họa cố định")}</small>
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          ))}
          {active === "overview" && (
            <div className="preview-quote">
              <QuoteCard
                quote={{
                  id: "illustrative-quote",
                  topic: "money",
                  vi: "Trước khi mua, thử để món đồ trong giỏ một đêm.",
                  en: "Before you buy, try leaving it in the cart overnight.",
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
