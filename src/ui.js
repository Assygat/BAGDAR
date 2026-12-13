// Маленький помощник вместо фреймворка: создаёт элементы страницы.
// Текст всегда попадает на страницу через createTextNode, поэтому чужой HTML из ссылки не выполнится.
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else if (key === 'value') el.value = value;
    else el.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return el;
}

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

export const whatsappUrl = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;

// Телефон и почта наставнику не нужны, поэтому не пускаем их в ответ.
export const hasContact = (text) => /[^\s@]+@[^\s@]+\.[^\s@]+/.test(text) || /(?:\+?\d[\s()-]?){10,}/.test(text);

// Рисунки. Сюда передаём только свои строки из src/parts.js и src/labs.js, никогда не текст из ссылки.
export function svg(markup) {
  const box = document.createElement('template');
  box.innerHTML = markup.trim();
  return box.content.firstElementChild;
}

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
