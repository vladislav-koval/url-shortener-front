import type { QrCornerDotShape, QrCornerSquareShape, QrDotShape } from "./types";

export type QrPresetId = "classic" | "rounded" | "dots" | "soft" | "bold";

export interface QrPreset {
  id: QrPresetId;
  dotShape: QrDotShape;
  cornerSquareShape: QrCornerSquareShape;
  cornerDotShape: QrCornerDotShape;
}

// Пресеты трогают только форму — не цвета, чтобы выбор пресета не сбрасывал
// то, что пользователь уже настроил в Colors. id — он же ключ перевода
// в messages (qr.presets.<id>).
export const QR_PRESETS: QrPreset[] = [
  { id: "classic", dotShape: "square", cornerSquareShape: "square", cornerDotShape: "square" },
  { id: "rounded", dotShape: "rounded", cornerSquareShape: "extra-rounded", cornerDotShape: "dot" },
  { id: "dots", dotShape: "dot", cornerSquareShape: "dot", cornerDotShape: "dot" },
  {
    id: "soft",
    dotShape: "classy-rounded",
    cornerSquareShape: "extra-rounded",
    cornerDotShape: "dot",
  },
  { id: "bold", dotShape: "classy", cornerSquareShape: "square", cornerDotShape: "square" },
];
