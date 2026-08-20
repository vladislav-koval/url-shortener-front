"use client";

import { useTranslations } from "next-intl";
import { Dialog } from "@/components/ui/dialog";
import { QrCustomizer } from "@/components/qr/qr-customizer";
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
    >
      <QrCustomizer
        value={value}
        options={options}
        onOptionsChange={onOptionsChange}
        onReset={onReset}
        fileName={fileName}
      />
    </Dialog>
  );
}
