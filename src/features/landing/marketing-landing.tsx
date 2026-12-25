"use client";
import { AnimatedDetails } from "@/components/animated-details";
import { StatusBadge } from "@/components/status-badge";
import { useI18n } from "@/i18n/provider";

import {
  workspaceComfortSummary,
  pageHelpSummary,
  languageSummary,
  modules,
  moduleStatusLabels,
  publicHomeSummary,
} from "@/features/catalog";
import {
  ArrowUpRight,
  Check,
  EyeOff,
  Fingerprint,
  Layers3,
  MoveUpRight,
} from "lucide-react";
import Link from "next/link";
import {
  FeatureGrid,
  IntroFinal,
  IntroHeading,
  IntroHero,
  type FeatureCopy,
} from "./intro-parts";
import { ProductPreview } from "./product-preview";

function BeginLink({ children = "Bắt đầu sử dụng" }: { children?: string }) {
  const { t: tr } = useI18n("landing");
  return (
    <Link
      className="intro-button"
      href="/login?next=%2Foverview"
      prefetch={false}
    >
      {tr(children)}
      <ArrowUpRight size={19} aria-hidden="true" />
    </Link>
  );
}

const featureCopy: FeatureCopy = {
  budgets: { heading: "Chi tiêu có chủ đích." },
  income: { heading: "Rõ từng khoản thu." },
  savings: { heading: "Tích lũy có hành trình, giao dịch rõ từng kỳ." },
  investments: { heading: "Hiểu từng khoản đầu tư." },
  funds: { heading: "Chủ động trước bất ngờ." },
  goals: { heading: "Từ mong muốn đến từng tháng góp." },
  reports: { heading: "Thu nhiều hơn hay chi nhiều hơn, nhìn là biết." },
};

