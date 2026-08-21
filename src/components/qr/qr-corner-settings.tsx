"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  DEFAULT_QR_OPTIONS,
  type QrCornerDotShape,
  type QrCornerSquareShape,
  type QrOptions,
} from "@/lib/qr/types";

const CORNER_SQUARE_SHAPES: QrCornerSquareShape[] = ["square", "extra-rounded", "dot"];
const CORNER_DOT_SHAPES: QrCornerDotShape[] = ["square", "dot"];

const RADIUS: Record<string, string> = {
  square: "0px",
  "extra-rounded": "10px",
  dot: "9999px",
};

function ShapeOption({
  active,
  label,
  onClick,
  children,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 transition-colors cursor-pointer ${
        active
          ? "border-accent bg-selected-bg"
          : "border-card-border bg-card-surface hover:border-card-border-hover hover:bg-card-hover"
      }`}
    >
      <div className="flex h-12 w-12 items-center justify-center">{children}</div>
      <span className="text-center text-[11px] font-medium leading-tight text-foreground">
        {label}
      </span>
    </button>
  );
}

// Корневой уголок QR (finder pattern) состоит из двух отдельно
// настраиваемых частей — рамки снаружи и точки внутри. Показываем это
// как два подписанных блока, а не единый список — чтобы было явно видно,
// какую именно часть меняет каждый выбор.
export function QrCornerSettings({
  options,
  onChange,
}: {
  options: QrOptions;
  onChange: (patch: Partial<QrOptions>) => void;
}) {
  const t = useTranslations("qr");
  const squareValue = options.cornerSquareShape ?? DEFAULT_QR_OPTIONS.cornerSquareShape;
  const dotValue = options.cornerDotShape ?? DEFAULT_QR_OPTIONS.cornerDotShape;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="mb-2 text-xs font-medium text-muted">{t("cornerFrame")}</p>
        <div className="grid grid-cols-3 gap-2">
          {CORNER_SQUARE_SHAPES.map((shape) => (
            <ShapeOption
              key={shape}
              active={squareValue === shape}
              label={t(`cornerSquareShapes.${shape}`)}
              onClick={() => onChange({ cornerSquareShape: shape })}
            >
              <div
                className="h-9 w-9 border-[3px] border-foreground"
                style={{ borderRadius: RADIUS[shape] }}
              />
            </ShapeOption>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-medium text-muted">{t("cornerDot")}</p>
        <div className="grid grid-cols-3 gap-2">
          {CORNER_DOT_SHAPES.map((shape) => (
            <ShapeOption
              key={shape}
              active={dotValue === shape}
              label={t(`cornerDotShapes.${shape}`)}
              onClick={() => onChange({ cornerDotShape: shape })}
            >
              <div className="h-5 w-5 bg-foreground" style={{ borderRadius: RADIUS[shape] }} />
            </ShapeOption>
          ))}
        </div>
      </div>
    </div>
  );
}
