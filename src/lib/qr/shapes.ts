// Единый source of truth для форм QR — типы выводятся из массивов
// значений (не наоборот, как раньше в types.ts). Новая форма добавляется
// один раз здесь — типы и UI-списки обновляются автоматически, больше
// ничего по проекту синхронизировать не нужно (см. qr-pattern-settings.tsx,
// qr-corner-settings.tsx, scripts/generate-qr-shape-sprite.mjs — все они
// уже читают списки отсюда).
export const DOT_SHAPES = [
  "square",
  "dot",
  "random-dot",
  "rounded",
  "extra-rounded",
  "vertical-line",
  "horizontal-line",
  "classy",
  "classy-rounded",
  "small-square",
  "tiny-square",
  "diamond",
  "wave",
  "heart",
  "star",
  "weave",
  "pentagon",
  "hexagon",
  "octagon",
  "circuit",
  "zebra-horizontal",
  "zebra-vertical",
  "blocks-horizontal",
  "blocks-vertical",
  "blobs",
  "soft",
] as const;

export type QrDotShape = (typeof DOT_SHAPES)[number];

// У обоих типов уголков в библиотеке `type?: `${CornerSquareType | DotType}`` —
// то есть поверх собственных corner-specific значений (inpoint/outpoint/
// center-circle) уголок технически принимает вообще любую форму из
// QrDotShape, включая "soft". Эти списки нужны только чтобы вывести полный
// тип — в UI не участвуют (см. CORNER_SQUARE_SHAPES/CORNER_DOT_SHAPES ниже).
const CORNER_SQUARE_SUPPORTED_SHAPES = [
  ...DOT_SHAPES,
  "inpoint",
  "outpoint",
  "center-circle",
] as const;

const CORNER_DOT_SUPPORTED_SHAPES = [...DOT_SHAPES, "inpoint", "outpoint"] as const;

export type QrCornerSquareShape = (typeof CORNER_SQUARE_SUPPORTED_SHAPES)[number];
export type QrCornerDotShape = (typeof CORNER_DOT_SUPPORTED_SHAPES)[number];

// UI-списки — то, что реально показывается пикерами и использует
// генератор превью. "soft" сюда не входит: в уголке (один большой
// элемент, а не мозаика мелких плиток) он рендерится идентично "blobs"
// (проверено на живом SVG) — чистый визуальный дубль, хотя типом
// (QrCornerSquareShape/QrCornerDotShape выше) по-прежнему поддерживается.
export const CORNER_SQUARE_SHAPES = CORNER_SQUARE_SUPPORTED_SHAPES.filter(
  (shape) => shape !== "soft",
) satisfies QrCornerSquareShape[];

export const CORNER_DOT_SHAPES = CORNER_DOT_SUPPORTED_SHAPES.filter(
  (shape) => shape !== "soft",
) satisfies QrCornerDotShape[];
