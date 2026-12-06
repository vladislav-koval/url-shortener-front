"use client";

import { useMemo } from "react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { ChartNoAxesColumn } from "lucide-react";
import type { BreakdownItem, BreakdownKey } from "@/lib/types";

const KNOWN_DEVICES = ["desktop", "mobile", "tablet"] as const;

function isKnownDevice(value: string): value is (typeof KNOWN_DEVICES)[number] {
  return (KNOWN_DEVICES as readonly string[]).includes(value);
}

export function BreakdownCard({
  kind,
  items,
  total,
  headingLevel: Heading = "h2",
}: {
  kind: BreakdownKey;
  items: BreakdownItem[];
  total: number;
  // Уровень заголовка зависит от места на странице (на главной карточки — H3).
  headingLevel?: "h2" | "h3";
}) {
  const t = useTranslations("analytics");
  const format = useFormatter();
  const locale = useLocale();

  const regionNames = useMemo(() => {
    try {
      return new Intl.DisplayNames([locale], { type: "region" });
    } catch {
      return null;
    }
  }, [locale]);

  const getLabel = (item: BreakdownItem): string => {
    if (item.type === "other") return t("values.other");
    if (item.type === "unknown") return t("values.unknown");

    if (kind === "countries") {
      try {
        return regionNames?.of(item.value) ?? item.value;
      } catch {
        return item.value;
      }
    }
    if (kind === "devices" && isKnownDevice(item.value)) {
      return t(`devices.${item.value}`);
    }
    return item.value;
  };

  const formatShare = (share: number): string => {
    const percent = share * 100;
    if (percent > 0 && percent < 1) return "<1%";
    return format.number(Math.round(percent) / 100, { style: "percent" });
  };

  return (
    <section className="rounded-2xl border border-surface-border bg-surface p-4 sm:p-5">
      <Heading className="text-sm font-semibold">
        {t(`breakdowns.${kind}`)}
      </Heading>

      {items.length === 0 ? (
        <div className="flex min-h-24 flex-col items-center justify-center gap-1.5 text-sm text-muted">
          <ChartNoAxesColumn className="h-5 w-5 opacity-60" />
          {t("noData")}
        </div>
      ) : (
        <ul className="mt-3 flex flex-col gap-3">
          {items.map((item) => {
            const label = getLabel(item);
            // Доли считаем от total_clicks (при нуле не делим); суммы разбивок
            // могут расходиться с total, поэтому ширину ограничиваем сверху.
            const share = total > 0 ? item.clicks / total : 0;
            const width = share > 0 ? Math.min(100, Math.max(2, share * 100)) : 0;
            const muted = item.type !== "value";

            return (
              <li
                key={`${item.type}:${item.value}`}
                title={`${label} — ${t("clicks", { count: item.clicks })}`}
              >
                <div className="flex items-baseline justify-between gap-3 text-[13px]">
                  <span
                    className={`min-w-0 truncate ${muted ? "text-muted" : "text-foreground"}`}
                  >
                    {label}
                  </span>
                  <span className="shrink-0 tabular-nums text-muted">
                    {formatShare(share)}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]">
                  <div
                    className={`h-full rounded-full ${muted ? "bg-muted/50" : "bg-accent"}`}
                    style={{ width: `${width}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
