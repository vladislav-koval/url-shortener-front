"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { ImagePlus, X } from "lucide-react";
import type { QrOptions } from "@/lib/qr/types";

// Разумный лимит на файл — logo живёт как data: URL в памяти сессии,
// без него можно случайно раздуть state огромной картинкой.
const MAX_LOGO_BYTES = 2 * 1024 * 1024;

export function QrLogoSettings({
  options,
  onChange,
}: {
  options: QrOptions;
  onChange: (patch: Partial<QrOptions>) => void;
}) {
  const t = useTranslations("qr");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logo = options.logo;

  const handleFile = (file: File) => {
    if (file.size > MAX_LOGO_BYTES) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange({ logo: { src: reader.result, size: 0.5, margin: 0 } });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col gap-3">
      {!logo ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-surface-border px-4 py-4 text-sm font-medium text-muted transition-colors hover:border-accent hover:text-foreground cursor-pointer"
        >
          <ImagePlus className="h-4 w-4" />
          {t("uploadLogo")}
        </button>
      ) : (
        <div className="flex items-center gap-3 rounded-xl border border-surface-border bg-background p-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- data: URL из FileReader, next/image тут не к месту */}
          <img
            src={logo.src}
            alt=""
            className="h-10 w-10 rounded-md object-contain"
          />
          <span className="flex-1 text-sm text-foreground">
            {t("logoAdded")}
          </span>
          <button
            type="button"
            onClick={() => onChange({ logo: undefined })}
            aria-label={t("removeLogo")}
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-danger cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {logo && (
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted">
            {t("logoSize")}
          </span>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={logo.size ?? 0.4}
            onChange={(e) =>
              onChange({ logo: { ...logo, size: Number(e.target.value) } })
            }
            className="cursor-pointer accent-accent"
          />
        </label>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
