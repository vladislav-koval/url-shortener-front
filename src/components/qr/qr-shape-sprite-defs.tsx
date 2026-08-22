"use client";

import { QR_SHAPE_SPRITE_SYMBOLS } from "@/lib/qr/shape-sprite";

// Общий набор <symbol> для всех статичных превью форм модулей/уголков
// (qr-pattern-settings.tsx, qr-corner-settings.tsx) — рендерится один раз
// в дереве (см. qr-customizer.tsx), дальше каждое превью — просто
// <use href="#id">, без повторной генерации QR при каждом открытии
// модалки. Разметка сгенерирована scripts/generate-qr-shape-sprite.mjs из
// реального рендера библиотеки — см. src/lib/qr/shape-sprite.ts.
export function QrShapeSpriteDefs() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: "absolute" }}
      aria-hidden
      dangerouslySetInnerHTML={{ __html: QR_SHAPE_SPRITE_SYMBOLS }}
    />
  );
}
