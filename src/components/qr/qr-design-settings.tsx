"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { QrPatternSettings } from "@/components/qr/qr-pattern-settings";
import {
  QrCornerDotSettings,
  QrCornerSquareSettings,
} from "@/components/qr/qr-corner-settings";
import type { QrOptions } from "@/lib/qr/types";

type DesignSection = "pattern" | "cornerSquare" | "cornerDot";

// Содержимое верхнеуровневого accordion "Дизайн": три вложенных
// accordion-раздела (Форма модулей / Внешняя рамка / Внутренняя точка),
// работающих как exclusive-группа — открыт максимум один, открытие
// другого закрывает текущий, открытый можно закрыть (тогда закрыты все
// три). Это независимо от самого accordion "Дизайн" и его соседей
// (Цвета/Логотип), которые остаются multi-open как раньше.
export function QrDesignSettings({
  options,
  onChange,
}: {
  options: QrOptions;
  onChange: (patch: Partial<QrOptions>) => void;
}) {
  const t = useTranslations("qr");
  const [openSection, setOpenSection] = useState<DesignSection | null>(null);

  const toggle = (section: DesignSection) => () =>
    setOpenSection((current) => (current === section ? null : section));

  return (
    <Accordion>
      <AccordionItem
        title={t("sections.pattern")}
        open={openSection === "pattern"}
        onToggle={toggle("pattern")}
      >
        <QrPatternSettings options={options} onChange={onChange} />
      </AccordionItem>
      <AccordionItem
        title={t("cornerFrame")}
        open={openSection === "cornerSquare"}
        onToggle={toggle("cornerSquare")}
      >
        <QrCornerSquareSettings options={options} onChange={onChange} />
      </AccordionItem>
      <AccordionItem
        title={t("cornerDot")}
        open={openSection === "cornerDot"}
        onToggle={toggle("cornerDot")}
      >
        <QrCornerDotSettings options={options} onChange={onChange} />
      </AccordionItem>
    </Accordion>
  );
}
