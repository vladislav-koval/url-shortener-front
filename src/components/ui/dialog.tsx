"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import {
  isTopOverlay,
  OVERLAY_Z_INDEX,
  popOverlay,
  pushOverlay,
} from "@/lib/overlay-stack";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  /** Доп. классы на карточку диалога (например ширина на desktop) */
  panelClassName?: string;
  /**
   * Рендерится вне скроллящейся области (после overflow-y-auto), а не
   * внутри неё через sticky — иначе скроллбар растягивается на всю
   * высоту контента, включая футер, и выглядит так, будто скроллится
   * то, что на самом деле всегда на виду.
   */
  footer?: ReactNode;
}

export function Dialog({
  open,
  onClose,
  title,
  children,
  panelClassName = "",
  footer,
}: DialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const [overlayId] = useState(() => Symbol("dialog"));

  // Всегда держим актуальный callback,
  // но не перерегистрируем overlay при его изменении.
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    pushOverlay(overlayId);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isTopOverlay(overlayId)) {
        onCloseRef.current();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      popOverlay(overlayId);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, overlayId]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4"
      style={{ zIndex: OVERLAY_Z_INDEX }}
      onClick={(e) => {
        if (e.target === e.currentTarget && isTopOverlay(overlayId)) {
          onClose();
        }
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === "string" ? title : undefined}
        className={`overflow-hidden flex h-full w-full flex-col bg-dialog-surface sm:h-[85vh] sm:max-h-[820px] sm:w-auto sm:rounded-2xl sm:border sm:border-dialog-border sm:shadow-[var(--dialog-shadow)] ${panelClassName}`}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-surface-border px-4 py-3 sm:px-6">
          <h2 className="text-base font-semibold text-foreground">{title}</h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-background hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="themed-scroll min-h-0 flex-1 overflow-y-auto">
          {children}
        </div>

        {footer && <div className="shrink-0">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
