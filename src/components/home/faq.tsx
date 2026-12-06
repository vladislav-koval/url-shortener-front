import { ChevronDown } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SectionHeading } from "./section-heading";

const ITEMS = ["what", "register", "stats", "updates", "qr"] as const;

// Нативный <details>: работает без JS, а текст ответов всегда есть в
// серверном HTML (в отличие от клиентского Accordion, который не рендерит
// закрытое содержимое).
export async function Faq() {
  const t = await getTranslations("home.faq");

  return (
    <section aria-labelledby="faq-title" className="mx-auto w-full max-w-3xl">
      <SectionHeading id="faq-title" title={t("title")} />
      <div className="divide-y divide-surface-border overflow-hidden rounded-2xl border border-surface-border bg-surface">
        {ITEMS.map((item) => (
          <details key={item} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
              <h3 className="text-sm font-semibold text-foreground sm:text-base">
                {t(`items.${item}.question`)}
              </h3>
              <ChevronDown className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
            </summary>
            <p className="px-5 pb-5 text-sm leading-relaxed text-muted">
              {t.rich(`items.${item}.answer`, {
                qr: (chunks) => (
                  <Link
                    href="/qr"
                    className="font-medium text-accent hover:underline"
                  >
                    {chunks}
                  </Link>
                ),
              })}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
