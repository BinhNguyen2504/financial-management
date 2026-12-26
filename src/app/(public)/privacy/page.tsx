import type { Metadata } from "next";
import { deletionOpenToAll } from "@/domain/account/deletion";
import { DataPage } from "@/features/landing/data-page";
import { localizedMetadata } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return {
    ...(await localizedMetadata("Dữ liệu của bạn")),
    // Only the introduction is meant for search engines.
    robots: { index: false, follow: true },
  };
}

/** Public on purpose: people read it before they decide to sign in. */
export default function PrivacyPage() {
  return (
    <DataPage selfDelete={deletionOpenToAll(process.env.ACCOUNT_DELETION)} />
  );
}
