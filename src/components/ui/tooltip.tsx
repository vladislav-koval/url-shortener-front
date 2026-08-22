"use client";

import { createPortal } from "react-dom";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { OVERLAY_Z_INDEX } from "@/lib/overlay-stack";

const VIEWPORT_SAFE_MARGIN = 8;
const GAP = 6;

const INITIAL_STYLE: CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  visibility: "hidden",
};

interface TooltipProps {
  text: string;
  children: ReactNode;
}

export function Tooltip({ text, children }: TooltipProps) {
  const [open, setOpen] = useState(false);

  const tooltipId = useId();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const [style, setStyle] = useState<CSSProperties>(INITIAL_STYLE);

  const reposition = useCallback(() => {
    const anchor = anchorRef.current;
    const panel = panelRef.current;

    if (!anchor || !panel) return;

    const anchorRect = anchor.getBoundingClientRect();
    const panelWidth = panel.offsetWidth;
    const panelHeight = panel.offsetHeight;

    // Выравниваем правый край tooltip по правому краю anchor.
    let left = anchorRect.right - panelWidth;

    const maxLeft = Math.max(
      VIEWPORT_SAFE_MARGIN,
      window.innerWidth - panelWidth - VIEWPORT_SAFE_MARGIN,
    );

    left = Math.min(Math.max(left, VIEWPORT_SAFE_MARGIN), maxLeft);

    // По умолчанию показываем над anchor.
    let top = anchorRect.top - GAP - panelHeight;

    // Если сверху не помещается — показываем снизу.
    if (top < VIEWPORT_SAFE_MARGIN) {
      top = anchorRect.bottom + GAP;
    }

    // Финальная страховка от выхода за нижнюю границу viewport.
    const maxTop = Math.max(
      VIEWPORT_SAFE_MARGIN,
      window.innerHeight - panelHeight - VIEWPORT_SAFE_MARGIN,
    );

    top = Math.min(Math.max(top, VIEWPORT_SAFE_MARGIN), maxTop);

    setStyle({
      position: "fixed",
      top,
      left,
      zIndex: OVERLAY_Z_INDEX,
      maxWidth: `calc(100vw - ${VIEWPORT_SAFE_MARGIN * 2}px)`,
    });
  }, []);

  // Позиционируем до browser paint, чтобы tooltip не мигал
  // сначала в координатах 0,0.
  useLayoutEffect(() => {
    if (!open) return;

    reposition();
  }, [open, reposition]);

  // Reposition при scroll/resize и закрытие по pointerdown снаружи.
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;

      if (anchorRef.current?.contains(target)) {
        return;
      }

      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    // true нужен, чтобы поймать scroll вложенного scroll-container,
    // например контента Dialog.
    window.addEventListener("scroll", reposition, true);
    window.addEventListener("resize", reposition);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);

      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener("resize", reposition);
    };
  }, [open, reposition]);

  return (
    <span
      ref={anchorRef}
      tabIndex={0}
      aria-describedby={open ? tooltipId : undefined}
      className="relative inline-flex shrink-0 items-center justify-center"
      onPointerEnter={(event) => {
        // Hover нужен только мышке.
        if (event.pointerType === "mouse") {
          setOpen(true);
        }
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") {
          setOpen(false);
        }
      }}
      onPointerDown={(event) => {
        // Tooltip находится внутри clickable trigger ColorField,
        // поэтому не даём событию всплывать наружу.
        event.stopPropagation();

        // На touch/pen hover нет — открываем/закрываем по tap.
        if (event.pointerType !== "mouse") {
          setOpen((current) => !current);
        }
      }}
      onClick={(event) => {
        // Гасим последующий click, чтобы он не дошёл до ColorField/Popover.
        event.stopPropagation();
      }}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}

      {open &&
        createPortal(
          <div
            id={tooltipId}
            ref={panelRef}
            role="tooltip"
            style={style}
            className="pointer-events-none max-w-[220px] rounded-lg border border-surface-border bg-dialog-surface px-2 py-1 text-xs text-foreground shadow-lg"
          >
            {text}
          </div>,
          document.body,
        )}
    </span>
  );
}
