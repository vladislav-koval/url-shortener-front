"use client";

import { useEffect, useId, useRef } from "react";
import type { QRCodeStyling } from "@liquid-js/qr-code-styling";
import { buildLibraryOptions, createQrCode } from "@/lib/qr/create-qr-code";
import type { QrOptions } from "@/lib/qr/types";

// @liquid-js/qr-code-styling зашивает одни и те же id у <clipPath>/градиентов
// (mask-background-color, mask-dot-color и т.д.) в каждый рендер. id в SVG
// уникален в рамках всего документа, а не одного <svg> — если на странице
// несколько QR одновременно (пресеты/пикеры форм), их url(#id)-ссылки могут
// резолвиться в чужой (первый в DOM) элемент с тем же id. Поэтому здесь
// после вставки все id переименовываются в уникальные для инстанса.
function uniquifySvgIds(svg: SVGElement, suffix: string) {
  const idMap = new Map<string, string>();
  svg.querySelectorAll("[id]").forEach((el) => {
    const oldId = el.id;
    const newId = `${oldId}-${suffix}`;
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
  const containerRef = useRef<HTMLDivElement>(null);
  const instanceId = useId();
  const suffix = instanceId.replace(/[^a-zA-Z0-9]/g, "");

  const qrCodeRef = useRef<QRCodeStyling | null>(null);
  const lastValueRef = useRef<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (qrCodeRef.current && lastValueRef.current === value) {
      qrCodeRef.current.update(buildLibraryOptions(value, options));
      finalizeSvg(container, suffix);
    } else {
      // Пере-создаём с нуля (value сменился, или это первый рендер) —
      // чистим контейнер сами: раньше это делал cleanup эффекта на каждый
      // деп, но теперь cleanup убран из этого эффекта (иначе update()
      // тоже сносил бы container перед каждым патчем).
      container.replaceChildren();
      const qrCode = createQrCode(value, options);
      qrCode.append(container);
      qrCodeRef.current = qrCode;
      lastValueRef.current = value;
      finalizeSvg(container, suffix);
    }
  }, [value, options, suffix]);

  useEffect(() => {
    const container = containerRef.current;
    return () => {
      container?.replaceChildren();
      qrCodeRef.current = null;
      lastValueRef.current = null;
    };
  }, []);

  return <div ref={containerRef} className={className} />;
}
