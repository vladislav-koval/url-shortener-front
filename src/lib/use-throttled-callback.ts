"use client";

import { useEffect, useRef } from "react";
import throttle from "lodash/throttle";

// lodash.throttle хранит внутри себя таймеры — инстанс должен жить одним
// объектом весь lifecycle компонента. Создаём в useEffect (при монтировании),
// а не в теле рендера через useMemo — там же и создание замыкания, читающего
// ref, react-hooks/refs не пропускает. callback читаем через ref, чтобы не
// пересоздавать throttle-инстанс (и не сбрасывать его внутренний таймер) на
// каждый ре-рендер из-за нового замыкания callback.
//
// Возвращает ref на throttled-функцию, а не саму функцию — она появляется
// только после первого эффекта. Вызывающий код зовёт через
// `ref.current?.(...)` и может досрочно сбросить накопленный вызов через
// `ref.current?.cancel()`.
export function useThrottledCallback<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delayMs: number,
) {
  const callbackRef = useRef(callback);
  const throttledRef = useRef<ReturnType<
    typeof throttle<(...args: Args) => void>
  > | null>(null);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    const throttled = throttle(
      (...args: Args) => callbackRef.current(...args),
      delayMs,
      { leading: true, trailing: true },
    );

    throttledRef.current = throttled;

    return () => {
      throttled.cancel();
      throttledRef.current = null;
    };
  }, [delayMs]);

  return throttledRef;
}
