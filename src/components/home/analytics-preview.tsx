"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useAuth } from "@/lib/auth-context";
import { DAY_MS } from "@/lib/analytics/periods";
import type { BreakdownItem, BreakdownKey } from "@/lib/types";
import { BreakdownCard } from "@/components/analytics/breakdown-card";
import { GoogleIcon } from "@/components/icons/google-icon";
import { SectionHeading } from "./section-heading";

// Фиксированные демо-данные, согласованные между собой: сумма точек графика
// равна сумме каждой разбивки (включая other и unknown). Меняются только
// даты — они считаются от текущего дня, чтобы пример не выглядел устаревшим.
const DEMO_DAILY_CLICKS = [92, 118, 104, 149, 176, 160, 201];
const DEMO_TOTAL = DEMO_DAILY_CLICKS.reduce((sum, n) => sum + n, 0);

const value = (v: string, clicks: number): BreakdownItem => ({
  type: "value",
  value: v,
  clicks,
});

const DEMO_BREAKDOWNS: Partial<Record<BreakdownKey, BreakdownItem[]>> = {
  countries: [
    value("DE", 312),
    value("US", 241),
    value("PL", 128),
    value("FR", 96),
    value("GB", 74),
    { type: "other", value: "", clicks: 109 },
    { type: "unknown", value: "", clicks: 40 },
  ],
  devices: [
    value("mobile", 574),
    value("desktop", 384),
    value("tablet", 31),
    { type: "unknown", value: "", clicks: 11 },
  ],
  referrers: [
    value("www.google.com", 268),
    value("www.youtube.com", 171),
    value("t.me", 94),
    value("github.com", 61),
    value("www.bing.com", 47),
    { type: "other", value: "", clicks: 112 },
    { type: "unknown", value: "", clicks: 247 },
  ],
};

const DEMO_KINDS = ["countries", "devices", "referrers"] as const;

const CHART_HEIGHT = "h-60 sm:h-72";

const ClicksChart = dynamic(
  () =>
    import("@/components/analytics/clicks-chart").then((m) => m.ClicksChart),
  { ssr: false, loading: () => <div className={CHART_HEIGHT} /> },
);

// Семь суточных бакетов, заканчивающихся концом текущего дня (по местному
// времени): границы по полуночи, чтобы подписи и тултипы выглядели аккуратно.
function DemoChart() {
  const { timeline, from, to } = useMemo(() => {
    const today = new Date();
    const start = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - (DEMO_DAILY_CLICKS.length - 1),
    );
    return {
      timeline: DEMO_DAILY_CLICKS.map((clicks, i) => ({
        bucket_start: new Date(start.getTime() + i * DAY_MS).toISOString(),
        clicks,
      })),
      from: start,
      to: new Date(start.getTime() + DEMO_DAILY_CLICKS.length * DAY_MS),
    };
  }, []);

  return (
    <ClicksChart
      timeline={timeline}
      granularity="1d"
      requestFrom={from}
      requestTo={to}
      empty={false}
    />
  );
}

export function AnalyticsPreview() {
  const t = useTranslations("home.analyticsPreview");
  const tAnalytics = useTranslations("analytics");
  const format = useFormatter();
  const { status, loginUrl } = useAuth();

  // Recharts подгружается только когда блок приближается к области просмотра:
  // на первом экране он не нужен. Высота заглушки равна высоте графика,
  // поэтому layout не прыгает.
  const chartRef = useRef<HTMLDivElement>(null);
  const [chartVisible, setChartVisible] = useState(false);

  useEffect(() => {
    const el = chartRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setChartVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="analytics" aria-labelledby="analytics-title" className="scroll-mt-24">
      <SectionHeading
        id="analytics-title"
        title={t("title")}
        description={t("description")}
      />

      <div className="flex flex-col gap-4">
        <div className="rounded-2xl border border-surface-border bg-surface p-4 sm:p-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-muted">{tAnalytics("totalClicks")}</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight">
                {format.number(DEMO_TOTAL)}
              </p>
              <p className="mt-1 text-[13px] text-muted">
                {tAnalytics("periodSummary.7d")}
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-surface-border px-2.5 py-1 text-xs font-medium text-muted">
              {t("demoBadge")}
            </span>
          </div>
          <div ref={chartRef} className={CHART_HEIGHT}>
            {chartVisible && <DemoChart />}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DEMO_KINDS.map((kind) => (
            <BreakdownCard
              key={kind}
              kind={kind}
              items={DEMO_BREAKDOWNS[kind] ?? []}
              total={DEMO_TOTAL}
              headingLevel="h3"
            />
          ))}
        </div>
      </div>

      <div className="mt-8 flex flex-col items-center gap-3 text-center">
        <p className="text-sm text-muted">{t("note")}</p>
        {status === "anonymous" ? (
          <a
            href={loginUrl}
            className="flex items-center gap-2 rounded-full bg-gradient-to-br from-accent to-accent-2 px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-transform hover:scale-[1.03] active:scale-[0.98]"
          >
            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white">
              <GoogleIcon className="h-3 w-3" />
            </span>
            {t("ctaLogin")}
          </a>
        ) : (
          <Link
            href="/dashboard"
            className="rounded-full border border-surface-border bg-surface px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            {t("ctaDashboard")}
          </Link>
        )}
      </div>
    </section>
  );
}
