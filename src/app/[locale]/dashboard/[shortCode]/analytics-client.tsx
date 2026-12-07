"use client";

import { useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useApiErrorMessage } from "@/lib/use-api-error-message";
import { useBrowserTimeZone } from "@/lib/use-browser-time-zone";
import { useLinkAnalytics } from "@/lib/use-link-analytics";
import {
  parseFilters,
  serializeFilters,
  type AnalyticsFilters,
} from "@/lib/analytics/periods";
import type { BreakdownKey } from "@/lib/types";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { AnalyticsHeader } from "@/components/analytics/analytics-header";
import { PeriodControls } from "@/components/analytics/period-controls";
import { BreakdownCard } from "@/components/analytics/breakdown-card";
import {
  AnalyticsError,
  AnalyticsNotFound,
  AnalyticsSkeleton,
} from "@/components/analytics/analytics-states";

// Recharts тяжёлый — грузим его отдельным чанком, только когда есть данные.
const ClicksChart = dynamic(
  () =>
    import("@/components/analytics/clicks-chart").then((m) => m.ClicksChart),
  {
    ssr: false,
    loading: () => (
      <div className="h-60 animate-pulse rounded-xl bg-surface-border/40 sm:h-72" />
    ),
  },
);

const BREAKDOWNS: BreakdownKey[] = [
  "countries",
  "cities",
  "devices",
  "operating_systems",
  "browsers",
  "referrers",
];

export function AnalyticsClient({ code }: { code: string }) {
  const { status } = useAuth();
  const t = useTranslations("analytics");
  const format = useFormatter();
  const timeZone = useBrowserTimeZone();
  const getApiErrorMessage = useApiErrorMessage();

  // URL — источник истины для фильтров. Невалидные параметры при разборе
  // заменяются значениями по умолчанию.
  const searchParams = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);

  const { result, error, loading, reload } = useLinkAnalytics(
    code,
    filters,
    status === "authenticated",
  );

  const handleFiltersChange = useCallback((next: AnalyticsFilters) => {
    // Нативный replaceState синхронизируется с useSearchParams и не вызывает
    // серверный ре-рендер страницы.
    window.history.replaceState(null, "", `?${serializeFilters(next)}`);
  }, []);

  if (status === "anonymous") return <SignInPrompt />;

  const notFound = error instanceof ApiError && error.status === 404;
  const analytics = result?.data.analytics;
  const isEmpty = analytics?.total_clicks === 0;

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <AnalyticsHeader
        code={code}
        link={result?.data.link ?? null}
        pending={!result && !error}
      />

      {notFound ? (
        <AnalyticsNotFound />
      ) : (
        <div className="mt-6 flex flex-col gap-4">
          <PeriodControls filters={filters} onChange={handleFiltersChange} />

          {error ? (
            <AnalyticsError
              message={getApiErrorMessage(error)}
              onRetry={reload}
            />
          ) : !result || !analytics ? (
            <AnalyticsSkeleton />
          ) : (
            // При повторной загрузке остаются прежние данные вместе с
            // параметрами запроса, которому они соответствуют (result.request).
            <div
              aria-busy={loading}
              className={`flex flex-col gap-4 transition-opacity ${loading ? "opacity-60" : ""}`}
            >
              <section className="rounded-2xl border border-surface-border bg-surface p-4 sm:p-5">
                <p className="text-sm text-muted">{t("totalClicks")}</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight">
                  {format.number(analytics.total_clicks)}
                </p>
                <p className="mt-1 text-[13px] text-muted">
                  {result.request.period === "custom"
                    ? format.dateTimeRange(
                        result.request.from,
                        result.request.to,
                        { dateStyle: "medium", timeStyle: "short", timeZone },
                      )
                    : t(`periodSummary.${result.request.period}`)}
                </p>
              </section>

              <section className="rounded-2xl border border-surface-border bg-surface p-4 sm:p-5">
                <h2 className="mb-3 text-sm font-semibold">
                  {t("clicksOverTime")}
                </h2>
                <ClicksChart
                  timeline={analytics.timeline}
                  granularity={analytics.granularity}
                  requestFrom={result.request.from}
                  requestTo={result.request.to}
                  empty={isEmpty}
                />
              </section>

              <div className="grid gap-4 sm:grid-cols-2">
                {BREAKDOWNS.map((kind) => (
                  <BreakdownCard
                    key={kind}
                    kind={kind}
                    items={analytics[kind].items}
                    total={analytics.total_clicks}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
