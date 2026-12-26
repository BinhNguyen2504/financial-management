"use client";
import type { ReactNode } from "react";
import { ArrowDown, Check } from "lucide-react";
import { AnimatedDetails } from "@/components/animated-details";
import { JarPicture } from "@/components/jar-vessel";
import { ModuleIcon } from "@/components/module-icon";
import { modules } from "@/features/catalog";
import { useI18n } from "@/i18n/provider";
import { percent, sample, sampleJars } from "./sample";
import { TryJars } from "./try-jars";
import "./intro.css";

/** The coloured field both landings open with: what it does, beside the jars. */
export function IntroHero({
  titleId,
  tagline,
  title,
  lead,
  start,
  children,
}: {
  titleId: string;
  tagline: string;
  title: string;
  lead: string;
  /** The page's one main button. */
  start: ReactNode;
  /** Short lines under the buttons. */
  children?: ReactNode;
}) {
  const { t: tr } = useI18n("landing");
  return (
    <section className="intro-hero" aria-labelledby={titleId}>
      <div className="intro-hero-copy">
        <p className="intro-tagline">{tagline}</p>
        <h1 id={titleId}>{title}</h1>
        <p className="intro-lead">{lead}</p>
        <div className="intro-actions">
          {start}
          <a className="intro-text-link" href="#trai-nghiem">
            {tr("Khám phá giao diện")}{" "}
            <ArrowDown size={18} aria-hidden="true" />
          </a>
        </div>
        {children}
      </div>
      <TryJars />
    </section>
  );
}

export function IntroHeading({
  id,
  title,
  children,
}: {
  id: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="intro-heading">
      <h2 id={id}>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}

/** Budgets first: it is what people open every day. */
const featured = [
  "budgets",
  "income",
  "savings",
  "investments",
  "funds",
  "goals",
  "reports",
] as const;
export type FeatureCopy = Record<
  (typeof featured)[number],
  { heading: string; detail?: string }
>;

export function FeatureGrid({ copy }: { copy: FeatureCopy }) {
  const { t: tr } = useI18n("landing");
  return (
    <div className="feature-grid">
      {featured.map((slug) => {
        const item = modules.find((module) => module.slug === slug)!;
        const { heading, detail } = copy[slug];
        return (
          <article className="feature-card" data-feature={slug} key={slug}>
            <div>
              <p className="feature-label">
                <span>
                  <ModuleIcon name={item.icon} size={22} />
                </span>
                {tr(item.title)}
              </p>
              <h3>{tr(heading)}</h3>
              <p>{tr(item.description)}</p>
              {detail && <p className="feature-detail">{tr(detail)}</p>}
            </div>
            {slug === "budgets" && <SampleJars />}
            {slug === "reports" && <SampleFlow />}
          </article>
        );
      })}
    </div>
  );
}

/** Decoration: the same jars as at the top of the page. */
export function SampleJars() {
  const { t: tr } = useI18n("landing");
  return (
    <div className="sample-jars" aria-hidden="true">
      {sampleJars.map((jar) => (
        <span key={jar.name}>
          <JarPicture
            size="large"
            level={percent(jar.left, jar.put)}
            hidden={false}
          />
          {tr(jar.name)}
        </span>
      ))}
    </div>
  );
}

/** Decoration: money in and out, as Reports draws it. */
function SampleFlow() {
  const { t: tr } = useI18n("landing");
  return (
    <div className="sample-flow" aria-hidden="true">
      <p>
        <span data-flow="income">{tr("Thu")}</span>
        <span data-flow="spent">{tr("Chi")}</span>
      </p>
      <div>
        {sample.flow.map(([income, spent], month) => (
          <span key={month}>
            <i data-flow="income" style={{ height: `${income}%` }} />
            <i data-flow="spent" style={{ height: `${spent}%` }} />
          </span>
        ))}
      </div>
    </div>
  );
}

/** The last call to action, on the same field as the first. */
export function IntroFinal({
  titleId,
  title,
  lead,
  start,
}: {
  titleId: string;
  title: ReactNode;
  lead: string;
  start: ReactNode;
}) {
  return (
    <section className="intro-final" aria-labelledby={titleId}>
      <div>
        <h2 id={titleId}>{title}</h2>
        <p>{lead}</p>
        {start}
      </div>
      <SampleJars />
    </section>
  );
}

/** What works today, named from the shared catalog; planned parts stay out. */
export function AvailableAnswer() {
  const { t: tr } = useI18n("landing");
  return (
    <AnimatedDetails>
      <summary>{tr("Tôi có thể sử dụng những gì hôm nay?")}</summary>
      <ul className="faq-answer faq-available">
        {modules
          .filter((item) => item.status !== "planned")
          .map((item) => (
            <li key={item.slug}>
              <Check size={18} aria-hidden="true" />
              <span>
                <strong>{tr(item.title)}</strong>: {tr(item.description)}
              </span>
            </li>
          ))}
      </ul>
    </AnimatedDetails>
  );
}
