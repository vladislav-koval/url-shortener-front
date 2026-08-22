import { QrCode } from "@/components/qr/qr-code";
import type { QrOptions } from "@/lib/qr/types";

// Небольшая витрина QR под popover/страницу генератора. Сама не знает про
// короткие ссылки, только value+options. Размер — либо фиксированный px
// через size (по умолчанию), либо через className с responsive-классами
// (например разный размер на мобилке/десктопе чистым CSS, без JS-детекта
// брейкпоинта) — тогда className переопределяет size.
export function QrPreview({
  value,
  options,
  size = 160,
  className,
}: {
  value: string;
  options?: QrOptions;
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center justify-center rounded-xl border border-surface-border bg-white p-1 ${className ?? ""}`}
      style={className ? undefined : { width: size, height: size }}
    >
      <QrCode value={value} options={options} className="h-full w-full" />
    </div>
  );
}
