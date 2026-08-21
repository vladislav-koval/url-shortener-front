"use client";

import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { QrCode } from "@/components/qr/qr-code";
import { QR_SHAPE_PREVIEW_VALUE } from "@/lib/qr/constants";
import {
  DEFAULT_QR_OPTIONS,
  type QrDotShape,
  type QrOptions,
} from "@/lib/qr/types";

const DOT_SHAPES: QrDotShape[] = [
  "square",
  "dot",
  "random-dot",
  "rounded",
  "extra-rounded",
  "vertical-line",
  "horizontal-line",
  "classy",
  "classy-rounded",
  "small-square",
  "tiny-square",
  "diamond",
  "wave",
  "heart",
  "star",
  "weave",
  "pentagon",
  "hexagon",
  "octagon",
  "circuit",
  "zebra-horizontal",
  "zebra-vertical",
  "blocks-horizontal",
  "blocks-vertical",
  "blobs",
  "soft",
];

// Считаем один раз на уровне модуля, а не `options={{ dotShape: shape }}"
// инлайном в JSX — инлайн создавал бы новый объект на каждый ре-рендер
// родителя (при любом изменении live-цвета/градиента выше), а QrCode
// следит за options по ссылке в зависимостях useEffect — новый объект
// каждый раз означал полную пересборку SVG у всех 26 мини-превью на
// каждый чих несвязанного цвета. Стабильная ссылка — эффект не перезапускается.
const PREVIEW_OPTIONS: Record<QrDotShape, QrOptions> = Object.fromEntries(
  DOT_SHAPES.map((shape) => [shape, { dotShape: shape }]),
) as Record<QrDotShape, QrOptions>;

// Шахматная подложка — стандартный индикатор прозрачности (как в
// Figma/Photoshop), чтобы было видно, что фон QR реально прозрачный.
const CHECKERBOARD_STYLE: CSSProperties = {
  backgroundImage:
    "linear-gradient(45deg, #d1d5db 25%, transparent 25%), linear-gradient(-45deg, #d1d5db 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #d1d5db 75%), linear-gradient(-45deg, transparent 75%, #d1d5db 75%)",
  backgroundSize: "8px 8px",
  backgroundPosition: "0 0, 0 4px, 4px -4px, -4px 0px",
};

export function QrPatternSettings({
  options,
  onChange,
}: {
  options: QrOptions;
  onChange: (patch: Partial<QrOptions>) => void;
}) {
  const t = useTranslations("qr");
  const value = options.dotShape ?? DEFAULT_QR_OPTIONS.dotShape;

  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-3">
      {DOT_SHAPES.map((shape) => (
        <button
          key={shape}
          type="button"
          onClick={() => onChange({ dotShape: shape })}
          aria-pressed={value === shape}
          className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 transition-colors cursor-pointer ${
            value === shape
              ? "border-accent bg-selected-bg"
              : "border-card-border bg-card-surface hover:border-card-border-hover hover:bg-card-hover"
          }`}
        >
          <div
            className="relative h-14 w-14 overflow-hidden rounded-md"
            style={CHECKERBOARD_STYLE}
          >
            {/* В масштабе всего QR форма точки неразличима — приближаем к
                центру (там только модули данных, без finder-паттернов
                уголков), чтобы саму форму было реально видно. */}
            <div
              className="absolute inset-0"
              style={{ transform: "scale(4.14)", transformOrigin: "center" }}
            >
              <QrCode
                value={QR_SHAPE_PREVIEW_VALUE}
                options={PREVIEW_OPTIONS[shape]}
                className="h-full w-full"
              />
            </div>
          </div>
          <span className="text-center text-[11px] font-medium leading-tight text-foreground">
            {t(`patternShapes.${shape}`)}
          </span>
        </button>
      ))}
    </div>
  );
}
