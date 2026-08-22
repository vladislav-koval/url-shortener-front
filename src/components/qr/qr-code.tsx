"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { QRCodeStyling } from "@liquid-js/qr-code-styling";
import { buildLibraryOptions, createQrCode } from "@/lib/qr/create-qr-code";
import type { QrOptions } from "@/lib/qr/types";

// @liquid-js/qr-code-styling зашивает одни и те же id у <clipPath>/градиентов
// (mask-background-color, mask-dot-color и т.д.) в каждый рендер. id в SVG
// уникален в рамках всего документа, а не одного <svg> — если на странице
// несколько QR одновременно (пресеты/пикеры форм), их url(#id)-ссылки могут
// резолвиться в чужой (первый в DOM) элемент с тем же id. Поэтому здесь
// после вставки все id переименовываются в уникальные для инстанса.
//
// Идемпотентна по конкретному suffix: элемент, чей id уже оканчивается на
// "-{suffix}", повторно не переименовываем — иначе finalizeSvg (который
// зовётся и синхронно, и повторно после serialize(), см. ниже) при каждом
// вызове наращивал бы суффикс (id → id-suffix → id-suffix-suffix → ...).
// Но mapping для уже переименованных элементов всё равно нужен: между
// первым и повторным вызовом асинхронная часть библиотеки могла добавить
// НОВЫЙ элемент с ссылкой url(#исходный-id) на уже переименованный —
// без записи в idMap эта свежая ссылка осталась бы висеть на старом id.
function uniquifySvgIds(svg: SVGElement, suffix: string) {
  const suffixWithDash = `-${suffix}`;
  const idMap = new Map<string, string>();

  svg.querySelectorAll("[id]").forEach((el) => {
    const oldId = el.id;
    if (oldId.endsWith(suffixWithDash)) {
      const originalId = oldId.slice(0, -suffixWithDash.length);
      idMap.set(originalId, oldId);
      return;
    }
    const newId = `${oldId}${suffixWithDash}`;
    idMap.set(oldId, newId);
    el.id = newId;
  });

  const urlRefRe = /^url\(#([^)]+)\)$/;
  svg.querySelectorAll("*").forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      const match = urlRefRe.exec(attr.value);
      const newId = match && idMap.get(match[1]);
      if (newId) el.setAttribute(attr.name, `url(#${newId})`);
    }
  });
}

function finalizeSvg(container: HTMLElement, suffix: string) {
  const svg = container.querySelector("svg");
  if (svg) {
    uniquifySvgIds(svg, suffix);
    // Внутренний рендер фиксированного размера — тянем SVG на весь
    // контейнер, реальный визуальный размер задаёт CSS снаружи.
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
  }
}

