"use client";

import { useMemo } from "react";
import { useFormatter, useTranslations } from "next-intl";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import { BUCKET_WIDTH_MS, DAY_MS } from "@/lib/analytics/periods";
import type { ResolvedGranularity, TimelinePoint } from "@/lib/types";

interface ChartPoint {
  start: number;
  // Конец отображаемого интервала: не позже фактического `to` запроса.
  end: number;
  partial: boolean;
  clicks: number;
}

interface AxisStyle {
  showTime: boolean;
  showDate: boolean;
  showYear: boolean;
}

// Формат подписей оси зависит и от ширины бакета, и от длины всего периода:
// на коротком периоде достаточно времени, на длинном — только даты.
function getAxisStyle(widthMs: number, rangeMs: number): AxisStyle {
  const subDay = widthMs < DAY_MS;
  return {
    showTime: subDay && rangeMs <= 7 * DAY_MS,
    showDate: !subDay || rangeMs > 36 * 60 * 60 * 1000,
    showYear: rangeMs > 180 * DAY_MS,
  };
}

function ChartTooltip({
  active,
  payload,
  rangeStyle,
}: {
  active?: boolean;
  payload?: TooltipContentProps["payload"];
  rangeStyle: AxisStyle;
}) {
  const t = useTranslations("analytics");
  const format = useFormatter();

  const point = payload?.[0]?.payload as ChartPoint | undefined;
  if (!active || !point) return null;

  const timeOptions = { hour: "2-digit", minute: "2-digit" } as const;
  const fullOptions = {
    month: "short",
    day: "numeric",
    year: rangeStyle.showYear ? "numeric" : undefined,
    ...timeOptions,
  } as const;

  // Конец интервала — исключающий, поэтому «тот же день» проверяем по end − 1.
  const sameDay =
    new Date(point.start).toDateString() ===
    new Date(point.end - 1).toDateString();
  const interval = sameDay
    ? `${format.dateTime(point.start, fullOptions)} – ${format.dateTime(point.end, timeOptions)}`
    : `${format.dateTime(point.start, fullOptions)} – ${format.dateTime(point.end, fullOptions)}`;

  return (
    <div className="rounded-lg border border-surface-border bg-dialog-surface px-3 py-2 text-xs shadow-lg">
      <p className="text-muted">{interval}</p>
      <p className="mt-0.5 text-sm font-semibold text-foreground">
        {t("clicks", { count: point.clicks })}
      </p>
      {point.partial && (
        <p className="mt-0.5 text-muted">{t("incompleteInterval")}</p>
      )}
    </div>
  );
}

export function ClicksChart({
  timeline,
  granularity,
  requestFrom,
  requestTo,
  empty,
}: {
  timeline: TimelinePoint[];
  granularity: ResolvedGranularity;
  requestFrom: Date;
  requestTo: Date;
  empty: boolean;
}) {
  const t = useTranslations("analytics");
  const format = useFormatter();

  const toMs = requestTo.getTime();
  const rangeMs = toMs - requestFrom.getTime();
  const widthMs = BUCKET_WIDTH_MS[granularity];
  const axisStyle = getAxisStyle(widthMs, rangeMs);

  const data = useMemo<ChartPoint[]>(
    () =>
      timeline.map((point) => {
        const start = Date.parse(point.bucket_start);
        const naturalEnd = start + widthMs;
        return {
          start,
          end: Math.min(naturalEnd, toMs),
          partial: naturalEnd > toMs,
          clicks: point.clicks,
        };
      }),
    [timeline, widthMs, toMs],
  );

  const formatTick = (start: number) =>
    format.dateTime(start, {
      month: axisStyle.showDate ? "short" : undefined,
      day: axisStyle.showDate ? "numeric" : undefined,
      year: axisStyle.showYear ? "2-digit" : undefined,
      hour: axisStyle.showTime ? "2-digit" : undefined,
      minute: axisStyle.showTime ? "2-digit" : undefined,
    });

  const gridStroke = "color-mix(in oklab, var(--foreground) 12%, transparent)";
  const tickStyle = { fill: "var(--muted)", fontSize: 12 };

  return (
    <div
      role="img"
      aria-label={t("clicksOverTime")}
      className="h-60 w-full sm:h-72"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
        >
          <defs>
            <linearGradient id="clicks-area-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.28} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid
            vertical={false}
            strokeDasharray="4 4"
            stroke={gridStroke}
          />
          <XAxis
            dataKey="start"
            tickFormatter={formatTick}
            tick={tickStyle}
            tickLine={false}
            tickMargin={8}
            axisLine={false}
            interval="preserveStartEnd"
            minTickGap={24}
            padding={{ left: 16, right: 16 }}
          />
          {empty ? (
            // Пустое состояние: линия на нуле и «пустая» сетка без подписей.
            <YAxis
              domain={[0, 3]}
              ticks={[0, 1, 2, 3]}
              tick={{ fill: "transparent" }}
              tickLine={false}
              axisLine={false}
              width={0}
            />
          ) : (
            <YAxis
              domain={[0, "auto"]}
              allowDecimals={false}
              tick={tickStyle}
              tickLine={false}
              axisLine={false}
              width="auto"
            />
          )}
          <Tooltip
            cursor={{
              stroke: "var(--muted)",
              strokeDasharray: "3 3",
              strokeOpacity: 0.6,
            }}
            content={({ active, payload }) => (
              <ChartTooltip
                active={active}
                payload={payload}
                rangeStyle={axisStyle}
              />
            )}
          />
          <Area
            type="linear"
            dataKey="clicks"
            stroke="var(--accent)"
            strokeWidth={2}
            strokeLinejoin="round"
            fill="url(#clicks-area-fill)"
            dot={data.length === 1 ? { r: 3, fill: "var(--accent)" } : false}
            activeDot={{
              r: 4,
              fill: "var(--accent)",
              stroke: "var(--surface)",
              strokeWidth: 2,
            }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
