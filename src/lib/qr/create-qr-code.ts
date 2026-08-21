import {
  ErrorCorrectionLevel,
  QRCodeStyling,
} from "@liquid-js/qr-code-styling";
import { BACKGROUND_MARGIN } from "./constants";
import { DEFAULT_QR_OPTIONS, type QrGradient, type QrOptions } from "./types";

function toLibraryGradient(gradient: QrGradient) {
  return {
    type: gradient.type,
    // В библиотеке rotation в радианах, у нас в UI — градусы (понятнее пользователю).
    rotation: ((gradient.rotation ?? 0) * Math.PI) / 180,
    colorStops: [
      { offset: 0, color: gradient.colors[0] },
      { offset: 1, color: gradient.colors[1] },
    ],
  };
}

// Вынесено из createQrCode отдельно, чтобы то же самое можно было отдать
// и в new QRCodeStyling(...) (первое построение), и в qrCode.update(...)
// (обновление существующего инстанса без пере-энкода — см. qr-code.tsx).
export function buildLibraryOptions(
  value: string,
  options: QrOptions = {},
) {
  const foregroundColor =
    options.foregroundColor ?? DEFAULT_QR_OPTIONS.foregroundColor;
  const hasLogo = Boolean(options.logo?.src);

  // Важно: у некоторых полей Options библиотеки (imageOptions, qrOptions)
  // нет "?" в типе — библиотека мёржит переданный объект со своим дефолтом
  // поверхностно, и явный undefined-ключ (а не отсутствие ключа) затирает
  // дефолт целиком и роняет рендер (например imageOptions.imageSize).
  // Поэтому ниже такие ключи добавляются только через spread, а не через
  // тернарник с `: undefined`.
  return {
    data: value,
    dotsOptions: {
      color: foregroundColor,
      type: options.dotShape ?? DEFAULT_QR_OPTIONS.dotShape,
      ...(options.gradient
        ? { gradient: toLibraryGradient(options.gradient) }
        : {}),
    },
    backgroundOptions: {
      color: options.backgroundColor ?? DEFAULT_QR_OPTIONS.backgroundColor,
      // Без отступа модули QR рисуются впритык к краю канваса — своей
      // quiet zone библиотека не добавляет.
      margin: BACKGROUND_MARGIN,
    },
    // type передаём всегда явно (со своим дефолтом "square"), а не только
    // когда пользователь тронул уголок руками — иначе весь ключ
    // cornersSquareOptions/cornersDotOptions отсутствует в объекте, и
    // библиотека трактует его отсутствие как "форма наследуется от dots"
    // (см. комментарий в её типах: "omitted values match dots"/"match
    // squares") — из-за этого форма модулей раньше протекала в уголки,
    // пока пользователь их явно не переключит хоть раз.
    // color при этом остаётся условным: если отдельный цвет уголка не
    // задан, ключ color отсутствует — и вот это наследование от dots
    // как раз нужно, оставляем как было.
    cornersSquareOptions: {
      type: options.cornerSquareShape ?? DEFAULT_QR_OPTIONS.cornerSquareShape,
      ...(options.cornerSquareColor
        ? { color: options.cornerSquareColor }
        : {}),
    },
    cornersDotOptions: {
      type: options.cornerDotShape ?? DEFAULT_QR_OPTIONS.cornerDotShape,
      ...(options.cornerDotColor ? { color: options.cornerDotColor } : {}),
    },
    // Логотип перекрывает часть модулей — берём максимальный уровень
    // коррекции ошибок, чтобы QR оставался читаемым.
    ...(hasLogo
      ? {
          qrOptions: { errorCorrectionLevel: ErrorCorrectionLevel.H },
          image: options.logo!.src,
          imageOptions: {
            ...(options.logo!.size !== undefined
              ? { imageSize: options.logo!.size }
              : {}),
            ...(options.logo!.margin !== undefined
              ? { margin: options.logo!.margin }
              : {}),
          },
        }
      : {}),
  };
}

export function createQrCode(
  value: string,
  options: QrOptions = {},
): QRCodeStyling {
  return new QRCodeStyling(buildLibraryOptions(value, options));
}
