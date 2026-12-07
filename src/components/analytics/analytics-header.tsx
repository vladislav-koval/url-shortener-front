"use client";

import { useFormatter, useTranslations } from "next-intl";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { API_BASE_URL } from "@/lib/config";
import type { LinkAnalyticsLink } from "@/lib/types";
import { useBrowserTimeZone } from "@/lib/use-browser-time-zone";
import { CopyButton } from "@/components/copy-button";
import { QrPopover } from "@/components/qr/qr-popover";

const HTTP_URL = /^https?:\/\//i;

function SkeletonLine({ className }: { className: string }) {
  return (
    <div className={`animate-pulse rounded bg-surface-border/70 ${className}`} />
  );
}

// link === null: данные ещё не пришли (pending) или ссылку не удалось загрузить.
export function AnalyticsHeader({
  code,
  link,
  pending,
}: {
  code: string;
  link: LinkAnalyticsLink | null;
  pending: boolean;
}) {
  const t = useTranslations("analytics");
  const format = useFormatter();
  const timeZone = useBrowserTimeZone();

  const shortUrl = `${API_BASE_URL}/${code}`;
  const displayShortUrl = shortUrl.replace(/^https?:\/\//i, "");

  return (
    <header>
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("back")}
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 basis-full sm:flex-1 sm:basis-0">
          <h1 className="break-all text-2xl font-semibold tracking-tight">
            {code}
          </h1>
          <a
            href={shortUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-flex max-w-full items-center gap-1.5 text-sm text-muted transition-colors hover:text-accent"
          >
            <span className="truncate">{displayShortUrl}</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          </a>

          {link ? (
            <div className="mt-1 flex flex-col gap-0.5 text-sm text-muted">
              {HTTP_URL.test(link.original_url) ? (
                <a
                  href={link.original_url}
                  target="_blank"
                  rel="noreferrer"
                  title={link.original_url}
                  className="block truncate transition-colors hover:text-accent"
                >
                  {link.original_url}
                </a>
              ) : (
                <span className="block truncate" title={link.original_url}>
                  {link.original_url}
                </span>
              )}
              <span className="text-[13px]">
                {t("created", {
                  date: format.dateTime(new Date(link.created_at), {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    timeZone,
                  }),
                })}
              </span>
            </div>
          ) : (
            pending && (
              <div className="mt-2 flex flex-col gap-2">
                <SkeletonLine className="h-4 w-64 max-w-full" />
                <SkeletonLine className="h-3.5 w-28" />
              </div>
            )
          )}
        </div>

        {link && (
          <div className="flex shrink-0 items-center gap-3">
            <QrPopover value={shortUrl} fileName={code} />
            <CopyButton value={shortUrl} />
          </div>
        )}
      </div>
    </header>
  );
}
