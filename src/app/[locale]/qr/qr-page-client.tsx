"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { QrCode as QrCodeIcon } from "lucide-react";
import { QrCustomizer } from "@/components/qr/qr-customizer";
import { QrActions } from "@/components/qr/qr-actions";
import { Link } from "@/i18n/navigation";
import { DEFAULT_QR_OPTIONS, type QrOptions } from "@/lib/qr/types";
import { isValidHttpUrl, MAX_URL_LENGTH } from "@/lib/validate-url";

// Вся база для QR (генерация, кастомизация, экспорт) уже есть и не завязана
// на короткие ссылки — QrCustomizer/QrActions принимают произвольный value.
// Этой странице нужен был только инпут для ссылки.
//
// В отличие от QrCustomizeDialog, тут намеренно НЕТ внутреннего скролла —
// вся секция (пресеты, аккордеоны, ~80 превью форм) растёт по высоте
// естественно, скроллится вся страница целиком, а не маленькое окошко
// внутри неё. stickyTopClassName="top-16" — превью всё равно sticky (удобно
// видеть QR, пролистывая длинный список форм), но прилипает НЕ к верху
// viewport (там уже sticky-хэдер сайта высотой h-16=64px), а сразу под ним.
export function QrPageClient() {
  const t = useTranslations("qrPage");
  const tQr = useTranslations("qr");
  const [url, setUrl] = useState("");
  const [options, setOptions] = useState<QrOptions>({});

  const trimmed = url.trim();
  const tooLong = trimmed.length > MAX_URL_LENGTH;
  const valid = trimmed.length > 0 && !tooLong && isValidHttpUrl(trimmed);
  const showError = trimmed.length > 0 && !valid;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pb-24 pt-16 sm:px-6 sm:pt-24">
      <h1 className="text-balance text-center text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        {t("title")}
      </h1>

      <p className="mx-auto mt-4 max-w-lg text-balance text-center text-base text-muted sm:text-lg">
        {t("subtitle")}
      </p>

      <p className="mx-auto mt-3 max-w-lg text-balance text-center text-sm text-muted">
        {t.rich("shortenHint", {
          link: (chunks) => (
            <Link href="/" className="font-medium text-accent hover:underline">
              {chunks}
            </Link>
          ),
        })}
      </p>

      <div className="mt-10 flex items-center rounded-2xl border border-surface-border bg-surface p-3 shadow-xl shadow-black/[0.03]">
        <input
          type="text"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          placeholder={t("placeholder")}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="min-w-0 flex-1 rounded-xl bg-transparent px-4 py-3.5 text-base text-foreground outline-none placeholder:text-muted"
        />
      </div>

      {showError && (
        <p className="mt-3 rounded-xl border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger">
          {tooLong ? t("urlTooLong", { max: MAX_URL_LENGTH }) : t("invalidUrl")}
        </p>
      )}

      {/* Пусто в инпуте — ещё не ошибка (её показывает showError выше),
          просто пока нечего генерировать. Без этой заглушки страница под
          инпутом выглядела голой и не объясняла, что вообще должно
          появиться и откуда. */}
      {!valid && (
        <div className="mt-8 flex flex-col items-center gap-6 rounded-2xl border border-dashed border-surface-border p-8 text-center sm:flex-row sm:p-10 sm:text-left">
          <QrCodeIcon
            className="h-16 w-16 shrink-0 text-muted"
            strokeWidth={1.5}
          />
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              {t("emptyState.title")}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {t("emptyState.subtitle")}
            </p>
          </div>
        </div>
      )}

      {valid && (
        // overflow-hidden тут намеренно НЕ ставим (в отличие от Dialog) —
        // он сам стал бы ближайшим "scroll-контейнером" для sticky-превью
        // внутри QrCustomizer (CSS считает так любой overflow != visible,
        // даже если реального скролла в нём нет), и прилипание сломалось
        // бы — превью просто уезжало бы вместе со страницей.
        <div className="mt-8 w-full rounded-2xl border border-surface-border bg-dialog-surface shadow-xl shadow-black/[0.03]">
          <QrCustomizer
            value={trimmed}
            options={options}
            onOptionsChange={setOptions}
            stickyTopClassName="top-16"
          />

          {/* sticky bottom-0 — тот же принцип, что и у превью сверху (см.
              stickyTopClassName): футер с кнопками остаётся на виду, пока
              скроллишь длинный список форм, вместо того чтобы прокручиваться
              вместе с контентом и требовать долистать до самого низа.
              rounded-b-2xl — на родителе (карточке) нет overflow-hidden
              (он сам стал бы scroll-контейнером и сломал бы sticky и тут,
              и у превью выше), поэтому нижние углы скругляем у самого
              футера — в "неприлипшем" положении это совпадает с рамкой
              карточки один в один. */}
          <div className="sticky bottom-0 z-10 flex flex-col-reverse items-stretch gap-3 rounded-b-2xl border-t border-surface-border bg-dialog-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <button
              type="button"
              onClick={() => setOptions(DEFAULT_QR_OPTIONS)}
              className="text-sm font-medium text-muted transition-colors hover:text-foreground cursor-pointer"
            >
              {tQr("reset")}
            </button>
            <QrActions
              value={trimmed}
              options={options}
              className="w-full sm:w-72"
            />
          </div>
        </div>
      )}
    </div>
  );
}
