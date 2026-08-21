// Собственные типы под наш QR-функционал — компоненты работают с этими
// именами, а не напрямую с типами @liquid-js/qr-code-styling, чтобы при
// смене библиотеки поменялся только create-qr-code.ts, а не все компоненты.

// Полный набор форм модулей/уголков — всё, что умеет
// @liquid-js/qr-code-styling (DotType/CornerSquareType/CornerDotType),
// значения-строки совпадают буква в букву с библиотечными enum'ами.
import {
  CornerDotType,
  CornerSquareType,
  DotType,
} from "@liquid-js/qr-code-styling";

export type QrDotShape = `${DotType}`;

export type QrCornerSquareShape = `${CornerSquareType | DotType}`;

export type QrCornerDotShape = `${CornerDotType | DotType}`;

export type QrGradientType = "linear" | "radial";

export interface QrGradient {
  type: QrGradientType;
  /** Градус поворота — только для linear, 0-360 */
  rotation?: number;
  /** Ровно два цвета — этого достаточно для базового градиента */
  colors: [string, string];
}

export interface QrLogo {
  /** data: URL — файл живёт только в памяти текущей сессии, никуда не грузится */
  src: string;
  /** Доля от размера QR, 0..1 */
  size?: number;
  /** Отступ вокруг лого, в модулях QR */
  margin?: number;
}

export interface QrOptions {
  /** Цвет модулей QR (он же дефолт для уголков, пока не заданы отдельные цвета) */
  foregroundColor?: string;
  /** Цвет фона */
  backgroundColor?: string;
  /** Форма обычных модулей */
  dotShape?: QrDotShape;
  /** Форма внешней рамки finder pattern */
  cornerSquareShape?: QrCornerSquareShape;
  /** Форма внутренней точки finder pattern */
  cornerDotShape?: QrCornerDotShape;
  /** Отдельный цвет внешней рамки — если не задан, наследует foregroundColor */
  cornerSquareColor?: string;
  /** Отдельный цвет внутренней точки — если не задан, наследует foregroundColor */
  cornerDotColor?: string;
  /** Градиент модулей — если задан, перекрывает foregroundColor у dots */
  gradient?: QrGradient;
  logo?: QrLogo;
}

export const DEFAULT_QR_OPTIONS: QrOptions = {
  foregroundColor: "#000000",
  backgroundColor: "#ffffff",
  dotShape: "square",
  cornerSquareShape: "square",
  cornerDotShape: "square",
};
