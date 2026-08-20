"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { QrPreview } from "@/components/qr/qr-preview";
import { QrPresetSelector } from "@/components/qr/qr-preset-selector";
import { QrPatternSettings } from "@/components/qr/qr-pattern-settings";
import { QrCornerSettings } from "@/components/qr/qr-corner-settings";
import { QrColorSettings } from "@/components/qr/qr-color-settings";
import { QrLogoSettings } from "@/components/qr/qr-logo-settings";
import { QrActions } from "@/components/qr/qr-actions";
import type { QrOptions } from "@/lib/qr/types";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-foreground">{title}</h3>
      {children}
    </div>
  );
}

// Layout полноценного редактора: превью слева/сверху (sticky), настройки
// справа/снизу. options — controlled состояние снаружи (см. QrPopover) —
// это даёт живой preview без кнопки Apply: любое изменение сразу уходит
// через onOptionsChange и тут же перерисовывает QrPreview.
export function QrCustomizer({
  value,
  options,
  onOptionsChange,
  onReset,
  fileName,
}: {
  value: string;
  options: QrOptions;
  onOptionsChange: (options: QrOptions) => void;
  onReset: () => void;
  fileName?: string;
}) {
  const t = useTranslations("qr");

  const handleChange = (patch: Partial<QrOptions>) => {
    onOptionsChange({ ...options, ...patch });
  };

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex flex-1 flex-col gap-6 p-4 sm:flex-row sm:items-start sm:gap-8 sm:p-6">
        <div className="flex justify-center sm:sticky sm:top-6 sm:shrink-0 sm:justify-start">
          <QrPreview value={value} options={options} size={240} />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <Section title={t("sections.presets")}>
            <QrPresetSelector
              value={value}
              options={options}
              onChange={handleChange}
            />
          </Section>

          <Accordion>
            <AccordionItem title={t("sections.design")} defaultOpen>
              <div className="flex flex-col gap-5">
                <div>
                  <p className="mb-2 text-xs font-semibold text-muted">
                    {t("sections.pattern")}
                  </p>
                  <QrPatternSettings
                    options={options}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <p className="mb-2 text-xs font-semibold text-muted">
                    {t("sections.corners")}
                  </p>
                  <QrCornerSettings options={options} onChange={handleChange} />
                </div>
              </div>
            </AccordionItem>
            <AccordionItem title={t("sections.colors")}>
              <QrColorSettings options={options} onChange={handleChange} />
            </AccordionItem>
            <AccordionItem title={t("sections.logo")}>
              <QrLogoSettings options={options} onChange={handleChange} />
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      {/* sticky, а не просто "внизу контента" — actions должны оставаться
          на виду при скролле длинного списка настроек, и на mobile, и на
          desktop (тут родительский скролл держит Dialog). */}
      <div className="sticky bottom-0 flex shrink-0 flex-col-reverse items-stretch gap-3 border-t border-surface-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <button
          type="button"
          onClick={onReset}
          className="text-sm font-medium text-muted transition-colors hover:text-foreground cursor-pointer"
        >
          {t("reset")}
        </button>
        <QrActions
          value={value}
          options={options}
          fileName={fileName}
          className="w-full sm:w-72"
        />
      </div>
    </div>
  );
}
