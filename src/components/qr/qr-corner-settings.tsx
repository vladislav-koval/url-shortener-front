"use client";

import { useTranslations } from "next-intl";
import { QrCode } from "@/components/qr/qr-code";
import { QR_SHAPE_PREVIEW_VALUE } from "@/lib/qr/constants";
import {
  DEFAULT_QR_OPTIONS,
  type QrCornerDotShape,
  type QrCornerSquareShape,
  type QrOptions,
} from "@/lib/qr/types";

// Оба уголка технически принимают весь DotType (см. options.d.ts у
// библиотеки: type?: `${CornerSquareType | DotType}`), а не только свой
// узкий corner-specific enum — поэтому тут полный список, как и у
// DOT_SHAPES в qr-pattern-settings.tsx, а не только 7/12 "родных" значений.
// "soft" сюда не входит — в уголке (один большой элемент, а не мозаика
// мелких плиток) рендерится идентично "blobs" (проверено на живом SVG:
// одинаковый d="M 20 23.57..." у обоих), так что это чистый дубль.
//
// as const satisfies (а не : QrCornerSquareShape[]) — чтобы shape внутри
// .map() ниже вывелся как узкий литеральный тип ровно значений массива,
// а не весь широкий QrCornerSquareShape — иначе t(`cornerSquareShapes.${shape}`)
// не тайпчекается против messages/*.json, где ключей меньше, чем в типе.
const CORNER_SQUARE_SHAPES = [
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
  "inpoint",
  "outpoint",
  "center-circle",
] as const satisfies QrCornerSquareShape[];

const CORNER_DOT_SHAPES = [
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
  "inpoint",
  "outpoint",
] as const satisfies QrCornerDotShape[];

// Считаем один раз на уровне модуля, а не options={{...}} инлайном в JSX —
// см. аналогичный комментарий в qr-pattern-settings.tsx: инлайн-объект
// создавался бы заново на каждый ре-рендер родителя (при любом изменении
// live-цвета/градиента выше по дереву), а QrCode следит за options по
// ссылке в зависимостях useEffect — новый объект каждый раз означал
// полную пересборку SVG у всех 19 мини-превью уголков на каждый чих
// несвязанного цвета.
const SQUARE_PREVIEW_OPTIONS: Record<
  (typeof CORNER_SQUARE_SHAPES)[number],
  QrOptions
> = Object.fromEntries(
  CORNER_SQUARE_SHAPES.map((shape) => [
    shape,
    { cornerSquareShape: shape, cornerDotShape: "square" },
  ]),
) as Record<(typeof CORNER_SQUARE_SHAPES)[number], QrOptions>;

const DOT_PREVIEW_OPTIONS: Record<
  (typeof CORNER_DOT_SHAPES)[number],
  QrOptions
> = Object.fromEntries(
  CORNER_DOT_SHAPES.map((shape) => [
    shape,
    { cornerSquareShape: "square", cornerDotShape: shape },
  ]),
) as Record<(typeof CORNER_DOT_SHAPES)[number], QrOptions>;

// Форма уголка (finder pattern) сложная — звёзды/сердца/многоугольники
// border-radius'ом не нарисовать, поэтому вместо CSS-заглушки берём
// настоящий мини-QR и зумимся ровно в finder pattern верхнего левого угла:
// при отступе фона в 2 блока (см. BACKGROUND_MARGIN) и дефолтном размере
// модуля 10px он всегда занимает [20,20]-[90,90] в native-координатах SVG
// (проверено на живом рендере) — независимо от длины QR_SHAPE_PREVIEW_VALUE.
const CROP_SCALE = 4.14;
const CROP_ORIGIN = "5.09px 5.09px";

function CornerCrop({
  options,
}: {
  options: QrOptions;
}) {
  return (
    <div className="relative h-14 w-14 overflow-hidden rounded-md bg-white">
      <div
        className="absolute inset-0"
        style={{ transform: `scale(${CROP_SCALE})`, transformOrigin: CROP_ORIGIN }}
      >
        <QrCode
          value={QR_SHAPE_PREVIEW_VALUE}
          options={options}
          className="h-full w-full"
        />
      </div>
    </div>
  );
}

function ShapeOption({
  active,
  label,
  onClick,
  options,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  options: QrOptions;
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
      <CornerCrop options={options} />
      <span className="text-center text-[11px] font-medium leading-tight text-foreground">
        {label}
      </span>
    </button>
  );
}

// Корневой уголок QR (finder pattern) состоит из двух отдельно
// настраиваемых частей — рамки снаружи и точки внутри. Показываем это
// как два подписанных блока, а не единый список — чтобы было явно видно,
// какую именно часть меняет каждый выбор. В превью каждой опции вторая
// часть держится на дефолтном "square", чтобы менялась только та форма,
// которую показывает конкретный свотч.
export function QrCornerSettings({
  options,
  onChange,
}: {
  options: QrOptions;
  onChange: (patch: Partial<QrOptions>) => void;
}) {
  const t = useTranslations("qr");
  const squareValue =
    options.cornerSquareShape ?? DEFAULT_QR_OPTIONS.cornerSquareShape;
  const dotValue = options.cornerDotShape ?? DEFAULT_QR_OPTIONS.cornerDotShape;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="mb-2 text-xs font-medium text-muted">
          {t("cornerFrame")}
        </p>
        <div className="grid grid-cols-3 gap-2">
          {CORNER_SQUARE_SHAPES.map((shape) => (
            <ShapeOption
              key={shape}
              active={squareValue === shape}
              label={t(`cornerSquareShapes.${shape}`)}
              onClick={() => onChange({ cornerSquareShape: shape })}
              options={SQUARE_PREVIEW_OPTIONS[shape]}
            />
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-medium text-muted">{t("cornerDot")}</p>
        <div className="grid grid-cols-3 gap-2">
          {CORNER_DOT_SHAPES.map((shape) => (
            <ShapeOption
              key={shape}
              active={dotValue === shape}
              label={t(`cornerDotShapes.${shape}`)}
              onClick={() => onChange({ cornerDotShape: shape })}
              options={DOT_PREVIEW_OPTIONS[shape]}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
