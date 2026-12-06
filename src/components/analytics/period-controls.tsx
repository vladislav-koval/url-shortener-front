"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";
import {
  GRANULARITIES,
  MAX_RANGE_MS,
  PRESET_DURATION_MS,
  PRESET_PERIODS,
  getFiltersRangeMs,
  isGranularityAllowed,
  toDateTimeLocalValue,
  withCompatibleGranularity,
  type AnalyticsFilters,
  type PresetPeriod,
} from "@/lib/analytics/periods";
import type { Granularity } from "@/lib/types";

interface Draft {
  from: string;
  to: string;
}

type DraftError = "required" | "order" | "tooLong";

export function PeriodControls({
  filters,
  onChange,
}: {
  filters: AnalyticsFilters;
  onChange: (next: AnalyticsFilters) => void;
}) {
  const t = useTranslations("analytics");
  // draft !== null — панель произвольного диапазона открыта.
  const [draft, setDraft] = useState<Draft | null>(null);
  const [draftError, setDraftError] = useState<DraftError | null>(null);

  const rangeMs = getFiltersRangeMs(filters);
  const activePeriod = draft ? "custom" : filters.period;

  const selectPreset = (period: PresetPeriod) => {
    setDraft(null);
    setDraftError(null);
    onChange(
      withCompatibleGranularity({
        ...filters,
        period,
        customFrom: null,
        customTo: null,
      }),
    );
  };

  const toggleCustom = () => {
    if (draft) {
      setDraft(null);
      setDraftError(null);
      return;
    }
    // Стартовые значения — текущий эффективный период.
    const to = filters.period === "custom" ? filters.customTo! : Date.now();
    const from =
      filters.period === "custom"
        ? filters.customFrom!
        : to - PRESET_DURATION_MS[filters.period];
    setDraft({
      from: toDateTimeLocalValue(from),
      to: toDateTimeLocalValue(to),
    });
  };

  const applyCustom = () => {
    if (!draft) return;
    if (!draft.from || !draft.to) return setDraftError("required");

    const from = new Date(draft.from).getTime();
    const to = new Date(draft.to).getTime();
    if (Number.isNaN(from) || Number.isNaN(to)) return setDraftError("required");
    if (from >= to) return setDraftError("order");
    if (to - from > MAX_RANGE_MS) return setDraftError("tooLong");

    setDraft(null);
    setDraftError(null);
    onChange(
      withCompatibleGranularity({
        ...filters,
        period: "custom",
        customFrom: from,
        customTo: to,
      }),
    );
  };

  const pillClass = (active: boolean) =>
    `min-w-0 flex-auto cursor-pointer whitespace-nowrap rounded-full px-1.5 py-1.5 text-center text-[13px] font-semibold transition-colors min-[400px]:px-3 min-[400px]:text-sm sm:flex-none sm:px-3.5 ${
      active ? "bg-accent/10 text-accent" : "text-muted hover:text-foreground"
    }`;

  const inputClass =
    "themed-control h-10 rounded-xl border border-surface-border bg-surface px-3 text-sm text-foreground";

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label={t("period.label")}
          className="flex w-full gap-1 rounded-full border border-surface-border bg-surface p-1 sm:inline-flex sm:w-auto sm:flex-wrap sm:self-start"
        >
          {PRESET_PERIODS.map((period) => (
            <button
              key={period}
              type="button"
              aria-pressed={activePeriod === period}
              onClick={() => selectPreset(period)}
              className={pillClass(activePeriod === period)}
            >
              {t(`period.${period}`)}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={activePeriod === "custom"}
            aria-expanded={draft !== null}
            onClick={toggleCustom}
            className={pillClass(activePeriod === "custom")}
          >
            {t("period.custom")}
          </button>
        </div>

        <div className="relative w-full sm:w-52">
          <select
            aria-label={t("granularity.label")}
            value={filters.granularity}
            onChange={(event) =>
              onChange({
                ...filters,
                granularity: event.target.value as Granularity,
              })
            }
            className="themed-control h-10 w-full cursor-pointer appearance-none rounded-xl border border-surface-border bg-surface pl-3 pr-9 text-sm text-foreground"
          >
            {GRANULARITIES.map((granularity) => (
              <option
                key={granularity}
                value={granularity}
                disabled={!isGranularityAllowed(granularity, rangeMs)}
              >
                {t(`granularity.${granularity}`)}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        </div>
      </div>

      {draft && (
        <div className="mt-3 flex flex-wrap items-end gap-3 rounded-2xl border border-surface-border bg-surface p-4">
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs font-medium text-muted sm:flex-none">
            {t("custom.from")}
            <input
              type="datetime-local"
              value={draft.from}
              onChange={(event) =>
                setDraft({ ...draft, from: event.target.value })
              }
              className={inputClass}
            />
          </label>
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs font-medium text-muted sm:flex-none">
            {t("custom.to")}
            <input
              type="datetime-local"
              value={draft.to}
              onChange={(event) =>
                setDraft({ ...draft, to: event.target.value })
              }
              className={inputClass}
            />
          </label>
          <button
            type="button"
            onClick={applyCustom}
            className="h-10 cursor-pointer rounded-xl bg-gradient-to-br from-accent to-accent-2 px-5 text-sm font-semibold text-accent-foreground transition-transform hover:scale-[1.03] active:scale-[0.98]"
          >
            {t("custom.apply")}
          </button>
          {draftError && (
            <p role="alert" className="basis-full text-sm text-danger">
              {t(`custom.errors.${draftError}`)}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
