"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import {
  getFiltersRange,
  type AnalyticsFilters,
  type Period,
} from "@/lib/analytics/periods";
import type { GetLinkAnalyticsResponse } from "@/lib/types";

// Параметры запроса, которому соответствует data. Хранятся вместе с ответом,
// чтобы при повторной загрузке график и подписи не «уезжали» за новыми
// фильтрами, пока не пришли новые данные.
export interface AnalyticsRequest {
  from: Date;
  to: Date;
  period: Period;
}

interface AnalyticsResult {
  data: GetLinkAnalyticsResponse;
  request: AnalyticsRequest;
}

export function useLinkAnalytics(
  code: string,
  filters: AnalyticsFilters,
  enabled: boolean,
) {
  const [result, setResult] = useState<AnalyticsResult | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  const { period, granularity, customFrom, customTo } = filters;

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();
    let cancelled = false;

    // Границы пресета считаются здесь, в момент запроса (to = now).
    const { from, to } = getFiltersRange({
      period,
      granularity,
      customFrom,
      customTo,
    });

    // Тот же паттерн fetch-в-эффекте, что и в дашборде.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);

    api
      .getLinkAnalytics({
        code,
        from,
        to,
        granularity,
        signal: controller.signal,
      })
      .then((data) => {
        if (cancelled) return;
        setResult({ data, request: { from, to, period } });
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setResult(null);
        setError(err);
        setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [code, enabled, period, granularity, customFrom, customTo, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  return { result, error, loading, reload };
}
