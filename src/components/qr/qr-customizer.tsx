"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { QrPreview } from "@/components/qr/qr-preview";
import { QrContrastWarning } from "@/components/qr/qr-contrast-warning";
import { QrPresetSelector } from "@/components/qr/qr-preset-selector";
import { QrPatternSettings } from "@/components/qr/qr-pattern-settings";
import { QrCornerSettings } from "@/components/qr/qr-corner-settings";
import { QrColorSettings } from "@/components/qr/qr-color-settings";
import { QrLogoSettings } from "@/components/qr/qr-logo-settings";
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
// через onOptionsChange и тут же перерисовывает QrPreview. Footer (Сбросить
// + QrActions) сюда не входит — он рендерится отдельно в QrCustomizeDialog,
// вне скроллящейся области Dialog.
export function QrCustomizer({
  value,
  options,
  onOptionsChange,
}: {
  value: string;
  options: QrOptions;
  onOptionsChange: (options: QrOptions) => void;
}) {
  const t = useTranslations("qr");

  const handleChange = (patch: Partial<QrOptions>) => {
    onOptionsChange({ ...options, ...patch });
  };

  return (
    // Паддинг тут только sm: — базовый (мобильный) паддинг живёт внутри
    // самой sticky-обёртки превью и в settings-колонке отдельно. Если бы он
    // был на этом общем родителе, sticky-элемент первые ~16px скролла ещё
    // ехал бы вместе с контентом (пока скролл не "доедал" паддинг родителя
    // над ним) и только потом прилипал — на мобилке это было видно как
    // лёгкий сдвиг превью перед тем как оно зафиксируется.
    <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8 sm:p-6">
      {/* sticky на всех брейкпоинтах — на мобилке (top-0) превью всегда
          на виду над скроллящимися настройками, на десктопе (top-6) это
          просто закреплённая боковая колонка. Размер — чистый CSS
          (sm:h-60/w-60 = те же 240px, что были раньше), без JS-детекта
          мобилки/десктопа. */}
      <div className="sticky top-0 z-10 flex w-full flex-col items-center gap-2 bg-dialog-surface p-4 pb-3 sm:top-6 sm:w-60 sm:shrink-0 sm:items-start sm:p-0">
        <QrPreview
          value={value}
          options={options}
          className="h-[210px] w-[210px] sm:h-60 sm:w-60"
        />
        <QrContrastWarning options={options} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-6 px-4 pb-4 sm:px-0 sm:pb-0">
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
                <QrPatternSettings options={options} onChange={handleChange} />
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
  );
}
