"use client";

import { useEffect, useId, useRef } from "react";
import { createQrCode } from "@/lib/qr/create-qr-code";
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

// Базовый рендерер QR — работает с произвольной строкой, ничего не знает
// про короткие ссылки. Рисует в DOM через @liquid-js/qr-code-styling,
// вся работа с самой библиотекой изолирована в lib/qr/create-qr-code.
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

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const qrCode = createQrCode(value, options);
    qrCode.append(container);

    const svg = container.querySelector("svg");
    if (svg) {
      uniquifySvgIds(svg, instanceId.replace(/[^a-zA-Z0-9]/g, ""));
      // Внутренний рендер фиксированного размера — тянем SVG на весь
      // контейнер, реальный визуальный размер задаёт CSS снаружи.
      svg.setAttribute("width", "100%");
      svg.setAttribute("height", "100%");
    }

    return () => {
      container.replaceChildren();
    };
  }, [value, options, instanceId]);

  return <div ref={containerRef} className={className} />;
}
