import type { Metadata } from "next";
import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { AnalyticsClient } from "./analytics-client";

// Формат кода из контракта API; регистр важен.
const SHORT_CODE = /^[0-9a-zA-Z]{1,10}$/;

// Персонализированная страница за логином — незачем индексировать.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function LinkAnalyticsPage({
  params,
}: PageProps<"/[locale]/dashboard/[shortCode]">) {
  const { locale, shortCode } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  if (!SHORT_CODE.test(shortCode)) notFound();
  setRequestLocale(locale);

  // Suspense нужен из-за useSearchParams в клиентском компоненте.
  return (
    <Suspense>
      <AnalyticsClient code={shortCode} />
    </Suspense>
  );
}
