"use client";

import { useTranslations } from "next-intl";
import { ShapeOption } from "@/components/qr/qr-shape-option";
import { CORNER_DOT_SHAPES, CORNER_SQUARE_SHAPES } from "@/lib/qr/shapes";
import { DEFAULT_QR_OPTIONS, type QrOptions } from "@/lib/qr/types";

// Корневой уголок QR (finder pattern) состоит из двух отдельно
// настраиваемых частей — рамки снаружи и точки внутри. Каждая часть теперь
// свой accordion-раздел (см. QrDesignSettings), поэтому они отрисовываются
// двумя отдельными компонентами, а не единым блоком с двумя подписями.
// В превью каждой опции вторая часть держится на дефолтном "square", чтобы
// менялась только та форма, которую показывает конкретный свотч.
export function QrCornerSquareSettings({
  options,
  onChange,
}: {
  options: QrOptions;
  onChange: (patch: Partial<QrOptions>) => void;
}) {
  const t = useTranslations("qr");
  const squareValue =
    options.cornerSquareShape ?? DEFAULT_QR_OPTIONS.cornerSquareShape;

  return (
    <div className="grid grid-cols-3 gap-2 lg:grid-cols-5">
      {CORNER_SQUARE_SHAPES.map((shape) => (
        <ShapeOption
          key={shape}
          active={squareValue === shape}
          label={t(`cornerSquareShapes.${shape}`)}
          onClick={() => onChange({ cornerSquareShape: shape })}
          symbolId={`qr-corner-square-${shape}`}
        />
      ))}
    </div>
  );
}

export function QrCornerDotSettings({
  options,
  onChange,
}: {
  options: QrOptions;
  onChange: (patch: Partial<QrOptions>) => void;
}) {
  const t = useTranslations("qr");
  const dotValue = options.cornerDotShape ?? DEFAULT_QR_OPTIONS.cornerDotShape;

  return (
    <div className="grid grid-cols-3 gap-2 lg:grid-cols-5">
      {CORNER_DOT_SHAPES.map((shape) => (
        <ShapeOption
          key={shape}
          active={dotValue === shape}
          label={t(`cornerDotShapes.${shape}`)}
          onClick={() => onChange({ cornerDotShape: shape })}
          symbolId={`qr-corner-dot-${shape}`}
        />
      ))}
    </div>
  );
}
