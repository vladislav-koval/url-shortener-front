import { ArrowRight, ChartNoAxesColumn, Gift, QrCode, Zap } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SectionHeading } from "./section-heading";

const LINK_CLASS =
  "mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-accent hover:underline";

export async function FeatureGrid() {
  const t = await getTranslations("home.features");

  const cards = [
    { key: "shorten", Icon: Zap, link: null },
    {
      key: "analytics",
      Icon: ChartNoAxesColumn,
      link: (
        <a href="#analytics" className={LINK_CLASS}>
          {t("analytics.link")}
          <ArrowRight className="h-3.5 w-3.5" />
        </a>
      ),
    },
    {
      key: "qr",
      Icon: QrCode,
      link: (
        <Link href="/qr" className={LINK_CLASS}>
          {t("qr.link")}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      ),
    },
    { key: "free", Icon: Gift, link: null },
  ] as const;

  return (
    <section aria-labelledby="features-title">
      <SectionHeading id="features-title" title={t("title")} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {cards.map(({ key, Icon, link }) => (
          <div
            key={key}
            className="flex flex-col rounded-2xl border border-surface-border bg-surface p-5 sm:p-6"
          >
            <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10 text-accent">
              <Icon className="h-4.5 w-4.5" />
            </div>
            <h3 className="text-base font-semibold text-foreground">
              {t(`${key}.title`)}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              {t(`${key}.description`)}
            </p>
            {link}
          </div>
        ))}
      </div>
    </section>
  );
}
