import { ImageResponse } from "next/og";

export const alt =
  "Financial Manager — Biết ngay tháng này còn tiêu được bao nhiêu.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The jar of components/jar-vessel.tsx, in the colours of the landing. */
function Jar({ water }: { water: number }) {
  return (
    <svg width="150" height="184" viewBox="0 0 72 88">
      <path
        d="M20 16h32c0 8 12 9 12 20v38c0 7-4 10-10 10H18c-6 0-10-3-10-10V36c0-11 12-12 12-20Z"
        fill="#657c64"
        stroke="#FFFCF6"
        strokeWidth="2.5"
      />
      <path
        d={`M10.5 ${water}h51V74c0 5-3 7.5-7.5 7.5H18c-5 0-7.5-2.5-7.5-7.5Z`}
        fill="#BDCDA6"
      />
      <rect x="17" y="6" width="38" height="10" rx="2.5" fill="#BA8C6B" />
    </svg>
  );
}

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "64px 76px",
        background: "#506B50",
        color: "#FFFCF6",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 28,
        }}
      >
        <span>Financial Manager</span>
        <span>Tài chính cá nhân</span>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 62,
            lineHeight: 1.2,
            letterSpacing: -1,
          }}
        >
          <span>Biết ngay tháng này</span>
          <span>còn tiêu được</span>
          <span>bao nhiêu.</span>
        </div>
        <div style={{ display: "flex", gap: 20 }}>
          <Jar water={55} />
          <Jar water={42} />
        </div>
      </div>
      <div style={{ display: "flex", fontSize: 28 }}>
        Thu nhập · Chi tiêu · Tiết kiệm · Đầu tư
      </div>
    </div>,
    size,
  );
}
