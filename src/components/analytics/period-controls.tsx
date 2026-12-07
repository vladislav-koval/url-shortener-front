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

interface Range {
  from: number;
  to: number;
}

function toDraft({ from, to }: Range): Draft {
  return { from: toDateTimeLocalValue(from), to: toDateTimeLocalValue(to) };
}

// Значения datetime-local — местное время браузера.
function parseDraft(draft: Draft): Range | DraftError {
  const from = new Date(draft.from).getTime();
  const to = new Date(draft.to).getTime();
  if (Number.isNaN(from) || Number.isNaN(to)) return "required";
  if (from >= to) return "order";
  if (to - from > MAX_RANGE_MS) return "tooLong";
  return { from, to };
}

export function PeriodControls({
  filters,
  onChange,
}: {
  filters: AnalyticsFilters;
  onChange: (next: AnalyticsFilters) => void;
}) {
  const t = useTranslations("analytics");
  const applied: Range | null =
    filters.period === "custom"
      ? { from: filters.customFrom!, to: filters.customTo! }
      : null;
  // «Произвольный» выбран, но диапазон ещё не применён.
  const [pending, setPending] = useState(false);
  // Значения в полях; null — пока показываем применённый диапазон из URL.
  const [edited, setEdited] = useState<Draft | null>(null);
  // Последний применённый диапазон — восстанавливается после пресетов.
  const [lastApplied, setLastApplied] = useState<Range | null>(null);

  const rangeMs = getFiltersRangeMs(filters);
  const isCustom = pending || applied !== null;
  const activePeriod = isCustom ? "custom" : filters.period;
  const draft = isCustom ? (edited ?? (applied && toDraft(applied))) : null;

  const parsed = draft && parseDraft(draft);
  const draftError = typeof parsed === "string" ? parsed : null;
  const unchanged =
    draft !== null &&
    applied !== null &&
    draft.from === toDraft(applied).from &&
    draft.to === toDraft(applied).to;

  const selectPreset = (period: PresetPeriod) => {
    if (applied) setLastApplied(applied);
    setPending(false);
    setEdited(null);
    onChange(
      withCompatibleGranularity({
        ...filters,
        period,
        customFrom: null,
        customTo: null,
      }),
    );
  };

  const selectCustom = () => {
    if (filters.period === "custom" || pending) return;
    // Стартовые значения — последний применённый диапазон, а если его ещё
    // не было — границы текущего пресета.
    const now = Date.now();
    setEdited(
      toDraft(
        lastApplied ?? {
          from: now - PRESET_DURATION_MS[filters.period],
          to: now,
        },
      ),
    );
    setPending(true);
  };

  const applyCustom = () => {
    if (!parsed || typeof parsed === "string" || unchanged) return;
    // pending и edited не сбрасываем: URL обновляется не мгновенно, и панель
    // иначе на миг закрылась бы.
    setEdited(draft);
    onChange(
      withCompatibleGranularity({
        ...filters,
        period: "custom",
        customFrom: parsed.from,
        customTo: parsed.to,
      }),
    );
  };

  const pillClass = (active: boolean) =>
    `min-w-0 flex-auto cursor-pointer whitespace-nowrap rounded-full px-1.5 py-1.5 text-center text-[13px] font-semibold transition-colors min-[400px]:px-3 min-[400px]:text-sm sm:flex-none sm:px-3.5 ${
      active ? "bg-accent/10 text-accent" : "text-muted hover:text-foreground"
    }`;

  // На мобильных подпись стоит слева (колонки общие для обоих полей через
  // subgrid), на sm+ — над полем. Уже 360px колонка одна и подпись тоже над
  // полем: иначе длинный формат даты (с AM/PM) не помещается.
  const labelClass =
    "col-span-full grid grid-cols-subgrid items-center gap-y-1 text-xs font-medium text-muted sm:flex sm:min-w-0 sm:flex-none sm:flex-col sm:items-stretch sm:gap-1";
  // 16px на мобильных: при меньшем шрифте iOS Safari увеличивает страницу
  // при фокусе на поле.
  const inputClass =
    "themed-control h-10 w-full min-w-0 rounded-xl border border-surface-border bg-surface px-3 text-base text-foreground sm:w-auto sm:text-sm";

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
            aria-expanded={isCustom}
            onClick={selectCustom}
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
        <div className="mt-3 grid grid-cols-1 gap-x-3 gap-y-2 rounded-2xl border border-surface-border bg-surface p-3 min-[360px]:grid-cols-[auto_minmax(0,1fr)] min-[400px]:p-4 sm:flex sm:flex-wrap sm:items-end sm:gap-3">
          <label className={labelClass}>
            {t("custom.from")}
            <input
              type="datetime-local"
              value={draft.from}
              onChange={(event) =>
                setEdited({ ...draft, from: event.target.value })
              }
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            {t("custom.to")}
            <input
              type="datetime-local"
              value={draft.to}
              onChange={(event) =>
                setEdited({ ...draft, to: event.target.value })
              }
              className={inputClass}
            />
          </label>
          {/* На мобильных ошибка стоит над кнопкой, на sm+ — отдельной
              строкой под всей панелью (sm:order-last). */}
          {draftError && (
            <p
              role="alert"
              className="col-span-full text-sm text-danger sm:order-last sm:basis-full"
            >
              {t(`custom.errors.${draftError}`)}
            </p>
          )}
          <button
            type="button"
            onClick={applyCustom}
            disabled={draftError !== null || unchanged}
            className="col-span-full mt-1 h-10 w-full cursor-pointer rounded-xl bg-gradient-to-br from-accent to-accent-2 px-5 text-sm font-semibold text-accent-foreground transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 disabled:active:scale-100 sm:mt-0 sm:w-auto"
          >
            {t("custom.apply")}
          </button>
        </div>
      )}
    </div>
  );
}
