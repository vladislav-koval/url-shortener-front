export interface CreateLinkResponse {
  short_code: string;
  original_url: string;
  user_id: string | null;
}

export interface ClickItem {
  short_code: string;
  click_count: number;
  original_url: string;
  created_at: string;
}

export interface ClicksPage {
  items: ClickItem[];
  total: number;
}

export interface ApiErrorDetail {
  field: string;
  rule: string;
  param?: string;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  details?: ApiErrorDetail[];
}

export type Granularity =
  | "auto"
  | "5m"
  | "15m"
  | "30m"
  | "1h"
  | "6h"
  | "12h"
  | "1d"
  | "7d";

// Фактически применённая сервером гранулярность — никогда не "auto".
export type ResolvedGranularity = Exclude<Granularity, "auto">;

export interface GetLinkAnalyticsParams {
  code: string;
  from: Date;
  to?: Date;
  granularity?: Granularity;
  signal?: AbortSignal;
}

export interface LinkAnalyticsLink {
  short_code: string;
  original_url: string;
  created_at: string;
}

export interface TimelinePoint {
  bucket_start: string;
  clicks: number;
}

export type BreakdownItem =
  | { type: "value"; value: string; clicks: number }
  | { type: "other" | "unknown"; value: ""; clicks: number };

export interface Breakdown {
  items: BreakdownItem[];
}

export interface LinkAnalytics {
  granularity: ResolvedGranularity;
  total_clicks: number;
  timeline: TimelinePoint[];
  countries: Breakdown;
  cities: Breakdown;
  devices: Breakdown;
  operating_systems: Breakdown;
  browsers: Breakdown;
  referrers: Breakdown;
}

export type BreakdownKey =
  | "countries"
  | "cities"
  | "devices"
  | "operating_systems"
  | "browsers"
  | "referrers";

export interface GetLinkAnalyticsResponse {
  link: LinkAnalyticsLink;
  analytics: LinkAnalytics;
}
