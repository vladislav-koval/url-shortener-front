"use client";

import { useState } from "react";

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

// Цветовой пикер + синхронизированный HEX-инпут. HEX держим отдельным
// state, чтобы пользователь мог печатать промежуточные (невалидные)
// значения — наружу отдаём onChange только когда строка стала валидным HEX.
export function ColorField({
  label,
  value,
  onChange,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  const [hexInput, setHexInput] = useState(value);
  // "Adjusting state while rendering" — если value поменяли снаружи (пикер,
  // пресет, reset), пересинхронизируем черновик тут же, без лишнего рендера
  // через useEffect (react-hooks/set-state-in-effect).
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    setHexInput(value);
  }

  const handleHexChange = (raw: string) => {
    const next = raw.startsWith("#") ? raw : `#${raw}`;
    setHexInput(next);
    if (HEX_RE.test(next)) {
      onChange(next);
    }
  };

  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-xs font-medium text-muted">{label}</span>
      <span className="flex items-center gap-2 rounded-lg border border-surface-border bg-background px-2 py-1.5">
        <input
          type="color"
          value={HEX_RE.test(hexInput) ? hexInput : value}
          onChange={(e) => {
            setHexInput(e.target.value);
            onChange(e.target.value);
          }}
          className="h-6 w-6 shrink-0 cursor-pointer rounded border-none bg-transparent p-0"
          aria-label={label}
        />
        <input
          type="text"
          value={hexInput}
          onChange={(e) => handleHexChange(e.target.value)}
          spellCheck={false}
          className="w-full min-w-0 bg-transparent font-mono text-sm text-foreground outline-none"
        />
      </span>
    </label>
  );
}
