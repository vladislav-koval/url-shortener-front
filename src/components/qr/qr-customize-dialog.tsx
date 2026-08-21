"use client";

import { useTranslations } from "next-intl";
import { Dialog } from "@/components/ui/dialog";
import { QrCustomizer } from "@/components/qr/qr-customizer";
import { QrActions } from "@/components/qr/qr-actions";
import type { QrOptions } from "@/lib/qr/types";

// Отдельный Dialog, а не расширение маленького QrPopover — на desktop
// центрированное modal, на мобилке Dialog сам разворачивается в fullscreen.
export function QrCustomizeDialog({
  open,
  onClose,
  value,
  options,
  onOptionsChange,
  onReset,
  fileName,
}: {
  open: boolean;
  onClose: () => void;
  value: string;
  options: QrOptions;
  onOptionsChange: (options: QrOptions) => void;
  onReset: () => void;
  fileName?: string;
}) {
  const t = useTranslations("qr");

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t("customizeTitle")}
      panelClassName="sm:w-full sm:max-w-3xl"
      footer={
        <div className="flex flex-col-reverse items-stretch gap-3 border-t border-surface-border bg-dialog-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <button
            type="button"
            onClick={onReset}
            className="text-sm font-medium text-muted transition-colors hover:text-foreground cursor-pointer"
          >
            {t("reset")}
          </button>
          <QrActions
            value={value}
            options={options}
            fileName={fileName}
            className="w-full sm:w-72"
          />
        </div>
      }
    >
      <QrCustomizer
        value={value}
        options={options}
        onOptionsChange={onOptionsChange}
      />
    </Dialog>
  );
}
