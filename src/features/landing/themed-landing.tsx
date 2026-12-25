"use client";
import { AnimatedDetails } from "@/components/animated-details";
import { StatusBadge } from "@/components/status-badge";
import { useI18n } from "@/i18n/provider";

import { Garden } from "@/components/garden";
import { ThemeIcon, ThemeText } from "@/components/theme-decoration";
import {
  workspaceComfortSummary,
  languageSummary,
  modules,
  moduleStatusLabels,
  pageHelpSummary,
} from "@/features/catalog";
import Link from "next/link";
import { StartLink } from "@/features/landing/account-actions";
import { ProductPreview } from "@/features/landing/product-preview";
import {
  FeatureGrid,
  IntroFinal,
  IntroHeading,
  IntroHero,
  type FeatureCopy,
} from "@/features/landing/intro-parts";
import { Check, EyeOff, Fingerprint } from "lucide-react";

const benefits: FeatureCopy = {
  funds: {
    heading: "Vun đắp nền tảng an tâm.",
    detail: "Chi phí sinh hoạt · Ba quỹ · Tiến độ trực quan",
  },
  income: {
    heading: "Biết rõ tiền đến từ đâu.",
    detail: "Thực nhận rõ ràng · Báo cáo theo kỳ",
  },
  budgets: {
    heading: "Mỗi hũ, một mục đích.",
    detail: "Hũ chi tháng · Hũ tích lũy · Ghi sử dụng tiền tích lũy",
  },
  investments: {
    heading: "Hiểu rõ vốn và giá trị hiện tại.",
    detail: "Khoản đầu tư · Tiền chờ · Lãi/lỗ",
  },
  savings: {
    heading: "Nhìn thấy hành trình tích lũy.",
    detail:
      "Tiền · Sổ tiền gửi · Vàng · Khoản tiết kiệm và giao dịch rõ từng cột",
  },
  goals: {
    heading: "Từ mong muốn đến từng tháng góp.",
    detail: "Hạn · Mức góp mỗi tháng · Thứ tự ưu tiên",
  },
  reports: {
    heading: "Thu nhiều hơn hay chi nhiều hơn, nhìn là biết.",
    detail: "Tháng, quý, năm · Sức khỏe tài chính · Xuất bảng",
  },
};

