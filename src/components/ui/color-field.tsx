"use client";

import { useEffect, useRef, useState } from "react";
import { HexColorInput, HexColorPicker } from "react-colorful";
import throttle from "lodash/throttle";
import { Popover } from "@/components/ui/popover";

const THROTTLE_MS = 150;
const HEX_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

type ColorFieldProps = {
  label: string;
  value: string;
  onChange: (color: string) => void;
  className?: string;
};

export function ColorField({
  label,
  value,
  onChange,
  className = "",
}: ColorFieldProps) {
  const [color, setColor] = useState(value);

  const onChangeRef = useRef(onChange);
  const lastEmittedRef = useRef<string | null>(null);
  const throttledChangeRef = useRef<ReturnType<typeof throttle> | null>(null);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const throttled = throttle(
      (next: string) => {
        lastEmittedRef.current = next;
        onChangeRef.current(next);
      },
      THROTTLE_MS,
      {
        leading: true,
        trailing: true,
      },
    );

    throttledChangeRef.current = throttled;

    return () => {
      throttled.cancel();
      throttledChangeRef.current = null;
    };
  }, []);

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
  }, [value]);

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
            className="flex cursor-pointer items-center gap-2 rounded-lg border border-card-border bg-card-surface px-2 py-1.5"
            onClick={onClick}
            aria-expanded={expanded}
          >
            <span
              className="h-6 w-6 shrink-0 rounded border border-surface-border"
              style={{ backgroundColor: color }}
            />

            <HexColorInput
              color={color}
              onChange={handleHexChange}
              prefixed
              className="min-w-0 flex-1 bg-transparent font-mono text-sm text-foreground outline-none"
            />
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
