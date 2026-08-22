"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { CircleHelp } from "lucide-react";
import { ColorField } from "@/components/ui/color-field";
import { Tooltip } from "@/components/ui/tooltip";
import { QR_LIVE_EDIT_THROTTLE_MS } from "@/lib/qr/constants";
import {
  DEFAULT_QR_OPTIONS,
  type QrGradientType,
  type QrOptions,
} from "@/lib/qr/types";
import { useThrottledCallback } from "@/lib/use-throttled-callback";

const GRADIENT_TYPES: QrGradientType[] = ["linear", "radial"];

// Gradient — подсекция здесь же, а не отдельный компонент: пара полей,
// появляющихся по одному чекбоксу, отдельный файл был бы избыточным
// дроблением ради дробления.
export function QrColorSettings({
  options,
  onChange,
}: {
  options: QrOptions;
  onChange: (patch: Partial<QrOptions>) => void;
}) {
  const t = useTranslations("qr");
  const foreground =
    options.foregroundColor ?? DEFAULT_QR_OPTIONS.foregroundColor ?? "#000000";
  const background =
    options.backgroundColor ?? DEFAULT_QR_OPTIONS.backgroundColor ?? "#ffffff";
  const useSeparateCornerColors = Boolean(
    options.cornerSquareColor || options.cornerDotColor,
  );
  const gradient = options.gradient;

  // Слайдер поворота — тот же паттерн, что и ColorField: ползунок двигаем
  // сразу (локальный state), а тяжёлую перегенерацию QR — throttle. Без
  // этого при отпущенном ползунке значение может откатиться назад из-за
  // задержанного trailing-вызова throttle поверх более свежего значения.
  const [rotation, setRotation] = useState(gradient?.rotation ?? 0);
  const lastEmittedRotationRef = useRef<number | null>(null);

  const throttledRotationChangeRef = useThrottledCallback((next: number) => {
    lastEmittedRotationRef.current = next;
    onChange({
      gradient: gradient ? { ...gradient, rotation: next } : undefined,
    });
  }, QR_LIVE_EDIT_THROTTLE_MS);

  useEffect(() => {
    const externalRotation = gradient?.rotation ?? 0;

    if (externalRotation === lastEmittedRotationRef.current) {
      lastEmittedRotationRef.current = null;
      return;
    }

    lastEmittedRotationRef.current = null;
    throttledRotationChangeRef.current?.cancel();
    setRotation(externalRotation);
  }, [gradient?.rotation, throttledRotationChangeRef]);

  const handleRotationChange = (next: number) => {
    setRotation(next);
    throttledRotationChangeRef.current?.(next);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <ColorField
          label={t("foreground")}
          value={foreground}
          onChange={(v) => onChange({ foregroundColor: v })}
          disabled={Boolean(gradient)}
          rightContent={
            gradient && (
              <Tooltip text={t("foregroundDisabledByGradientHint")}>
                <CircleHelp className="h-4 w-4 cursor-help text-muted" />
              </Tooltip>
            )
          }
        />
        <ColorField
          label={t("background")}
          value={background}
          onChange={(v) => onChange({ backgroundColor: v })}
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          checked={useSeparateCornerColors}
          onChange={(e) =>
            onChange(
              e.target.checked
                ? { cornerSquareColor: foreground, cornerDotColor: foreground }
                : { cornerSquareColor: undefined, cornerDotColor: undefined },
            )
          }
          className="h-4 w-4 cursor-pointer accent-accent"
        />
        {t("useSeparateCornerColors")}
      </label>

      {useSeparateCornerColors && (
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-surface-border bg-background p-3">
          <ColorField
            label={t("cornerFrameColor")}
            value={options.cornerSquareColor ?? foreground}
            onChange={(v) => onChange({ cornerSquareColor: v })}
          />
          <ColorField
            label={t("cornerDotColor")}
            value={options.cornerDotColor ?? foreground}
            onChange={(v) => onChange({ cornerDotColor: v })}
          />
        </div>
      )}

      <div className="flex flex-col gap-3 border-t border-surface-border pt-4">
        <label className="flex items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            checked={Boolean(gradient)}
            onChange={(e) =>
              onChange({
                gradient: e.target.checked
                  ? {
                      type: "linear",
                      rotation: 0,
                      colors: [foreground, foreground],
                    }
                  : undefined,
              })
            }
            className="h-4 w-4 cursor-pointer accent-accent"
          />
          {t("useGradient")}
        </label>

        {gradient && (
          <div className="flex flex-col gap-3 rounded-xl border border-surface-border bg-background p-3">
            <div className="grid grid-cols-2 gap-3">
              <ColorField
                label={t("gradientColor1")}
                value={gradient.colors[0]}
                onChange={(v) =>
                  onChange({
                    gradient: { ...gradient, colors: [v, gradient.colors[1]] },
                  })
                }
              />
              <ColorField
                label={t("gradientColor2")}
                value={gradient.colors[1]}
                onChange={(v) =>
                  onChange({
                    gradient: { ...gradient, colors: [gradient.colors[0], v] },
                  })
                }
              />
            </div>

            <div>
              <p className="mb-1.5 text-xs font-medium text-muted">
                {t("gradientType")}
              </p>
              <div className="flex gap-2">
                {GRADIENT_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() =>
                      onChange({ gradient: { ...gradient, type } })
                    }
                    aria-pressed={gradient.type === type}
                    className={`flex-1 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                      gradient.type === type
                        ? "border-accent bg-selected-bg text-foreground"
                        : "border-card-border text-muted hover:border-card-border-hover hover:bg-card-hover"
                    }`}
                  >
                    {t(`gradientTypes.${type}`)}
                  </button>
                ))}
              </div>
            </div>

            {gradient.type === "linear" && (
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted">
                  {t("gradientRotation")}: {rotation}°
                </span>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={rotation}
                  onChange={(e) => handleRotationChange(Number(e.target.value))}
                  className="cursor-pointer accent-accent"
                />
              </label>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
