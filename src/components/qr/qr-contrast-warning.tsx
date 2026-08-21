"use client";

import { useEffect, useRef, useState } from "react";
import debounce from "lodash/debounce";
import { useTranslations } from "next-intl";
import { AlertTriangle } from "lucide-react";
import { hasLowContrast } from "@/lib/qr/contrast";
import type { QrOptions } from "@/lib/qr/types";

const DEBOUNCE_MS = 300;

// Сам расчёт контраста дешёвый (пара умножений), но options меняются
// на каждый чих во время live-редактирования цвета — debounce тут не
// ради производительности расчёта, а чтобы плашка не мигала туда-сюда
// при каждом промежуточном значении во время перетаскивания пикера.
export function QrContrastWarning({ options }: { options: QrOptions }) {
  const t = useTranslations("qr");
  const [lowContrast, setLowContrast] = useState(() => hasLowContrast(options));

  const debouncedCheckRef = useRef<ReturnType<typeof debounce> | null>(null);

  useEffect(() => {
    const debounced = debounce((opts: QrOptions) => {
      setLowContrast(hasLowContrast(opts));
    }, DEBOUNCE_MS);
    debouncedCheckRef.current = debounced;
    return () => {
      debounced.cancel();
      debouncedCheckRef.current = null;
    };
  }, []);

  useEffect(() => {
    debouncedCheckRef.current?.(options);
  }, [options]);

  if (!lowContrast) return null;

  return (
    <div className="flex w-full items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <span>{t("lowContrastWarning")}</span>
    </div>
  );
}
