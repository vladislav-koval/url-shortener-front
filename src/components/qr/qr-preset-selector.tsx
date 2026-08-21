"use client";

import { useTranslations } from "next-intl";
import { QrCode } from "@/components/qr/qr-code";
import { QR_PRESETS } from "@/lib/qr/presets";
import type { QrOptions } from "@/lib/qr/types";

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
                options={{
                  foregroundColor: options.foregroundColor,
                  backgroundColor: options.backgroundColor,
                  dotShape: preset.dotShape,
                  cornerSquareShape: preset.cornerSquareShape,
                  cornerDotShape: preset.cornerDotShape,
                }}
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
