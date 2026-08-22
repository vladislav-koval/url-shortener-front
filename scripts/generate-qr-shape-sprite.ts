// Генерирует статичный SVG-спрайт превью для форм модулей/уголков QR
// (qr-pattern-settings.tsx / qr-corner-settings.tsx) — раньше эти ~81
// превью каждый раз генерировались вживую через @liquid-js/qr-code-styling
// при каждом открытии модалки настройки QR, что и давало заметную задержку
// открытия. Здесь ровно то же самое рисуется ОДИН раз (сейчас, в этом
// скрипте, не в браузере пользователя), реальные path/rect из живого
// SVG-рендера вырезаются и сохраняются как статичный спрайт.
//
// Запуск: npm run generate:qr-sprite (или node scripts/generate-qr-shape-sprite.ts)
// Списки форм — единый источник в src/lib/qr/shapes.ts (Node напрямую
// импортирует .ts, ничего дублировать здесь не нужно). Перезапускать
// скрипт достаточно после любого изменения этого файла.
import { QRCodeStyling, type Options, type RecursivePartial } from "@liquid-js/qr-code-styling";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  CORNER_DOT_SHAPES,
  CORNER_SQUARE_SHAPES,
  DOT_SHAPES,
} from "../src/lib/qr/shapes.ts";
import {
  BACKGROUND_MARGIN,
  QR_SHAPE_PREVIEW_VALUE,
} from "../src/lib/qr/constants.ts";

// Тот же коэффициент, что раньше был CROP_SCALE в qr-corner-settings.tsx —
// во сколько раз зумируем превью относительно полного QR, чтобы форма
// модуля/уголка была различима. Теперь используется только тут, один раз,
// чтобы посчитать какой кусок реального рендера вырезать в спрайт.
const CROP_SCALE = 4.14;

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

async function renderSvg(options: RecursivePartial<Options>): Promise<string> {
  const qr = new QRCodeStyling({ width: 300, height: 300, ...options });
  const svg = await qr.serialize();
  if (!svg) {
    throw new Error("qr.serialize() вернул пустой SVG");
  }
  return svg;
}

function extractClipInner(svg: string, id: string): string {
  const re = new RegExp(`<clipPath id="${id}"[^>]*>(.*?)</clipPath>`, "s");
  const match = svg.match(re);
  if (!match) {
    throw new Error(`clipPath "${id}" not found in serialized SVG`);
  }
  return match[1];
}

