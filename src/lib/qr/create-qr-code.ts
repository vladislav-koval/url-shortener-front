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

  // qrCode.update() (см. qr-code.tsx) не пересоздаёт объект опций с нуля —
  // библиотека мёржит переданный патч поверх ПРЕДЫДУЩЕГО состояния и
  // трогает только те ключи, которые реально присутствуют в патче
  // (Object.keys). Из-за этого раньше ключи типа gradient/color/image
  // добавлялись только условно (через spread), когда значения не было —
  // и патч без ключа НЕ сбрасывал старое значение, оно просто оставалось
  // от предыдущего update(): выключенный градиент/цвет уголка/логотип
  // визуально не исчезали из превью, пока QR не пересоздавался с нуля
  // (смена value). Поэтому ниже такие поля всегда присутствуют как ключ,
  // явный undefined — тоже валидное значение, которое явно затирает старое.
  //
  // Исключение — imageOptions: она обязана остаться объектом (не
  // undefined целиком) и с не-NaN числами внутри, потому что библиотека
  // читает imageOptions.imageSize/.margin без опциональной цепочки и
  // падает, если объекта нет вообще.
  return {
    data: value,
    dotsOptions: {
      color: foregroundColor,
      type: options.dotShape ?? DEFAULT_QR_OPTIONS.dotShape,
      gradient: options.gradient
        ? toLibraryGradient(options.gradient)
        : undefined,
    },
    backgroundOptions: {
      color: options.backgroundColor ?? DEFAULT_QR_OPTIONS.backgroundColor,
      // Без отступа модули QR рисуются впритык к краю канваса — своей
      // quiet zone библиотека не добавляет.
      margin: BACKGROUND_MARGIN,
    },
    // type передаём всегда явно (со своим дефолтом "square") — иначе
    // библиотека трактует отсутствие ключа как "форма наследуется от
    // dots" (см. её типы: "omitted values match dots"/"match squares").
    // color тоже теперь всегда присутствует как ключ (см. комментарий
    // выше про update()) — undefined в нём работает так же, как и
    // раньше отсутствие ключа: наследование цвета от dots остаётся.
    cornersSquareOptions: {
      type: options.cornerSquareShape ?? DEFAULT_QR_OPTIONS.cornerSquareShape,
      color: options.cornerSquareColor,
    },
    cornersDotOptions: {
      type: options.cornerDotShape ?? DEFAULT_QR_OPTIONS.cornerDotShape,
      color: options.cornerDotColor,
    },
    // Логотип перекрывает часть модулей — берём максимальный уровень
    // коррекции ошибок, чтобы QR оставался читаемым; без логотипа — Q
    // (дефолт самой библиотеки).
    qrOptions: {
      errorCorrectionLevel: hasLogo
        ? ErrorCorrectionLevel.H
        : ErrorCorrectionLevel.Q,
    },
    image: hasLogo ? options.logo!.src : undefined,
    imageOptions: {
      imageSize: options.logo?.size ?? 0.5,
      margin: options.logo?.margin ?? 0,
    },
  };
}

export function createQrCode(
  value: string,
  options: QrOptions = {},
): QRCodeStyling {
  return new QRCodeStyling(buildLibraryOptions(value, options));
}
