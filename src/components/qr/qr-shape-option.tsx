"use client";

// Общая карточка-свотч для превью формы модулей/уголков — рисует
// статичный спрайт (см. qr-shape-sprite-defs.tsx), не живой QR-рендер.
// Используется в qr-pattern-settings.tsx и обоих компонентах
// qr-corner-settings.tsx — раньше была своя копия в каждом файле, при
// правке разметки превью пришлось бы синхронно помнить про 2-3 места.
export function ShapeOption({
  active,
  label,
  onClick,
  symbolId,
  rounded = false,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  symbolId: string;
  /** Скруглённые углы превью — так у формы модулей, у уголков нет */
  rounded?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 transition-colors cursor-pointer ${
        active
          ? "border-accent bg-selected-bg"
          : "border-card-border bg-card-surface hover:border-card-border-hover hover:bg-card-hover"
      }`}
    >
      {/* Фон всегда белый (реальный QR — тёмные модули на светлом фоне,
          не зависит от темы приложения) — цвет модулей поэтому тоже
          зафиксирован (text-black), а не text-foreground: в тёмной теме
          foreground светлый, и на белом фоне модули были бы почти не видны. */}
      <svg
        className={`h-14 w-14 overflow-hidden bg-white text-black ${rounded ? "rounded-md" : ""}`}
        aria-hidden
      >
        <use href={`#${symbolId}`} />
      </svg>
      <span className="text-center text-[11px] font-medium leading-tight text-foreground">
        {label}
      </span>
    </button>
  );
}