// Модули лежат на строгой сетке 10x10 нативных unit'ов. У <rect x y .../>
// (square-подобные формы) и у <path d="M x y ...".../> (остальные — точка
// отсчёта пути всегда совпадает с левым верхним углом той же клетки сетки,
// проверено на живом выводе библиотеки) достаточно взять x/y как левый
// верхний угол клетки. У "dot"/"random-dot" модуль — <circle cx cy r>, для
// него аналогично считаем bbox через cx/cy/r (r=5, т.е. тот же 10x10 бокс).
function elementsInWindow(clipInner: string, min: number, max: number): string[] {
  const elements = clipInner.match(/<(?:rect|path|circle)\b[^>]*\/>/g) ?? [];
  return elements.filter((el) => {
    let x: number;
    let y: number;

    if (el.startsWith("<rect")) {
      x = Number(el.match(/ x="([-\d.]+)"/)![1]);
      y = Number(el.match(/ y="([-\d.]+)"/)![1]);
    } else if (el.startsWith("<circle")) {
      const cx = Number(el.match(/ cx="([-\d.]+)"/)![1]);
      const cy = Number(el.match(/ cy="([-\d.]+)"/)![1]);
      const r = Number(el.match(/ r="([-\d.]+)"/)![1]);
      x = cx - r;
      y = cy - r;
    } else {
      const m = el.match(/d="M ([-\d.]+) ([-\d.]+)/)!;
      x = Number(m[1]);
      y = Number(m[2]);
    }

    const elMaxX = x + 10;
    const elMaxY = y + 10;
    return elMaxX > min && x < max && elMaxY > min && y < max;
  });
}

async function buildPatternSymbols(): Promise<string[]> {
  const symbols: string[] = [];
  let sharedCropSize: number | null = null;

  for (const shape of DOT_SHAPES) {
    const svg = await renderSvg({
      data: QR_SHAPE_PREVIEW_VALUE,
      dotsOptions: { color: "#000", type: shape },
      backgroundOptions: { color: "#fff", margin: BACKGROUND_MARGIN },
      cornersSquareOptions: { type: "square" },
      cornersDotOptions: { type: "square" },
    });

    const sizeMatch = svg.match(/viewBox="0 0 ([\d.]+) [\d.]+"/);
    if (!sizeMatch) {
      throw new Error(`viewBox не найден для формы "${shape}"`);
    }
    const size = Number(sizeMatch[1]);
    const cropSize = round(size / CROP_SCALE);

    if (sharedCropSize === null) {
      sharedCropSize = cropSize;
    } else if (Math.abs(sharedCropSize - cropSize) > 0.5) {
      throw new Error(
        `crop size mismatch for "${shape}": ${cropSize} vs ${sharedCropSize} — QR_SHAPE_PREVIEW_VALUE encoding size изменился между рендерами?`,
      );
    }

    const min = round(size / 2 - cropSize / 2);
    const inner = extractClipInner(svg, "mask-dot-color");
    const kept = elementsInWindow(inner, min, min + cropSize);

    symbols.push(
      `<symbol id="qr-pattern-${shape}" viewBox="0 0 ${sharedCropSize} ${sharedCropSize}"><g fill="currentColor" transform="translate(${-min} ${-min})">${kept.join("")}</g></symbol>`,
    );
  }

  return symbols;
}

// Finder pattern (уголок) всегда занимает [20,20]-[90,90] в нативных
// координатах при BACKGROUND_MARGIN=2 и дефолтном размере модуля 10 —
// независимо от длины value (проверено ранее на живом рендере), поэтому
// тут не нужно вычислять окно кропа динамически, как для Форма модулей.
const CORNER_WINDOW_MIN = 20;
const CORNER_WINDOW_SIZE = 70;

async function buildCornerSquareSymbols(): Promise<string[]> {
  const symbols: string[] = [];

  for (const shape of CORNER_SQUARE_SHAPES) {
    const svg = await renderSvg({
      data: QR_SHAPE_PREVIEW_VALUE,
      dotsOptions: { color: "#000", type: "square" },
      backgroundOptions: { color: "#fff", margin: BACKGROUND_MARGIN },
      cornersSquareOptions: { type: shape, color: "#f00" },
      cornersDotOptions: { type: "square", color: "#0f0" },
    });

    const inner = extractClipInner(svg, "mask-corners-square-color-0-0");

    symbols.push(
      `<symbol id="qr-corner-square-${shape}" viewBox="0 0 ${CORNER_WINDOW_SIZE} ${CORNER_WINDOW_SIZE}"><g fill="currentColor" transform="translate(${-CORNER_WINDOW_MIN} ${-CORNER_WINDOW_MIN})">${inner}</g></symbol>`,
    );
  }

  return symbols;
}

async function buildCornerDotSymbols(): Promise<string[]> {
  const symbols: string[] = [];

  for (const shape of CORNER_DOT_SHAPES) {
    const svg = await renderSvg({
      data: QR_SHAPE_PREVIEW_VALUE,
      dotsOptions: { color: "#000", type: "square" },
      backgroundOptions: { color: "#fff", margin: BACKGROUND_MARGIN },
      cornersSquareOptions: { type: "square", color: "#f00" },
      cornersDotOptions: { type: shape, color: "#0f0" },
    });

    const inner = extractClipInner(svg, "mask-corners-dot-color-0-0");

    symbols.push(
      `<symbol id="qr-corner-dot-${shape}" viewBox="0 0 ${CORNER_WINDOW_SIZE} ${CORNER_WINDOW_SIZE}"><g fill="currentColor" transform="translate(${-CORNER_WINDOW_MIN} ${-CORNER_WINDOW_MIN})">${inner}</g></symbol>`,
    );
  }

  return symbols;
}

const [patternSymbols, cornerSquareSymbols, cornerDotSymbols] = await Promise.all([
  buildPatternSymbols(),
  buildCornerSquareSymbols(),
  buildCornerDotSymbols(),
]);

const allSymbols = [...patternSymbols, ...cornerSquareSymbols, ...cornerDotSymbols];

const output = `// Автоматически сгенерировано scripts/generate-qr-shape-sprite.ts — не редактировать руками.
// Символы: qr-pattern-{DotShape} (${patternSymbols.length}), qr-corner-square-{CornerSquareShape} (${cornerSquareSymbols.length}), qr-corner-dot-{CornerDotShape} (${cornerDotSymbols.length}).
export const QR_SHAPE_SPRITE_SYMBOLS = ${JSON.stringify(allSymbols.join(""))};
`;

const outPath = fileURLToPath(new URL("../src/lib/qr/shape-sprite.ts", import.meta.url));
writeFileSync(outPath, output);

console.log(`Written ${allSymbols.length} symbols to ${outPath}`);
