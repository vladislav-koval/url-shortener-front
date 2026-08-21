// Общий стек открытых overlay'ев (Dialog, Popover, ...). Нужен, чтобы Escape
// закрывал только самый верхний overlay: например Popover с color picker
// внутри Dialog — Escape должен закрыть попап, а не диалог целиком.
// Каждый overlay пушит свой id при открытии и убирает при закрытии/unmount,
// а в своём обработчике Escape действует только если он сейчас на вершине.

// Одно и то же число z-index у ВСЕХ overlay'ев (и Dialog, и Popover) —
// намеренно. Порталы монтируются в document.body по мере открытия, так что
// при равном z-index порядок наложения решает порядок в DOM (кто открылся
// позже — окажется выше), а не рассинхронизированные "на глаз" числа в
// разных файлах, которые в прошлый раз и привели к тому, что Popover
// оказался под Dialog.
export const OVERLAY_Z_INDEX = 60;

let stack: symbol[] = [];

export function pushOverlay(id: symbol) {
  stack.push(id);
}

export function popOverlay(id: symbol) {
  stack = stack.filter((s) => s !== id);
}

export function isTopOverlay(id: symbol) {
  return stack.length > 0 && stack[stack.length - 1] === id;
}
