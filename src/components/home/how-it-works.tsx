import { getTranslations } from "next-intl/server";
import { SectionHeading } from "./section-heading";

const STEPS = ["paste", "shorten", "share"] as const;

export async function HowItWorks() {
  const t = await getTranslations("home.howTo");

  return (
    <section aria-labelledby="howto-title">
      <SectionHeading id="howto-title" title={t("title")} />
      <ol className="grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6">
        {STEPS.map((step, i) => (
          <li key={step} className="flex gap-4 sm:flex-col sm:gap-3">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/10 text-sm font-semibold text-accent"
            >
              {i + 1}
            </span>
            <div>
              <h3 className="text-base font-semibold text-foreground">
                {t(`steps.${step}.title`)}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                {t(`steps.${step}.description`)}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
