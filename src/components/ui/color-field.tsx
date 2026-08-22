"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { HexColorInput, HexColorPicker } from "react-colorful";
import { Popover } from "@/components/ui/popover";
import { useThrottledCallback } from "@/lib/use-throttled-callback";
import { QR_LIVE_EDIT_THROTTLE_MS } from "@/lib/qr/constants";

const HEX_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

type ColorFieldProps = {
  label: string;
  value: string;
  onChange: (color: string) => void;
  className?: string;
  disabled?: boolean;
  /** Произвольный контент справа внутри поля, например Tooltip с иконкой-подсказкой */
  rightContent?: ReactNode;
};

export function ColorField({
  label,
  value,
  onChange,
  className = "",
  disabled = false,
  rightContent,
}: ColorFieldProps) {
  const [color, setColor] = useState(value);

  const onChangeRef = useRef(onChange);
  const lastEmittedRef = useRef<string | null>(null);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const throttledChangeRef = useThrottledCallback((next: string) => {
    lastEmittedRef.current = next;
    onChangeRef.current(next);
  }, QR_LIVE_EDIT_THROTTLE_MS);

  // Синхронизация с value снаружи:
  // preset, reset и т.д.
  //
  // Если value пришёл от нашего собственного onChange,
  // локальный color не обновляем, чтобы picker во время drag
  // не откатывался назад из-за throttle.
  useEffect(() => {
    if (value === lastEmittedRef.current) {
      lastEmittedRef.current = null;
      return;
    }

    lastEmittedRef.current = null;
    throttledChangeRef.current?.cancel();
    setColor(value);
  }, [value, throttledChangeRef]);

  const handlePickerChange = (next: string) => {
    // Picker визуально обновляем сразу.
    setColor(next);

    // Тяжёлую перегенерацию QR ограничиваем throttle.
    throttledChangeRef.current?.(next);
  };

  const handleHexChange = (next: string) => {
    const normalized = next.startsWith("#") ? next : `#${next}`;

    setColor(normalized);

    if (!HEX_RE.test(normalized)) {
      return;
    }

    // Если до этого двигали picker, отменяем его trailing-вызов,
    // чтобы старый цвет позже не перезаписал введённый вручную.
    throttledChangeRef.current?.cancel();

    lastEmittedRef.current = normalized;
    onChangeRef.current(normalized);
  };

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-xs font-medium text-muted">{label}</span>

      <Popover
        align="start"
        rootClassName="block"
        trigger={({ onClick, "aria-expanded": expanded }) => (
          <div
            className={`flex items-center gap-2 rounded-lg border border-card-border bg-card-surface px-2 py-1.5 ${
              disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
            }`}
            onClick={disabled ? undefined : onClick}
            aria-expanded={expanded}
            aria-disabled={disabled}
          >
            <span
              className="h-6 w-6 shrink-0 rounded border border-surface-border"
              style={{ backgroundColor: color }}
            />

            <HexColorInput
              color={color}
              onChange={handleHexChange}
              prefixed
              disabled={disabled}
              className="min-w-0 flex-1 bg-transparent font-mono text-sm text-foreground outline-none disabled:cursor-not-allowed"
            />

            {rightContent}
          </div>
        )}
        panelClassName="rounded-xl border border-surface-border bg-dialog-surface p-3 shadow-lg"
      >
        {({ close }) => (
          <>
            <HexColorPicker color={color} onChange={handlePickerChange} />

            <button
              type="button"
              onClick={close}
              className="mt-3 w-full cursor-pointer rounded-lg border border-surface-border px-3 py-1.5 text-sm text-foreground"
            >
              Done
            </button>
          </>
        )}
      </Popover>
    </div>
  );
}
