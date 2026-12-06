import { Link2 } from "lucide-react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { AnalyticsPreview } from "@/components/home/analytics-preview";
import { Faq } from "@/components/home/faq";
import { FeatureGrid } from "@/components/home/feature-grid";
import { HowItWorks } from "@/components/home/how-it-works";
import { ShortenForm } from "@/components/shorten-form";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/config";

const OG_LOCALES = { ru: "ru_RU", en: "en_US" } as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "metadata" });
  const url = `${SITE_URL}/${locale}`;

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: url,
      languages: {
        ...Object.fromEntries(routing.locales.map((l) => [l, `${SITE_URL}/${l}`])),
        "x-default": `${SITE_URL}/${routing.defaultLocale}`,
      },
    },
    openGraph: {
      title: t("title"),
      description: t("description"),
      url,
      siteName: "tiniq",
      locale: OG_LOCALES[locale],
      alternateLocale: routing.locales
        .filter((l) => l !== locale)
        .map((l) => OG_LOCALES[l]),
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
    },
  };
}

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const tMeta = await getTranslations("metadata");
  const pageUrl = `${SITE_URL}/${locale}`;

  // Структурированные данные: только то, что есть в продукте.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "tiniq",
        url: pageUrl,
        inLanguage: locale,
      },
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}/#webapp`,
        name: "tiniq",
        url: pageUrl,
        description: tMeta("description"),
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        inLanguage: routing.locales,
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          t("features.shorten.title"),
          t("features.analytics.title"),
          t("features.qr.title"),
        ],
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
    ],
  };

  return (
    <div className="relative flex flex-1 flex-col">
      <script
        type="application/ld+json"
        // "<" экранируем, чтобы строка не могла закрыть тег script.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Фон только у первого экрана и плавно затухает вниз, иначе сетка
          тянулась бы через всю длинную страницу. */}
      <div className="glow bg-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-[44rem] [mask-image:linear-gradient(to_bottom,black_50%,transparent)]" />

      <section className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 pt-16 pb-20 sm:px-6 sm:pt-24 sm:pb-28">
        <span className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-surface-border bg-surface px-3 py-1 text-xs font-medium text-muted">
          <Link2 className="h-3.5 w-3.5" />
          {t("badge")}
        </span>

        <h1 className="text-balance text-center text-[1.9rem] font-semibold leading-tight tracking-tight text-foreground sm:text-5xl">
          <span className="block">{t("titleLine1")}</span>{" "}
          <span className="block">
            <span className="inline-block bg-gradient-to-br from-accent to-accent-2 bg-clip-text text-transparent">
              {t("titleAccent")}
            </span>
          </span>
        </h1>

        <p className="mt-4 max-w-lg text-balance text-center text-base text-muted sm:text-lg">
          {t("subtitle")}
        </p>

        <div className="mt-10 w-full max-w-xl">
          <ShortenForm />
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-20 px-4 pb-24 sm:gap-28 sm:px-6 sm:pb-32">
        <FeatureGrid />
        <AnalyticsPreview />
        <HowItWorks />
        <Faq />
      </div>
    </div>
  );
}
