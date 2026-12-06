import type { Granularity, ResolvedGranularity } from "@/lib/types";

const HOUR_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * HOUR_MS;

export const PRESET_PERIODS = ["24h", "7d", "30d", "90d"] as const;
export type PresetPeriod = (typeof PRESET_PERIODS)[number];
export type Period = PresetPeriod | "custom";

export const DEFAULT_PERIOD: PresetPeriod = "7d";

export const PRESET_DURATION_MS: Record<PresetPeriod, number> = {
  "24h": DAY_MS,
  "7d": 7 * DAY_MS,
  "30d": 30 * DAY_MS,
  "90d": 90 * DAY_MS,
};

export const RESOLVED_GRANULARITIES = [
  "5m",
  "15m",
  "30m",
  "1h",
  "6h",
  "12h",
  "1d",
  "7d",
] as const satisfies readonly ResolvedGranularity[];

export const GRANULARITIES: readonly Granularity[] = [
  "auto",
  ...RESOLVED_GRANULARITIES,
];

// Ширина бакета — фиксированный интервал, а не календарные сутки/недели.
export const BUCKET_WIDTH_MS: Record<ResolvedGranularity, number> = {
  "5m": 5 * 60 * 1000,
  "15m": 15 * 60 * 1000,
  "30m": 30 * 60 * 1000,
  "1h": HOUR_MS,
  "6h": 6 * HOUR_MS,
  "12h": 12 * HOUR_MS,
  "1d": DAY_MS,
  "7d": 7 * DAY_MS,
};

// Лимиты из контракта API; бэкенд остаётся источником истины, здесь —
// только проверка до запроса и блокировка недопустимых вариантов в селекторе.
export const MAX_RANGE_MS = 365 * DAY_MS;
const MAX_BUCKETS = 500;

export function isRangeValid(fromMs: number, toMs: number): boolean {
  return (
    Number.isFinite(fromMs) &&
    Number.isFinite(toMs) &&
    fromMs < toMs &&
    toMs - fromMs <= MAX_RANGE_MS
  );
}

export function isGranularityAllowed(
  granularity: Granularity,
  rangeMs: number,
): boolean {
  if (granularity === "auto") return true;
  return Math.ceil(rangeMs / BUCKET_WIDTH_MS[granularity]) <= MAX_BUCKETS;
}

// Состояние фильтров, которое живёт в URL. Для пресетов from/to не хранятся:
// они считаются в момент запроса (to = now, from = to − длительность).
export interface AnalyticsFilters {
  period: Period;
  granularity: Granularity;
  customFrom: number | null;
  customTo: number | null;
}

export const DEFAULT_FILTERS: AnalyticsFilters = {
  period: DEFAULT_PERIOD,
  granularity: "auto",
  customFrom: null,
  customTo: null,
};

export function getFiltersRangeMs(filters: AnalyticsFilters): number {
  if (filters.period === "custom") {
    return (filters.customTo ?? 0) - (filters.customFrom ?? 0);
  }
  return PRESET_DURATION_MS[filters.period];
}

// Границы запроса без какого-либо округления.
export function getFiltersRange(
  filters: AnalyticsFilters,
  now: Date = new Date(),
): { from: Date; to: Date } {
  if (filters.period === "custom") {
    return { from: new Date(filters.customFrom!), to: new Date(filters.customTo!) };
  }
  return {
    from: new Date(now.getTime() - PRESET_DURATION_MS[filters.period]),
    to: now,
  };
}

// Подставляет auto, если выбранная гранулярность несовместима с периодом.
export function withCompatibleGranularity(
  filters: AnalyticsFilters,
): AnalyticsFilters {
  return isGranularityAllowed(filters.granularity, getFiltersRangeMs(filters))
    ? filters
    : { ...filters, granularity: "auto" };
}

const RFC3339 =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

function parseDateParam(value: string | null): number | null {
  if (!value) return null;
  // В query незакодированный "+" превращается в пробел: "…T10:00:00 03:00".
  const normalized = value.replace(/ (\d{2}:\d{2})$/, "+$1");
  if (!RFC3339.test(normalized)) return null;
  const ms = Date.parse(normalized);
  return Number.isNaN(ms) ? null : ms;
}

// Некорректные параметры не ломают страницу: невалидное значение заменяется
// значением по умолчанию (пресет 7d / auto).
export function parseFilters(params: {
  get(name: string): string | null;
}): AnalyticsFilters {
  const rawPeriod = params.get("period");
  const rawGranularity = params.get("granularity");

  let filters: AnalyticsFilters = {
    ...DEFAULT_FILTERS,
    granularity: GRANULARITIES.includes(rawGranularity as Granularity)
      ? (rawGranularity as Granularity)
      : "auto",
  };

  if ((PRESET_PERIODS as readonly string[]).includes(rawPeriod ?? "")) {
    filters.period = rawPeriod as PresetPeriod;
  } else if (rawPeriod === "custom") {
    const from = parseDateParam(params.get("from"));
    const to = parseDateParam(params.get("to"));
    if (from !== null && to !== null && isRangeValid(from, to)) {
      filters = { ...filters, period: "custom", customFrom: from, customTo: to };
    }
  }

  return withCompatibleGranularity(filters);
}

export function serializeFilters(filters: AnalyticsFilters): string {
  const params = new URLSearchParams({
    period: filters.period,
    granularity: filters.granularity,
  });
  if (filters.period === "custom") {
    params.set("from", new Date(filters.customFrom!).toISOString());
    params.set("to", new Date(filters.customTo!).toISOString());
  }
  return params.toString();
}

// Значение для <input type="datetime-local"> в локальном часовом поясе.
export function toDateTimeLocalValue(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
