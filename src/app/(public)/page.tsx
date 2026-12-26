import { serverLocale } from "@/i18n/server";
import type { Metadata } from "next";
import { DeletedNotice } from "@/features/landing/deleted-notice";
import { LandingAudience } from "@/features/landing/landing-audience";
import { MarketingLanding } from "@/features/landing/marketing-landing";
import { ThemedLanding } from "@/features/landing/themed-landing";
import { getLandingMetadata, getWebsiteJsonLd } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return getLandingMetadata(undefined, await serverLocale());
}

export default async function Home() {
  const jsonLd = getWebsiteJsonLd(undefined, await serverLocale());
  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
      )}
      <DeletedNotice />
      <LandingAudience marketing={<MarketingLanding />}>
        <ThemedLanding />
      </LandingAudience>
    </>
  );
}
