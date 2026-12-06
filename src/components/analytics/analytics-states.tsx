"use client";

import { useTranslations } from "next-intl";
import { AlertCircle, Link2 } from "lucide-react";
import { Link } from "@/i18n/navigation";

const BONE = "animate-pulse rounded-2xl bg-surface-border/50";

export function AnalyticsSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <div className={`h-28 ${BONE}`} />
      <div className={`h-80 ${BONE}`} />
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={`h-40 ${BONE}`} />
        ))}
      </div>
    </div>
  );
}

export function AnalyticsError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  const t = useTranslations("analytics.error");

  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-2xl border border-danger/20 bg-danger/10 px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3 text-danger">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          <p className="font-semibold">{t("title")}</p>
          <p className="mt-0.5">{message}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="cursor-pointer self-start rounded-lg border border-danger/30 px-3 py-1.5 font-medium text-danger transition-colors hover:bg-danger/10 sm:self-auto"
      >
        {t("retry")}
      </button>
    </div>
  );
}

// 404 от API: ссылки нет или она чужая (для клиента это одно и то же).
export function AnalyticsNotFound() {
  const t = useTranslations("analytics.notFound");

  return (
    <div className="flex flex-col items-center px-4 py-20 text-center">
      <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-accent to-accent-2 text-accent-foreground">
        <Link2 className="h-5 w-5" strokeWidth={2.5} />
      </span>
      <h2 className="text-xl font-semibold tracking-tight">{t("title")}</h2>
      <p className="mt-2 max-w-sm text-muted">{t("description")}</p>
      <Link
        href="/dashboard"
        className="mt-6 rounded-full bg-gradient-to-br from-accent to-accent-2 px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-transform hover:scale-[1.03] active:scale-[0.98]"
      >
        {t("back")}
      </Link>
    </div>
  );
}
