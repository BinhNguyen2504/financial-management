"use client";
import { useRef, useState } from "react";
import { JarPicture } from "@/components/jar-vessel";
import { formatMoney } from "@/i18n/format";
import { useI18n } from "@/i18n/provider";
import { percent, sampleJars } from "./sample";
import "./try-jars.css";

const tries = [
  { label: "Đi chợ", jar: 0, amount: "250000" },
  { label: "Đổ xăng", jar: 2, amount: "80000" },
  { label: "Mua áo", jar: 3, amount: "350000" },
] as const;
const untouched = sampleJars.map((jar) => BigInt(jar.left));

/**
 * What the app does, in one tap: choose something bought, and its jar and the
 * month's figure both go down. Sample money only; nothing is sent or kept.
 */
export function TryJars() {
  const { t: tr, locale } = useI18n("landing");
  const [left, setLeft] = useState(untouched);
  const [last, setLast] = useState<{ index: number; short: boolean }>();
  const buttons = useRef<HTMLDivElement>(null);
  const money = (value: bigint | string) =>
    formatMoney(value.toString(), locale);

  function spend(index: number) {
    const { jar, amount } = tries[index];
    const short = left[jar] < BigInt(amount);
    setLast({ index, short });
    if (!short)
      setLeft(left.map((v, i) => (i === jar ? v - BigInt(amount) : v)));
  }
  function message() {
    if (!last) return tr("Chọn một khoản để xem tiền trong hũ vơi đi.");
    const { label, jar, amount } = tries[last.index];
    const values = {
      item: tr(label),
      amount: money(amount),
      jar: tr(sampleJars[jar].name),
      left: money(left[jar]),
    };
    return last.short
      ? tr("Hũ {jar} chỉ còn {left}, không đủ cho {item}.", values)
      : tr("Đã ghi {item} {amount}. Hũ {jar} còn {left}.", values);
  }

  return (
    <div
      className="try-jars"
      role="group"
      aria-label={tr("Thử ghi một khoản chi, dữ liệu minh họa")}
    >
      <p className="try-jars-label">{tr("Còn tiêu được tháng này")}</p>
      <p className="try-jars-total">
        {money(left.reduce((sum, value) => sum + value, 0n))}
      </p>
      <ul className="try-jars-shelf">
        {sampleJars.map((jar, i) => (
          <li key={jar.name}>
            <JarPicture
              size="large"
              level={percent(left[i], jar.put)}
              hidden={false}
            />
            <strong>{tr(jar.name)}</strong>
            <span>{money(left[i])}</span>
          </li>
        ))}
      </ul>
      <div className="try-jars-buttons" ref={buttons}>
        {tries.map((item, index) => (
          <button key={item.label} type="button" onClick={() => spend(index)}>
            {tr(item.label)} <span>{money(item.amount)}</span>
          </button>
        ))}
      </div>
      <p className="try-jars-message" role="status">
        {message()}
      </p>
      <p className="try-jars-note">
        {tr("Dữ liệu minh họa, không phải tài khoản thật.")}
        {last && (
          <button
            type="button"
            onClick={() => {
              setLeft(untouched);
              setLast(undefined);
              // This button goes away with what it cleared.
              buttons.current
                ?.querySelector("button")
                ?.focus({ preventScroll: true });
            }}
          >
            {tr("Làm lại")}
          </button>
        )}
      </p>
    </div>
  );
}
