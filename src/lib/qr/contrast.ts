import type { QrOptions } from "./types";

// WCAG relative luminance / contrast ratio — используем как приближение
// читаемости QR: если модули и фон почти не отличаются по яркости,
// сканер может не отличить их друг от друга. Порог 3:1 — минимум,
// который WCAG допускает для крупной графики (не текста).
const MIN_CONTRAST_RATIO = 3;

function hexToRgb(hex: string): [number, number, number] {
  const normalized = hex.replace("#", "");
  const full =
    normalized.length === 3
      ? normalized
          .split("")
          .map((c) => c + c)
          .join("")
      : normalized;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

// Наихудший (минимальный) контраст среди всех реально используемых пар
// цветов — модули (или обе точки градиента, если он включён) и уголки
// (если для них заданы отдельные цвета) — каждый против фона.
function getWorstContrastRatio(options: QrOptions): number {
  const background = options.backgroundColor ?? "#ffffff";
  const foreground = options.foregroundColor ?? "#000000";

  const foregroundColors = options.gradient
    ? options.gradient.colors
    : [foreground];

  const colors = [
    ...foregroundColors,
    ...(options.cornerSquareColor ? [options.cornerSquareColor] : []),
    ...(options.cornerDotColor ? [options.cornerDotColor] : []),
  ];

  return Math.min(...colors.map((color) => contrastRatio(color, background)));
}

export function hasLowContrast(options: QrOptions): boolean {
  return getWorstContrastRatio(options) < MIN_CONTRAST_RATIO;
}
