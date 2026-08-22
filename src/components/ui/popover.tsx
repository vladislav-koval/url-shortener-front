"use client";

import { createPortal } from "react-dom";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  isTopOverlay,
  OVERLAY_Z_INDEX,
  popOverlay,
  pushOverlay,
} from "@/lib/overlay-stack";

const VIEWPORT_SAFE_MARGIN = 8;
const DEFAULT_PANEL_GAP = 8;

const INITIAL_PANEL_STYLE: CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  visibility: "hidden",

  // Панель никогда не должна вылезать за viewport целиком.
  maxWidth: `calc(100vw - ${VIEWPORT_SAFE_MARGIN * 2}px)`,
  maxHeight: `calc(100vh - ${VIEWPORT_SAFE_MARGIN * 2}px)`,
};

interface PopoverProps {
  trigger: (props: {
    onClick: () => void;
    "aria-expanded": boolean;
  }) => ReactNode;

  children: ReactNode | ((props: { close: () => void }) => ReactNode);

  align?: "start" | "end";

  /** Отступ панели от триггера, px */
  gap?: number;

  panelClassName?: string;
  rootClassName?: string;
}

export function Popover({
  trigger,
  children,
  align = "start",
  gap = DEFAULT_PANEL_GAP,
  panelClassName = "",
  rootClassName = "",
}: PopoverProps) {
  const [open, setOpen] = useState(false);
  const [overlayId] = useState(() => Symbol("popover"));

  const triggerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const [panelStyle, setPanelStyle] =
    useState<CSSProperties>(INITIAL_PANEL_STYLE);

  const reposition = useCallback(() => {
    const triggerElement = triggerRef.current;
    const panelElement = panelRef.current;

    if (!triggerElement || !panelElement) {
      return;
    }

    const triggerRect = triggerElement.getBoundingClientRect();

    const panelWidth = panelElement.offsetWidth;
    const panelHeight = panelElement.offsetHeight;

    /*
     * Горизонтальное позиционирование.
     *
     * start:
     * [ trigger ]
     * [ panel..... ]
     *
     * end:
     *      [ trigger ]
     * [.......panel ]
     */
    let left =
      align === "end" ? triggerRect.right - panelWidth : triggerRect.left;

    const maxLeft = Math.max(
      VIEWPORT_SAFE_MARGIN,
      window.innerWidth - panelWidth - VIEWPORT_SAFE_MARGIN,
    );

    left = Math.min(Math.max(left, VIEWPORT_SAFE_MARGIN), maxLeft);

    /*
     * Сколько свободного места есть с каждой стороны триггера.
     */
    const availableBelow =
      window.innerHeight - triggerRect.bottom - gap - VIEWPORT_SAFE_MARGIN;

    const availableAbove = triggerRect.top - gap - VIEWPORT_SAFE_MARGIN;

    /*
     * По умолчанию открываем вниз.
     *
     * Если вниз панель не помещается и сверху места больше —
     * переворачиваем её наверх.
     */
    const shouldOpenAbove =
      panelHeight > availableBelow && availableAbove > availableBelow;

    let top = shouldOpenAbove
      ? triggerRect.top - gap - panelHeight
      : triggerRect.bottom + gap;

    /*
     * Финальная страховка от выхода за viewport.
     */
    const maxTop = Math.max(
      VIEWPORT_SAFE_MARGIN,
      window.innerHeight - panelHeight - VIEWPORT_SAFE_MARGIN,
    );

    top = Math.min(Math.max(top, VIEWPORT_SAFE_MARGIN), maxTop);

    setPanelStyle({
      position: "fixed",
      top,
      left,
      zIndex: OVERLAY_Z_INDEX,

      maxWidth: `calc(100vw - ${VIEWPORT_SAFE_MARGIN * 2}px)`,
      maxHeight: `calc(100vh - ${VIEWPORT_SAFE_MARGIN * 2}px)`,
    });
  }, [align, gap]);

  /*
   * Панель сначала рендерится hidden, но уже position: fixed.
   * useLayoutEffect измеряет её и выставляет правильную позицию
   * до browser paint.
   */
  useLayoutEffect(() => {
    if (!open) {
      return;
    }

    reposition();
  }, [open, reposition]);

  /*
   * Регистрация в overlay-stack зависит только от lifecycle самого
   * Popover. Re-render содержимого не должен менять его место в стеке.
   */
  useEffect(() => {
    if (!open) {
      return;
    }

    pushOverlay(overlayId);

    return () => {
      popOverlay(overlayId);
    };
  }, [open, overlayId]);

  /*
   * Глобальные события вынесены отдельно от overlay-stack.
   */
  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      /*
       * Если поверх нас открыт другой overlay, например вложенный
       * Popover, родитель не должен реагировать на этот pointerdown.
       */
      if (!isTopOverlay(overlayId)) {
        return;
      }

      const target = event.target as Node;

      if (
        triggerRef.current?.contains(target) ||
        panelRef.current?.contains(target)
      ) {
        return;
      }

      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isTopOverlay(overlayId)) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    /*
     * true нужен, чтобы reposition происходил и при scroll
     * вложенного overflow-контейнера.
     */
    window.addEventListener("scroll", reposition, true);
    window.addEventListener("resize", reposition);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);

      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener("resize", reposition);
    };
  }, [open, overlayId, reposition]);

  return (
    <div ref={triggerRef} className={`inline-block ${rootClassName}`}>
      {trigger({
        onClick: () => setOpen((current) => !current),
        "aria-expanded": open,
      })}

      {open &&
        createPortal(
          <div ref={panelRef} style={panelStyle} className={panelClassName}>
            {typeof children === "function"
              ? children({
                  close: () => setOpen(false),
                })
              : children}
          </div>,
          document.body,
        )}
    </div>
  );
}
