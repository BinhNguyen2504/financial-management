"use client";
import { QuoteCard } from "@/features/quotes/card";
import { AnimatedDetails } from "@/components/animated-details";
import { StatusBadge } from "@/components/status-badge";
import { formatMoney } from "@/i18n/format";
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
import { LabelName } from "@/features/expenses/label-visual";
import { ProgressScene } from "@/features/funds/progress-scene";
import { ArrowDownLeft, ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";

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
// Fixed illustrative data, including in server-rendered public SEO content.
// Never substitute account data or fetch financial APIs for this preview.
const illustrativeGoal = {
  target: "100000000",
  current: "40000000",
  monthly: "5000000",
};
const illustrativeReport = { income: "28500000", spending: "12000000" };
const data = {
  reports: {
    title: "Báo cáo tổng hợp, so sánh và đối chiếu từng sổ.",
    subtitle:
      "Thu–chi minh họa; trong ứng dụng còn có tài sản đã ghi nhận và sức khỏe tài chính.",
    label: "Thu nhập đã ghi nhận",
    value: illustrativeReport.income,
    secondary: "Chênh lệch theo sổ",
    secondaryValue: (
      BigInt(illustrativeReport.income) - BigInt(illustrativeReport.spending)
    ).toString(),
    columns: ["Nguồn số liệu", "Số tiền VND"],
    rows: [
      {
        name: "Thu nhập",
        note: "Tổng thực nhận",
        emoji: "",
        amount: illustrativeReport.income,
        percent: 100,
      },
      {
        name: "Chi tiêu",
        note: "Chi tiêu theo sổ hũ",
        emoji: "",
        amount: illustrativeReport.spending,
        percent: 42,
      },
    ],
    chartLabel:
      "Thu–chi minh họa; trong ứng dụng còn có tài sản đã ghi nhận và sức khỏe tài chính.",
    bars: [
      100,
      Number(
        (BigInt(illustrativeReport.spending) * 100n) /
          BigInt(illustrativeReport.income),
      ),
    ],
  },
  goals: {
    title: "Mua xe, từng bước chuẩn bị.",
    subtitle: "Sổ riêng và kế hoạch góp; số liệu minh họa cố định.",
    label: "Đã chuẩn bị cho Mua xe",
    value: illustrativeGoal.current,
    secondary: "Còn thiếu",
    secondaryValue: (
      BigInt(illustrativeGoal.target) - BigInt(illustrativeGoal.current)
    ).toString(),
    columns: ["Mục tiêu", "Đã đạt"],
    rows: [
      {
        name: "Mua xe",
        note: "Sổ riêng · 40 / 100 triệu",
        emoji: "",
        amount: illustrativeGoal.current,
        percent: Number(
          (BigInt(illustrativeGoal.current) * 100n) /
            BigInt(illustrativeGoal.target),
        ),
      },
    ],
    chartLabel: "Kế hoạch góp minh họa",
    bars: [],
  },
  overview: {
    title: "Tổng quan",
    subtitle: "Theo dõi tiền đã thu, đã chi và các khoản bạn đang tích lũy.",
    label: "Tổng thực nhận",
    value: "28500000",
    secondary: "Thẻ thông tin mặc định",
    secondaryValue: "7",
    columns: ["Module", "Giá trị minh họa"],
    rows: [],
    chartLabel: "",
    bars: [],
  },
  funds: {
    title: "Từng bước vun đắp sự an tâm.",
    subtitle: "Chuẩn bị từng quỹ dự phòng theo nhu cầu sinh hoạt của bạn.",
    label: "Tổng dự phòng",
    value: "42750000",
    secondary: "Quỹ khẩn cấp đủ trang trải",
    secondaryValue: "3 tháng",
    columns: ["Quỹ an toàn", "Đã dự phòng"],
    rows: [
      {
        name: "Quỹ khẩn cấp",
        note: "27 / 54 triệu · Hoàn thành 50%",
        emoji: "🌳",
        amount: "27000000",
        percent: 50,
      },
      {
        name: "Quỹ phát sinh",
        note: "6,75 / 9 triệu · Hoàn thành 75%",
        emoji: "☂️",
        amount: "6750000",
        percent: 75,
      },
      {
        name: "Quỹ chi dự kiến",
        note: "9 / 18 triệu · Hoàn thành 50%",
        emoji: "🌉",
        amount: "9000000",
        percent: 50,
      },
    ],
    chartLabel: "EMERGENCY · CÂY ĐANG LỚN",
    bars: [0, 0, 0, 0, 0, 0],
  },
  income: {
    title: "Những điều bạn đã làm được.",
    subtitle:
      "Thu cố định và phát sinh phân biệt rõ; khoản chưa nhập có nhắc bổ sung.",
    label: "Tổng thực nhận",
    value: "28500000",
    secondary: "Nguồn thu trong tháng",
    secondaryValue: "2 nguồn",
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
    chartLabel: "THỰC NHẬN THEO THÁNG",
    bars: [45, 58, 50, 72, 64, 86],
  },
  budgets: {
    title: "Chăm chút cho tháng của bạn.",
    subtitle:
      "Bỏ tiền vào hũ đầu tháng, bấm Vừa chi mỗi lần chi và nhìn số còn lại của từng hũ.",
    label: "Kế hoạch tháng",
    value: "12000000",
    secondary: "Số còn trong hũ",
    secondaryValue: "4650000",
    columns: ["Hũ chi tiêu", "Còn trong hũ"],
    rows: [
      {
        name: "Sinh hoạt",
        note: "Chi hàng tháng · Đã dùng 65%",
        emoji: "🏡",
        amount: "2450000",
        percent: 65,
      },
      {
        name: "Chăm sóc bản thân",
        note: "Chi hàng tháng · Đã dùng 56%",
        emoji: "🌷",
        amount: "2200000",
        percent: 56,
      },
    ],
    chartLabel: "ĐÃ CHI THEO THÁNG",
    bars: [60, 48, 72, 55, 68, 52],
  },
  investments: {
    title: "Nhìn rõ những khoản đang đầu tư.",
    subtitle:
      "Tổng giá trị gồm tài sản đã mua và tiền chờ riêng của khoản đầu tư.",
    label: "Tài sản trong Đầu tư",
    value: "11000000",
    secondary: "Khoản đầu tư và ví",
    secondaryValue: "1 khoản đầu tư · 1 ví",
    columns: ["Khoản đầu tư", "Tổng giá trị hiện tại"],
    rows: [
      {
        name: "Cổ phiếu",
        note: "Tài sản 8 triệu + tiền chờ 3 triệu · Vốn 7 triệu · Lãi 1 triệu",
        emoji: "📈",
        amount: "11000000",
        percent: 100,
      },
    ],
    chartLabel: "TÀI SẢN ĐẦU TƯ CUỐI THÁNG",
    bars: [45, 55, 52, 68, 80, 85],
  },
  savings: {
    title: "Những điều đang lớn lên.",
    subtitle:
      "Đối chiếu giao dịch theo tháng, kỳ báo cáo và lịch sử thay đổi theo dòng thời gian.",
    label: "Tài sản trong Tiết kiệm",
    value: "85000000",
    secondary: "Khoản tiết kiệm đang theo dõi",
    secondaryValue: "2 khoản tiết kiệm",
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
    chartLabel: "TÀI SẢN TIẾT KIỆM CUỐI THÁNG",
    bars: [30, 42, 50, 62, 75, 90],
  },
} as const;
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
  const selected = data[active];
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
  function cardHeading(title: string, key: PreviewKey) {
    return (
      <header>
        <h3>{tr(title)}</h3>
        <button
          type="button"
          onClick={() => openPreview(key)}
          aria-label={`${tr("Mở")} ${tr(modules.find((item) => item.slug === key)!.title)}`}
        >
          {tr("Mở")} <ArrowUpRight size={14} aria-hidden="true" />
        </button>
      </header>
    );
  }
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
          <div className="preview-quote">
            <QuoteCard
              quote={{
                id: "illustrative-quote",
                topic: "goals",
                vi: "Một bước nhỏ hôm nay cũng xứng đáng được ghi nhận.",
                en: "One small step today deserves to be recognised.",
              }}
            />
          </div>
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
                      {tr(modules.find((item) => item.slug === active)!.title)}
                    </summary>
                    <p>{tr(helpPreview[active])}</p>
                    <small>
                      {tr(
                        "Mỗi mục có cách bắt đầu và giải thích số liệu. Mở Hướng dẫn khi cần các bước chi tiết.",
                      )}
                    </small>
                  </AnimatedDetails>
                  <div
                    className="preview-workspace-top"
                    hidden={active === "overview"}
                  >
                    <dl
                      className="preview-period"
                      aria-label={tr("Kỳ minh họa cố định")}
                    >
                      <div>
                        <dt>{tr("Năm")}</dt>
                        <dd>2026</dd>
                      </div>
                      <div>
                        <dt>{tr("Tháng")}</dt>
                        <dd>{tr("Tháng")} 6</dd>
                      </div>
                    </dl>
                  </div>
                  {active === "overview" ? (
                    <div className="preview-overview-grid">
                      <section>
                        {cardHeading("Chi tiêu tháng này", "budgets")}
                        <small>{tr("Còn trong các hũ chi tháng này")}</small>
                        <strong>{money(data.budgets.secondaryValue)}</strong>
                        <span>
                          {tr("Đã chi")} · {money("7350000")}
                        </span>
                      </section>
                      <section>
                        {cardHeading("Thu nhập tháng này", "income")}
                        <small>{tr("Tổng thực nhận")}</small>
                        <strong>{money(data.income.value)}</strong>
                      </section>
                      <section>
                        {cardHeading("Mục tiêu", "goals")}
                        <small>{tr(data.goals.label)}</small>
                        <strong>{money(data.goals.value)}</strong>
                        <span>
                          {tr("Còn thiếu")} · {money(data.goals.secondaryValue)}
                        </span>
                      </section>
                      <section>
                        {cardHeading("Tiết kiệm hiện tại", "savings")}
                        <small>{tr("Theo định giá đã nhập")}</small>
                        <strong>{money(data.savings.value)}</strong>
                      </section>
                      <section>
                        {cardHeading("Đầu tư hiện tại", "investments")}
                        <small>{tr("Gồm khoản đầu tư và tiền chờ")}</small>
                        <strong>{money(data.investments.value)}</strong>
                        <span>
                          {tr("Lãi/lỗ phần đang giữ")} · {money("1000000")}
                        </span>
                      </section>
                      <section>
                        {cardHeading("Quỹ an toàn", "funds")}
                        <strong>{money(data.funds.value)}</strong>
                        <small>
                          {tr("Quỹ khẩn cấp đủ trang trải")} ·{" "}
                          {tr(data.funds.secondaryValue)}
                        </small>
                      </section>
                      <p>
                        {tr(
                          "Minh họa · Các giá trị không cộng thành tài sản ròng.",
                        )}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="preview-metrics">
                        <div>
                          <span>{tr(selected.label)}</span>
                          <strong>{money(selected.value)}</strong>
                          <small>
                            <ArrowDownLeft size={14} aria-hidden="true" />
                            {tr("Tháng 06 · Dữ liệu mẫu")}
                          </small>
                        </div>
                        <div>
                          <span>{tr(selected.secondary)}</span>
                          <strong>
                            {active === "budgets" ||
                            active === "goals" ||
                            active === "reports"
                              ? money(selected.secondaryValue)
                              : tr(selected.secondaryValue)}
                          </strong>
                          <small>
                            <ArrowUpRight size={14} aria-hidden="true" />
                            {tr("Theo nhịp của bạn")}
                          </small>
                        </div>
                      </div>
                      <div className="preview-detail-grid">
                        <div
                          className={`preview-rows${active === "reports" ? " preview-report-table" : ""}`}
                        >
                          <div className="preview-table-heading">
                            <span>{tr(selected.columns[0])}</span>
                            <span>{tr(selected.columns[1])}</span>
                          </div>
                          {selected.rows.map((row) => (
                            <div className="preview-row" key={tr(row.name)}>
                              {active === "budgets" ? (
                                <JarPicture
                                  level={100 - row.percent}
                                  hidden={hidden}
                                >
                                  {!neutral && row.emoji}
                                </JarPicture>
                              ) : (
                                <span
                                  className="preview-row-emoji"
                                  aria-hidden="true"
                                >
                                  {neutral || active === "goals" ? (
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
                                  {active === "funds"
                                    ? tr("Hoàn thành {0}%", { 0: row.percent })
                                    : hidden && active === "investments"
                                      ? tr(
                                          "Tài sản và tiền chờ của cùng khoản đầu tư",
                                        )
                                      : tr(row.note)}
                                </small>
                                {active === "budgets" && (
                                  <span className="preview-payment">
                                    <LabelName
                                      name={
                                        row.name === "Sinh hoạt"
                                          ? "Timo"
                                          : "HSBC"
                                      }
                                    />
                                  </span>
                                )}
                                <span
                                  className="preview-progress"
                                  hidden={
                                    active === "funds" || active === "budgets"
                                  }
                                >
                                  <i style={{ width: `${row.percent}%` }} />
                                </span>
                              </div>
                              <span className="preview-row-money">
                                {money(row.amount)}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div
                          className={`preview-chart ${active === "funds" ? "preview-chart-funds" : ""}`}
                        >
                          <span>
                            {neutral && active === "funds"
                              ? tr("EMERGENCY · TIẾN ĐỘ DỰ PHÒNG")
                              : tr(selected.chartLabel)}
                          </span>
                          {active === "goals" ? (
                            <div className="goal-preview-plan">
                              <span>{tr("Kế hoạch góp")}</span>
                              <strong>
                                {money(illustrativeGoal.monthly)}
                                {tr("/tháng")}
                              </strong>
                              <p>
                                {tr(
                                  "Cần thêm 60 triệu, dự định góp 5 triệu mỗi tháng trong 12 tháng.",
                                )}
                              </p>
                            </div>
                          ) : active === "funds" ? (
                            <>
                              {neutral ? (
                                <div
                                  className="marketing-fund-progress"
                                  role="img"
                                  aria-label={tr(
                                    "Quỹ khẩn cấp đã chuẩn bị 50% mục tiêu",
                                  )}
                                >
                                  <span>
                                    50<small>%</small>
                                  </span>
                                </div>
                              ) : (
                                <ProgressScene fund="emergency" percent="50" />
                              )}
                              <p>
                                {tr("Đã chuẩn bị 50% · Mức sinh hoạt")}{" "}
                                {money("9000000")}
                                {tr("/tháng")}
                              </p>
                            </>
                          ) : (
                            <div
                              className="preview-bars"
                              role="img"
                              aria-label={tr(
                                active === "budgets"
                                  ? "Minh họa mức đã chi khác nhau qua sáu tháng"
                                  : "Minh họa xu hướng qua sáu tháng",
                              )}
                            >
                              {selected.bars.map((height, index) => (
                                <div key={index}>
                                  <i style={{ height: `${height}%` }} />
                                  <small>{tr("T{0}", { 0: index + 1 })}</small>
                                </div>
                              ))}
                            </div>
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
        </div>
      </div>
    </div>
  );
}