export function ThemedLanding() {
  const { t: tr } = useI18n("landing");
  return (
    <>
      <IntroHero
        titleId="landing-title"
        tagline={tr("Tài chính cá nhân, theo nhịp của bạn")}
        title={tr("Một nơi rõ ràng hơn cho tài chính của bạn.")}
        lead={tr(
          "Hiểu tiền mình kiếm được. Chủ động với những khoản chi. Vun đắp điều mình muốn giữ lại.",
        )}
        start={<StartLink />}
      />

      <section
        className="intro-section landing-container"
        id="trai-nghiem"
        aria-label={tr("Khám phá giao diện")}
      >
        <ProductPreview />
        <p className="intro-caption">
          {tr(
            "Khám phá từng sổ với dữ liệu minh họa. Từ Tổng quan, chọn một sổ để xem chi tiết hoặc thử che số tiền.",
          )}
        </p>
      </section>

      <section
        className="intro-section landing-container"
        aria-labelledby="features-title"
      >
        <IntroHeading
          id="features-title"
          title={
            <>
              {tr("Từng mảnh ghép.")} {tr("Một bức tranh rõ hơn.")}
            </>
          }
        >
          {tr("Không cần thay đổi mọi thứ trong một ngày.")}{" "}
          {tr("Bắt đầu từ điều bạn muốn hiểu rõ hơn hôm nay.")}
        </IntroHeading>
        <FeatureGrid copy={benefits} />
        <ul className="intro-benefits">
          <li>
            <EyeOff size={22} aria-hidden="true" />
            {tr("Che số tiền khi cần riêng tư")}
          </li>
          <li>
            <Fingerprint size={22} aria-hidden="true" />
            {tr("Không gian riêng sau đăng nhập")}
          </li>
          <li>
            <ThemeIcon size={22} kind="sprout" />
            {tr("Năm chủ đề, sáng/tối theo bạn")}
          </li>
        </ul>
      </section>

      <section
        className="intro-band"
        id="cau-chuyen"
        aria-labelledby="story-title"
      >
        <div className="landing-container intro-story">
          <div className="story-art">
            <Garden variant="garden" />
            <span className="story-art-note">
              <ThemeText name="storyNote" />
            </span>
          </div>
          <div className="story-copy">
            <h2 id="story-title">
              {tr("Một công cụ để")}
              <br />
              {tr("chính mình muốn dùng.")}
            </h2>
            <p>
              {tr(
                "Financial Manager bắt đầu từ nhu cầu quản lý tài chính cá nhân: biết tháng này nhận được bao nhiêu, những hũ chi tiêu còn lại thế nào và phần tích lũy đang đi đến đâu.",
              )}
            </p>
            <p>
              {tr(
                "Từ nhu cầu đó, từng phần được xây dựng để việc nhìn lại tiền bạc trở nên rõ ràng, liền mạch và gần với cách sử dụng mỗi ngày.",
              )}
            </p>
            <div className="story-note">
              {tr("Không cần một bức tranh hoàn hảo.")}
              <br />
              {tr("Chỉ cần hiểu rõ hơn từng chút một.")}
            </div>
          </div>
        </div>
      </section>

      <section
        className="landing-container intro-section"
        id="dang-phat-trien"
        aria-labelledby="development-title"
      >
        <IntroHeading
          id="development-title"
          title={
            <>
              {tr("Có gì hôm nay,")} {tr("và điều gì ở phía trước.")}
            </>
          }
        >
          {tr(
            "Ứng dụng vẫn đang phát triển. Cùng nhìn lại những gì đã có trong phiên bản hiện tại và những phần đang tiếp tục được xây dựng.",
          )}
        </IntroHeading>
        <div className="development-grid">
          <div className="development-current">
            <h3>{tr("Có trong bản hiện tại")}</h3>
            {modules
              .filter((item) => item.status !== "planned")
              .map((item) => (
                <div className="development-row" key={item.slug}>
                  <Check size={17} aria-hidden="true" />
                  <span>{tr(item.title)}</span>
                  {/* The title already says it for the rest. */}
                  {item.status !== "implemented" && (
                    <small>{tr(moduleStatusLabels[item.status])}</small>
                  )}
                </div>
              ))}
            <p>
              {tr(
                "Tổng quan có 10 thẻ thông tin tùy chỉnh cho Thu nhập, Chi tiêu, Tiết kiệm, Đầu tư và Quỹ an toàn. Báo cáo chung tổng hợp theo kỳ, cộng tài sản đã ghi nhận và xếp mức từng chỉ số sức khỏe tài chính; chưa có tổng tài sản ròng toàn hệ thống.",
              )}
            </p>
          </div>
          <div className="development-next">
            <h3>{tr("Những mảnh ghép tiếp theo")}</h3>
            <div className="planned-tags">
              {modules
                .filter((item) => item.status === "planned")
                .map((item) => (
                  <StatusBadge
                    key={item.slug}
                    size="compact"
                    tone="info"
                    icon={false}
                  >
                    {tr(item.title)}
                  </StatusBadge>
                ))}
            </div>
            <p>
              {tr(
                "Đây là định hướng phát triển, chưa phải tính năng sẵn sàng sử dụng. Kết nối ngân hàng và nhập liệu ngoại tuyến hiện chưa có.",
              )}
            </p>
          </div>
        </div>
      </section>

      <section
        className="landing-container intro-section faq-section"
        aria-labelledby="faq-title"
      >
        <div className="faq-section-intro">
          <h2 id="faq-title">{tr("Một vài điều bạn có thể muốn biết")}</h2>
          <p>{tr("Tìm câu trả lời để bắt đầu tự tin hơn.")}</p>
        </div>
        <div className="faq-list">
          <AnimatedDetails>
            <summary>
              {tr("Tôi chưa quen các khái niệm tài chính, bắt đầu thế nào?")}
            </summary>
            <p>
              {tr(pageHelpSummary)}{" "}
              {tr(
                "Mở nút Hướng dẫn cạnh tiêu đề trang hoặc phần giải thích cạnh thuật ngữ. Ô tìm trong Hướng dẫn tra cứu mọi trang, gõ không dấu cũng được. Đóng hướng dẫn để tiếp tục với nội dung đang nhập.",
              )}
            </p>
            <p>{tr(workspaceComfortSummary)}</p>
          </AnimatedDetails>
          <AnimatedDetails>
            <summary>{tr("Tôi có cần đăng nhập để dùng ứng dụng?")}</summary>
            <p>
              {tr(
                "Có. Bạn có thể khám phá trang giới thiệu và dữ liệu minh họa trước. Để mở không gian tài chính, hãy nhập mã 8 chữ số gửi qua email. Mã dùng một lần, có hiệu lực 30 phút.",
              )}
            </p>
          </AnimatedDetails>
          <AnimatedDetails>
            <summary>{tr("Dữ liệu trong phần trải nghiệm là của ai?")}</summary>
            <p>
              {tr(
                "Đó là dữ liệu minh họa cố định, không lấy dữ liệu tài chính của bạn và không lưu thao tác vào tài khoản.",
              )}
            </p>
          </AnimatedDetails>
          <AnimatedDetails>
            <summary>{tr("Có thể dùng tiếng Anh không?")}</summary>
            <p>{tr(languageSummary)}</p>
          </AnimatedDetails>
          <AnimatedDetails>
            <summary>{tr("Có thể dùng trên điện thoại không?")}</summary>
            <p>
              {tr(
                "Bạn có thể dùng trên điện thoại và máy tính, hoặc thêm ứng dụng vào màn hình chính nếu trình duyệt hỗ trợ. Cần có mạng để nhập và lưu dữ liệu. Sau khi lưu, số liệu cập nhật trong kỳ đang xem.",
              )}
            </p>
          </AnimatedDetails>
          <AnimatedDetails>
            <summary>{tr("Dữ liệu lưu ở đâu, ai xem được?")}</summary>
            <p>
              {tr(
                "Dữ liệu nằm trong cơ sở dữ liệu ở Singapore. Người dùng khác không xem được; người vận hành có quyền quản trị nên về kỹ thuật có thể xem.",
              )}{" "}
              <Link href="/privacy">
                {tr("Đọc đầy đủ và cách xóa tài khoản")}
              </Link>
            </p>
          </AnimatedDetails>
          <AnimatedDetails>
            <summary>
              {tr("Nếu mất tài khoản, tôi có thể lấy lại dữ liệu không?")}
            </summary>
            <p>
              {tr(
                "Trong Cài đặt, bạn có thể tải bản sao lưu toàn bộ dữ liệu và khôi phục vào tài khoản trống. Nếu tài khoản có dữ liệu, bạn có thể xem trạng thái từng mục và mở chi tiết khi cần. Bạn có thể làm trống tài khoản hiện tại sau khi tải bản sao lưu, xác nhận đã lưu và xác nhận xóa toàn bộ. File không mật khẩu; hãy giữ ở nơi an toàn. Hồ sơ cá nhân được khôi phục nếu bạn chọn.",
              )}
            </p>
          </AnimatedDetails>
          <AnimatedDetails>
            <summary>{tr("Ứng dụng đã hoàn thiện chưa?")}</summary>
            <p>
              {tr(
                "Chưa. Thu nhập, Chi tiêu, Tiết kiệm, Đầu tư, Quỹ an toàn và Mục tiêu đã có trong phiên bản hiện tại; các phần còn lại tiếp tục được xây dựng. Trang giới thiệu sẽ được rà soát và cập nhật cùng những thay đổi của sản phẩm.",
              )}
            </p>
          </AnimatedDetails>
        </div>
      </section>

      <IntroFinal
        titleId="final-title"
        title={
          <>
            {tr("Một chút rõ ràng.")}
            <br />
            {tr("Thêm nhiều chủ động.")}
          </>
        }
        lead={tr("Mở không gian của bạn và bắt đầu từ điều nhỏ nhất.")}
        start={<StartLink final />}
      />
    </>
  );
}
