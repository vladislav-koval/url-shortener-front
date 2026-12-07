"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getSnapshot = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
// На сервере часовой пояс пользователя неизвестен.
const getServerSnapshot = () => undefined;

// Часовой пояс браузера. Без явного timeZone next-intl форматирует даты в
// поясе сервера (он передаётся клиенту через NextIntlClientProvider), поэтому
// время пользователю нужно форматировать с этим значением.
export function useBrowserTimeZone(): string | undefined {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
