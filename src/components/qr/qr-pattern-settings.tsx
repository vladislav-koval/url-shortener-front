"use client";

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
  "rounded",
  "classy",
  "classy-rounded",
  "extra-rounded",
];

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
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
      {DOT_SHAPES.map((shape) => (
        <button
          key={shape}
          type="button"
          onClick={() => onChange({ dotShape: shape })}
          aria-pressed={value === shape}
          className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 transition-colors cursor-pointer ${
            value === shape
              ? "border-accent bg-accent/10"
              : "border-surface-border hover:bg-background"
          }`}
        >
          <div className="h-12 w-12 overflow-hidden rounded-md bg-white">
            <QrCode
              value={QR_SHAPE_PREVIEW_VALUE}
              options={{ dotShape: shape }}
              className="h-full w-full"
            />
          </div>
          <span className="text-center text-[11px] font-medium leading-tight text-foreground">
            {t(`patternShapes.${shape}`)}
          </span>
        </button>
      ))}
    </div>
  );
}
