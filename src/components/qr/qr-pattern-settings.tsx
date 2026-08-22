"use client";

import { useTranslations } from "next-intl";
import { ShapeOption } from "@/components/qr/qr-shape-option";
import { DOT_SHAPES } from "@/lib/qr/shapes";
import { DEFAULT_QR_OPTIONS, type QrOptions } from "@/lib/qr/types";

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
    <div className="grid grid-cols-3 gap-2 lg:grid-cols-5">
      {DOT_SHAPES.map((shape) => (
        <ShapeOption
          key={shape}
          active={value === shape}
          label={t(`patternShapes.${shape}`)}
          onClick={() => onChange({ dotShape: shape })}
          symbolId={`qr-pattern-${shape}`}
          rounded
        />
      ))}
    </div>
  );
}
