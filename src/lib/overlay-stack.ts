// Общий стек открытых overlay'ев (Dialog, Popover, ...). Нужен, чтобы Escape
// закрывал только самый верхний overlay: например Popover с color picker
// внутри Dialog — Escape должен закрыть попап, а не диалог целиком.
// Каждый overlay пушит свой id при открытии и убирает при закрытии/unmount,
// а в своём обработчике Escape действует только если он сейчас на вершине.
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
