"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { QrCode as QrCodeIcon } from "lucide-react";
import { Popover } from "@/components/ui/popover";
import { QrPreview } from "@/components/qr/qr-preview";
import { QrActions } from "@/components/qr/qr-actions";
import { QrCustomizeDialog } from "@/components/qr/qr-customize-dialog";
import { DEFAULT_QR_OPTIONS, type QrOptions } from "@/lib/qr/types";

// Маленький popover для карточки короткой ссылки. Сам компонент про
// произвольное value — ShortLink в него не протекает, вызывающая сторона
// сама решает, какую строку показать (короткий URL, любой другой value).
//
// options-состояние живёт здесь (не в Dialog и не в родителе): пока
// кастомизация QR нигде не сохраняется на бэке, ей достаточно жить в
// рамках текущей сессии страницы — и popover, и большой Dialog читают
// один и тот же state, так что после Customize маленький preview тоже
// покажет применённый стиль.
export function QrPopover({
  value,
  options: initialOptions,
  fileName,
  className = "",
}: {
  value: string;
  options?: QrOptions;
  fileName?: string;
  className?: string;
}) {
  const t = useTranslations("qr");
  const [options, setOptions] = useState<QrOptions>(initialOptions ?? {});
  const [customizeOpen, setCustomizeOpen] = useState(false);

  return (
    <>
      <Popover
        align="end"
        rootClassName={className}
        trigger={({ onClick, "aria-expanded": expanded }) => (
          <button
            type="button"
            onClick={onClick}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1.5 rounded-lg border border-surface-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface cursor-pointer"
          >
            <QrCodeIcon className="h-4 w-4" />
            {t("button")}
          </button>
        )}
        panelClassName="w-80 rounded-2xl border border-surface-border bg-dialog-surface p-4 shadow-xl"
      >
        {({ close }) => (
          <div className="flex flex-col items-center gap-3">
            <QrPreview value={value} options={options} size={160} />
            <QrActions value={value} options={options} fileName={fileName} className="w-full" />
            <button
              type="button"
              onClick={() => {
                close();
                setCustomizeOpen(true);
              }}
              className="mt-1 text-sm font-medium text-accent transition-colors hover:underline cursor-pointer"
            >
              {t("customize")}
            </button>
          </div>
        )}
      </Popover>

      <QrCustomizeDialog
        open={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        value={value}
        options={options}
        onOptionsChange={setOptions}
        onReset={() => setOptions(DEFAULT_QR_OPTIONS)}
        fileName={fileName}
      />
    </>
  );
}
