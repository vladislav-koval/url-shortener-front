"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

// Обёртка чисто визуальная (рамка + разделители) — саму логику
// открытия/закрытия каждая AccordionItem держит у себя. Из-за этого
// несколько секций разрешено держать открытыми одновременно "бесплатно" —
// никакой общей координации "только одна открыта" тут нет.
export function Accordion({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`divide-y divide-surface-border overflow-hidden rounded-2xl border border-surface-border ${className}`}
    >
      {children}
    </div>
  );
}

export function AccordionItem({
  title,
  defaultOpen = false,
  children,
}: {
  title: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-4 py-3 text-left cursor-pointer"
      >
        <span className="text-sm font-semibold text-foreground">{title}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {/* grid-template-rows 0fr↔1fr — единственный чистый CSS-способ
          анимировать высоту "до auto" без JS-измерения scrollHeight. */}
      <div
        className="grid transition-[grid-template-rows] duration-300 ease-in-out"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden bg-dialog-surface">
          <div className="px-4 pb-4">{children}</div>
        </div>
      </div>
    </div>
  );
}