// Базовый рендерер QR — работает с произвольной строкой, ничего не знает
// про короткие ссылки. Рисует в DOM через @liquid-js/qr-code-styling,
// вся работа с самой библиотекой изолирована в lib/qr/create-qr-code.
//
// Инстанс QRCodeStyling переиспользуется между рендерами (не пересоздаётся
// каждый раз): пока value не меняется, повторные изменения options идут
// через qrCode.update(...) вместо new QRCodeStyling(...) + append — это
// пропускает повторное кодирование QR (Рид-Соломон, матрица модулей),
// которое не зависит от стилизации/цвета.
export function QrCode({
  value,
  options,
  className = "",
}: {
  value: string;
  options?: QrOptions;
  className?: string;
}) {
  const t = useTranslations("qr");
  const containerRef = useRef<HTMLDivElement>(null);
  // Отдельный от containerRef элемент для стоп-кадра — qrCode.update()
  // сам делает container.innerHTML = "" в начале КАЖДОГО вызова (это видно
  // в исходниках библиотеки), поэтому снимок обязан жить вне контейнера,
  // которым управляет библиотека, иначе она снесёт его вместе со старым QR.
  const overlayRef = useRef<HTMLDivElement>(null);
  const instanceId = useId();
  const suffix = instanceId.replace(/[^a-zA-Z0-9]/g, "");

  const qrCodeRef = useRef<QRCodeStyling | null>(null);
  const lastValueRef = useRef<string | null>(null);
  // "Поколение" рендера — растёт при каждом update()/пересоздании И при
  // размонтировании компонента. Любой async-колбэк (успех или reject),
  // не совпавший с текущим значением на момент срабатывания, считается
  // устаревшим и не трогает DOM/state — это и защита от гонки при частых
  // update() подряд, и защита от работы с DOM после unmount.
  const renderIdRef = useRef(0);

  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const overlay = overlayRef.current;
    if (!container || !overlay) return;

    if (qrCodeRef.current && lastValueRef.current === value) {
      const qrCode = qrCodeRef.current;

      // qrCode.update() синхронно чистит container, а перерисовывает
      // асинхронно — с логотипом библиотека реально await-ит декодирование
      // картинки (см. её исходники: await this.imageTools.getSize(...)
      // только когда есть image), и этот разрыв виден как мигание QR при
      // каждом чихе (поворот градиента, размер лого). Стоп-кадр текущего
      // SVG поверх контейнера прячет этот разрыв. Снимок всегда ровно
      // один — если уже есть (несколько update() подряд за один драг
      // слайдера), новый поверх него не делаем, просто ждём, пока
      // САМЫЙ ПОСЛЕДНИЙ update реально дорисуется.
      if (!overlay.hasChildNodes()) {
        const currentSvg = container.querySelector("svg");
        if (currentSvg) {
          const snapshot = currentSvg.cloneNode(true) as SVGElement;
          // Свой суффикс id, отдельный от suffix инстанса — иначе клон и
          // живой (перерисовывающийся) SVG временно делят одинаковые id
          // clipPath/градиентов, и url(#id)-ссылки могли бы резолвиться
          // не в те defs (первый в DOM-порядке элемент с этим id выигрывает).
          uniquifySvgIds(snapshot, `${suffix}-snap`);
          overlay.appendChild(snapshot);
        }
      }

      const renderId = ++renderIdRef.current;

      qrCode.update(buildLibraryOptions(value, options));
      finalizeSvg(container, suffix);

      // serialize() сама ничего не рендерит — она читает то же самое
      // svgDrawingPromise, что и update() (уже поставленный им же), просто
      // await-ит его. Как только промис резолвится/реджектится — попытка
      // отрисовки (включая декодирование логотипа) завершена, можно решать,
      // что делать со снимком. requestAnimationFrame тут намеренно НЕ
      // используется — он не вызывается в неактивной/фоновой вкладке, а мы
      // не должны зависеть от этого, чтобы снимок не застрял навсегда.
      qrCode.serialize().then(
        () => {
          // Пока рисовали, пришёл более свежий update (или компонент
          // размонтировался, см. cleanup-эффект ниже) — эта попытка
          // устарела, трогать DOM/state не нужно (актуальный вызов уже
          // сам всё сделает, а после unmount элементов может и не быть).
          if (renderId !== renderIdRef.current) return;

          // Повторный вызов, не первый раз: с логотипом контент (image,
          // возможно свои clipPath/градиенты) дорисовывается только
          // сейчас — синхронный finalizeSvg выше их ещё не видел. Вызов
          // идемпотентен (см. uniquifySvgIds) — уже переименованные
          // элементы не переименовываются повторно.
          finalizeSvg(container, suffix);
          overlay.replaceChildren();
          setHasError(false);
        },
        () => {
          if (renderId !== renderIdRef.current) return;

          // Конфигурация, которую мы пытались нарисовать, невалидна —
          // старый снимок поверх нерабочего QR вводил бы в заблуждение
          // (выглядело бы как будто просто медленно грузится), поэтому
          // прячем и его, и сам QR (container может держать частично/
          // неудачно отрисованный SVG — у заглушки полупрозрачный фон,
          // он бы просвечивал), показывая явную заглушку с ошибкой.
          overlay.replaceChildren();
          container.replaceChildren();
          setHasError(true);
        },
      );
    } else {
      // Пере-создаём с нуля (value сменился, или это первый рендер) —
      // чистим контейнер сами: раньше это делал cleanup эффекта на каждый
      // деп, но теперь cleanup убран из этого эффекта (иначе update()
      // тоже сносил бы container перед каждым патчем).
      const renderId = ++renderIdRef.current;
      overlay.replaceChildren();
      container.replaceChildren();
      const qrCode = createQrCode(value, options);
      qrCode.append(container);
      qrCodeRef.current = qrCode;
      lastValueRef.current = value;
      finalizeSvg(container, suffix);

      // Та же история, что и в ветке update() выше — с логотипом контент
      // дорисовывается асинхронно, довызываем finalizeSvg, когда он точно
      // готов, и так же различаем успех/ошибку.
      qrCode.serialize().then(
        () => {
          if (renderId !== renderIdRef.current) return;
          finalizeSvg(container, suffix);
          setHasError(false);
        },
        () => {
          if (renderId !== renderIdRef.current) return;
          container.replaceChildren();
          setHasError(true);
        },
      );
    }
  }, [value, options, suffix]);

  useEffect(() => {
    const container = containerRef.current;
    const overlay = overlayRef.current;
    return () => {
      // Инвалидируем любые ещё не выполнившиеся serialize().then(...) —
      // без этого они могли бы сработать уже после размонтирования и
      // обратиться к container/overlay, которые мы сейчас же и очищаем.
      // renderIdRef — счётчик поколений, а не ref на DOM-узел; предупреждение
      // react-hooks/exhaustive-deps тут ложное (оно про паттерн "прочитать
      // сейчас, использовать в cleanup" — нам, наоборот, нужно именно
      // мутировать актуальное значение в момент cleanup).
      // eslint-disable-next-line react-hooks/exhaustive-deps
      renderIdRef.current++;
      container?.replaceChildren();
      overlay?.replaceChildren();
      qrCodeRef.current = null;
      lastValueRef.current = null;
    };
  }, []);

  return (
    <div className={`relative ${className}`}>
      <div ref={containerRef} className="absolute inset-0" />
      <div ref={overlayRef} className="pointer-events-none absolute inset-0" />
      {hasError && (
        // Фон QR-превью всегда белый (see qr-preview.tsx — это осознанно,
        // как у настоящего QR, не зависит от темы), поэтому цвета тут тоже
        // зафиксированы (не text-danger/border-danger — те подстраиваются
        // под тему приложения и на белом фоне в тёмной теме выглядят
        // блёкло/не в тему), а не theme-реактивные токены.
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-md border border-dashed border-red-200 bg-red-50 p-2 text-center">
          <p className="text-xs font-semibold text-red-600">
            {t("renderErrorTitle")}
          </p>
          <p className="text-[11px] text-red-500">{t("renderErrorHint")}</p>
        </div>
      )}
    </div>
  );
}
