"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { QrPreview } from "@/components/qr/qr-preview";
import { QrContrastWarning } from "@/components/qr/qr-contrast-warning";
import { QrPresetSelector } from "@/components/qr/qr-preset-selector";
import { QrDesignSettings } from "@/components/qr/qr-design-settings";
import { QrShapeSpriteDefs } from "@/components/qr/qr-shape-sprite-defs";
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
  stickyTopClassName = "top-0 sm:top-6",
}: {
  value: string;
  options: QrOptions;
  onOptionsChange: (options: QrOptions) => void;
  /**
   * Tailwind top-* классы sticky-превью. По умолчанию рассчитаны на то, что
   * ближайший скроллящийся контейнер — это сам Dialog (см. QrCustomizeDialog):
   * там "верх" контейнера и есть верх видимой области, top-0 корректен.
   * Если компонент используется вне Dialog (например на отдельной странице,
   * где сайт уже держит свой sticky-хэдер вверху viewport), нужно передать
   * offset, учитывающий высоту этого хэдера — иначе превью прилипнет под
   * ним же и будет им перекрыто.
   */
  stickyTopClassName?: string;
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
      <QrShapeSpriteDefs />

      {/* sticky на всех брейкпоинтах — на мобилке превью всегда на виду
          над скроллящимися настройками, на десктопе это просто закреплённая
          боковая колонка. Размер — чистый CSS (sm:h-60/w-60 = те же 240px,
          что были раньше), без JS-детекта мобилки/десктопа. */}
      <div className={`sticky ${stickyTopClassName} z-10 flex w-full flex-col items-center gap-2 bg-dialog-surface p-4 pb-3 sm:w-60 sm:shrink-0 sm:items-start sm:p-0`}>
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
          <AccordionItem title={t("sections.design")}>
            <QrDesignSettings options={options} onChange={handleChange} />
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