export function MarketingLanding() {
  const { t: tr } = useI18n("landing");
  return (
    <>
      <IntroHero
        titleId="marketing-title"
        tagline={tr("Làm chủ tiền bạc. Sống trọn điều bạn muốn.")}
        title={tr("Biết ngay tháng này còn tiêu được bao nhiêu.")}
        lead={tr(
          "Financial Manager giúp bạn quản lý tài chính cá nhân: theo dõi thu nhập, chia hũ chi tiêu, tích lũy tiết kiệm và ghi nhận đầu tư. Từ những khoản thu chi mỗi ngày đến các dự định dài lâu.",
        )}
        start={<BeginLink />}
      >
        <ul className="intro-notes">
          <li>
            <Check size={18} aria-hidden="true" />
            {tr("Xem thử ngay, không cần tài khoản.")}
          </li>
          <li>
            <Check size={18} aria-hidden="true" />
            <span>
              {tr("Không cần liên kết ngân hàng.")}{" "}
              <Link href="/privacy">{tr("Ai xem được dữ liệu của bạn?")}</Link>
            </span>
          </li>
        </ul>
      </IntroHero>

      <ul
        className="intro-benefits landing-container"
        aria-label={tr("Lợi ích sản phẩm")}
      >
        <li>
          <Layers3 size={22} aria-hidden="true" />
          {tr("Thu, chi và tích lũy trong một nơi")}
        </li>
        <li>
          <EyeOff size={22} aria-hidden="true" />
          {tr("Chủ động che số tiền khi cần")}
        </li>
        <li>
          <Fingerprint size={22} aria-hidden="true" />
          {tr("Không gian riêng sau đăng nhập")}
        </li>
      </ul>

      <section
        className="intro-section landing-container"
        id="trai-nghiem"
        aria-labelledby="marketing-preview-title"
      >
        <IntroHeading
          id="marketing-preview-title"
          title={
            <>
              {tr("Bớt đoán.")} {tr("Hiểu rõ hơn.")}
            </>
          }
        >
          {tr(
            "Tháng này nhận bao nhiêu? Các hũ còn lại thế nào? Chọn từng mục để xem thử, bấm con mắt để che số tiền. Mọi con số là minh họa cố định.",
          )}
        </IntroHeading>
        <ProductPreview appearance="marketing" />
      </section>

      <section
        className="intro-section landing-container"
        aria-labelledby="marketing-features-title"
      >
        <IntroHeading
          id="marketing-features-title"
          title={
            <>
              {tr("Quản lý thu chi,")} {tr("tiết kiệm và đầu tư.")}
            </>
          }
        >
          {tr(
            "Bắt đầu từ một khoản thu, một hũ chi tiêu. Thêm những mảnh ghép khác khi bạn sẵn sàng.",
          )}
        </IntroHeading>
        <FeatureGrid copy={featureCopy} />
      </section>

      <section
        className="intro-band"
        id="cau-chuyen"
        aria-labelledby="marketing-story-title"
      >
        <div className="landing-container intro-story">
          <div>
            <h2 id="marketing-story-title">
              {tr("Tiền có kế hoạch.")}
              <br />
              {tr("Bạn có khoảng thở.")}
            </h2>
            <p>
              {tr(
                "Financial Manager bắt đầu từ một nhu cầu rất thật: có một công cụ mà chính mình muốn mở mỗi ngày. Ít rối hơn, rõ ràng hơn, gần với cuộc sống hơn.",
              )}
            </p>
            <a className="intro-text-link" href="#trai-nghiem">
              {tr("Tìm điểm bắt đầu của bạn")}{" "}
              <MoveUpRight size={18} aria-hidden="true" />
            </a>
          </div>
          <ol className="intro-steps">
            <li>
              <div>
                <h3>{tr("Nhìn lại điều đang có")}</h3>
                <p>
                  {tr(
                    "Ghi nhận thu nhập, khoản chi và phần tích lũy để hiểu tình hình hiện tại.",
                  )}
                </p>
              </div>
            </li>
            <li>
              <div>
                <h3>{tr("Chia trước, chi sau")}</h3>
                <p>
                  {tr(
                    "Mỗi hũ có một mục đích. Ngân hàng, ví hay tiền mặt là nơi giữ tiền; ứng dụng giúp bạn tổng hợp, không chuyển tiền.",
                  )}
                </p>
              </div>
            </li>
            <li>
              <div>
                <h3>{tr("Điều chỉnh theo cuộc sống")}</h3>
                <p>
                  {tr(
                    "Xem lại lịch sử, cập nhật kế hoạch và từng bước chuẩn bị cho điều phía trước.",
                  )}
                </p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section
        className="landing-container intro-section faq-section"
        id="dang-phat-trien"
        aria-labelledby="marketing-details-title"
      >
        <div className="faq-section-intro">
          <h2 id="marketing-details-title">
            {tr("Hiểu sản phẩm.")}
            <br />
            {tr("An tâm bắt đầu.")}
          </h2>
          <p>
            {tr(
              "Những điều có thể bạn muốn biết trước khi mở không gian của mình.",
            )}
          </p>
          <StatusBadge tone="info" className="intro-stage">
            {tr("Sản phẩm đang phát triển")}
          </StatusBadge>
        </div>
        <div className="faq-list">
          <AnimatedDetails>
            <summary>{tr("Tôi có thể sử dụng những gì hôm nay?")}</summary>
            <div className="faq-answer">
              <p>
                {tr(
                  "Thu nhập, Chi tiêu, Tiết kiệm, Đầu tư, Quỹ an toàn và Mục tiêu đã có trong bản hiện tại.",
                )}
              </p>
              <div className="faq-status-list">
                {modules
                  .filter((item) => item.status !== "planned")
                  .map((item) => (
                    <p key={item.slug}>
                      <span>{tr(item.title)}</span>
                      <small>{tr(moduleStatusLabels[item.status])}</small>
                    </p>
                  ))}
              </div>
              <p>
                {tr(
                  "Tổng quan có 10 thẻ thông tin tùy chỉnh cho năm chức năng; chưa có tổng tài sản ròng toàn hệ thống. Các mục",
                )}{" "}
                {modules
                  .filter((item) => item.status === "planned")
                  .map((item) => tr(item.title))
                  .join(", ")}{" "}
                {tr("đang phát triển.")}
              </p>
            </div>
          </AnimatedDetails>
          <AnimatedDetails>
            <summary>
              {tr("Có cần liên kết tài khoản ngân hàng không?")}
            </summary>
            <div className="faq-answer">
              <p>
                {tr(
                  "Không. Bạn chủ động ghi nhận và theo dõi số liệu. Ứng dụng chưa kết nối ngân hàng và không thực hiện chuyển tiền.",
                )}
              </p>
            </div>
          </AnimatedDetails>
          <AnimatedDetails>
            <summary>{tr("Bắt đầu sử dụng như thế nào?")}</summary>
            <div className="faq-answer">
              <p>
                {tr(
                  "Đăng nhập bằng mã 8 chữ số gửi qua email. Mã dùng một lần, có hiệu lực 30 phút. Chọn một mục bạn muốn quản lý trước; nút Hướng dẫn cạnh tiêu đề giúp bạn tìm hiểu thuật ngữ và từng thao tác.",
                )}
              </p>
              <p>{tr(pageHelpSummary)}</p>
              <p>{tr(publicHomeSummary)}</p>
              <p>{tr(workspaceComfortSummary)}</p>
            </div>
          </AnimatedDetails>
          <AnimatedDetails>
            <summary>{tr("Dữ liệu lưu ở đâu, ai xem được?")}</summary>
            <div className="faq-answer">
              <p>
                {tr(
                  "Dữ liệu nằm trong cơ sở dữ liệu ở Singapore. Người dùng khác không xem được; người vận hành có quyền quản trị nên về kỹ thuật có thể xem.",
                )}{" "}
                <Link href="/privacy">
                  {tr("Đọc đầy đủ và cách xóa tài khoản")}
                </Link>
              </p>
            </div>
          </AnimatedDetails>
          <AnimatedDetails>
            <summary>{tr("Tôi có thể tự giữ bản sao dữ liệu không?")}</summary>
            <div className="faq-answer">
              <p>
                {tr(
                  "Có. Trong Cài đặt, tải bản sao lưu và khôi phục vào tài khoản trống. Xem trạng thái từng mục và mở chi tiết dữ liệu khi cần; bạn có thể làm trống tài khoản sau khi tải bản sao lưu và xác nhận xóa. File không có mật khẩu; hãy giữ ở nơi an toàn.",
                )}
              </p>
            </div>
          </AnimatedDetails>
          <AnimatedDetails>
            <summary>{tr("Có thể dùng tiếng Anh không?")}</summary>
            <div className="faq-answer">
              <p>{tr(languageSummary)}</p>
            </div>
          </AnimatedDetails>
          <AnimatedDetails>
            <summary>{tr("Có dùng được trên điện thoại không?")}</summary>
            <div className="faq-answer">
              <p>
                {tr(
                  "Bạn có thể dùng trên điện thoại và máy tính, hoặc thêm ứng dụng vào màn hình chính nếu trình duyệt hỗ trợ. Cần có mạng để nhập và lưu dữ liệu. Sau khi lưu, số liệu cập nhật trong kỳ đang xem.",
                )}
              </p>
            </div>
          </AnimatedDetails>
          <AnimatedDetails>
            <summary>{tr("Các con số trên trang này là của ai?")}</summary>
            <div className="faq-answer">
              <p>
                {tr(
                  "Đây là dữ liệu minh họa cố định. Bản xem thử không đọc tài chính của bạn và không lưu thao tác vào tài khoản.",
                )}
              </p>
            </div>
          </AnimatedDetails>
        </div>
      </section>

      <IntroFinal
        titleId="marketing-final-title"
        title={
          <>
            {tr("Ngày mai rõ ràng hơn.")}
            <br />
            {tr("Bắt đầu từ hôm nay.")}
          </>
        }
        lead={tr("Một khoản thu. Một hũ chi tiêu. Một bước chủ động.")}
        start={<BeginLink>Mở không gian của bạn</BeginLink>}
      />
    </>
  );
}
