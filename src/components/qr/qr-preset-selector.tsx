"use client";

import { useTranslations } from "next-intl";
import { QrCode } from "@/components/qr/qr-code";
import { QR_PRESETS } from "@/lib/qr/presets";
import { DEFAULT_QR_OPTIONS, type QrOptions } from "@/lib/qr/types";

// Превью пресета зафиксировано на дефолтных цветах и считается один раз на
// уровне модуля — не реагирует вообще ни на что (ни на live-цвет, ни на
// градиент/лого/цвета уголков), рисуется один раз при монтировании и
// больше никогда. Превью форм модулей/уголков (qr-pattern-settings.tsx,
// qr-corner-settings.tsx) вообще больше не генерируются через библиотеку —
// заменены на статичный SVG-спрайт (см. lib/qr/shape-sprite.ts); пресеты
// сознательно остаются настоящими QR-рендерами — превью пресета должно
// показывать актуальный value, а не фиксированную заглушку.
const PRESET_PREVIEW_OPTIONS: Record<(typeof QR_PRESETS)[number]["id"], QrOptions> =
  Object.fromEntries(
    QR_PRESETS.map((preset) => [
      preset.id,
      {
        foregroundColor: DEFAULT_QR_OPTIONS.foregroundColor,
        backgroundColor: DEFAULT_QR_OPTIONS.backgroundColor,
        dotShape: preset.dotShape,
        cornerSquareShape: preset.cornerSquareShape,
        cornerDotShape: preset.cornerDotShape,
      },
    ]),
  ) as Record<(typeof QR_PRESETS)[number]["id"], QrOptions>;

// Пресет трогает только форму (dots/corners) — заданные пользователем
// цвета не сбрасываются, это не отдельный "режим", а просто быстрый старт.
export function QrPresetSelector({
  value,
  options,
  onChange,
}: {
  value: string;
  options: QrOptions;
  onChange: (patch: Partial<QrOptions>) => void;
}) {
  const t = useTranslations("qr");

  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
      {QR_PRESETS.map((preset) => {
        const active =
          options.dotShape === preset.dotShape &&
          options.cornerSquareShape === preset.cornerSquareShape &&
          options.cornerDotShape === preset.cornerDotShape;

        return (
          <button
            key={preset.id}
            type="button"
            onClick={() =>
              onChange({
                dotShape: preset.dotShape,
                cornerSquareShape: preset.cornerSquareShape,
                cornerDotShape: preset.cornerDotShape,
              })
            }
            aria-pressed={active}
            className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 transition-colors cursor-pointer ${
              active
                ? "border-accent bg-selected-bg"
                : "border-card-border bg-card-surface hover:border-card-border-hover hover:bg-card-hover"
            }`}
          >
            <div className="h-14 w-14 overflow-hidden rounded-md bg-white">
              <QrCode
                value={value}
                options={PRESET_PREVIEW_OPTIONS[preset.id]}
                className="h-full w-full"
              />
            </div>
            <span className="text-center text-[11px] font-medium leading-tight text-foreground">
              {t(`presets.${preset.id}`)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
