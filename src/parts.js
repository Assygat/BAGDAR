// Общие детали экранов: шапка раздела, кнопки, ссылки на источники, вкладки, кнопка «В план».
import { SOURCES } from '../data/sources.js';
import { h, svg, calm, copyText } from './ui.js';
import { t, words } from './i18n.js';
import { load, save } from './store.js';
import { addGoal, hasGoal, removeGoal } from './plan.js';

export const W = {
  add: { ru: 'В план', kk: 'Жоспарға' },
  added: { ru: 'В плане', kk: 'Жоспарда' },
  full: { ru: 'План заполнен: удали лишнее', kk: 'Жоспар толды: артығын өшір' },
  next: { ru: 'Дальше', kk: 'Әрі қарай' },
};
const w = words(W);

// Тонкие линейные значки. Только там, где помогают быстрее найти нужное.
const LINE = {
  arrow: 'M4 12h15M13 6l6 6-6 6', back: 'M20 12H5M11 6l-6 6 6 6', up: 'M12 20V5M6 11l6-6 6 6', down: 'M12 4v15M6 13l6 6 6-6', plus: 'M12 5v14M5 12h14', check: 'M5 12.5l4.5 4.5L19 7', close: 'M6 6l12 12M18 6L6 18',
  ask: 'M4 5h16v11H10l-4 4v-4H4z', spark: 'M12 3v18M3 12h18M6 6l12 12M18 6L6 18', layers: 'M12 4l9 5-9 5-9-5zM3 14l9 5 9-5', list: 'M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1',
  pin: 'M12 21s7-6.5 7-11.5A7 7 0 0 0 5 9.500C5 14.500 12 21 12 21zM12 7.500v4', book: 'M4 5h7v15H4zM13 5h7v15h-7z', chart: 'M4 20h16M7 16v-5M12 16V6M17 16v-8', hand: 'M5 12l5-8h4l5 8-7 9z',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9v6M9 12h6', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 3', flag: 'M6 21V4h12l-3 4 3 4H6', swap: 'M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4',
};
export const icon = (id) => svg(`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${LINE[id]}"/></svg>`);

export const appUrl = (hash) => location.href.split('#')[0] + hash;
export const button = (label, onclick, kind = 'primary') => h('button', { type: 'button', class: `btn ${kind}`, onclick }, label);
export const link = (label, href, kind = 'primary') => h('a', { class: `btn ${kind}`, href }, label);
export const textLink = (label, href) => h('a', { class: 'textlink', href }, label, icon('arrow'));
export const external = (label, href, cls = 'src') => h('a', { class: cls, href, target: '_blank', rel: 'noopener noreferrer' }, label);
export const sourceLink = (key) => (SOURCES[key] ? external(t('source'), SOURCES[key].url) : null);
export const title = (text) => h('h1', { tabindex: '-1' }, text);
export const errorLine = (id) => h('p', { class: 'error', role: 'alert', id });
export const tag = (kind, text) => h('b', { class: `scope ${kind}` }, text);
export const photo = (name, cls = '') => h('img', { class: `photo ${cls}`, src: `assets/${name}.webp`, alt: '', loading: 'lazy', decoding: 'async' });

// Бумажные картинки профессий лежат в одном файле stickers.webp сеткой 4 на 4, порядок такой же, как здесь.
const STICKERS = ['automation', 'programmer', 'electromechanic', 'power', 'metallurgist', 'welder', 'nurse', 'doctor', 'finisher', 'civil', 'cook', 'guide', 'teacher', 'kindergarten', 'designer', 'accountant'];
const OF_DIR = { auto: 'automation', energy: 'electromechanic', metal: 'metallurgist', med: 'nurse', build: 'finisher', service: 'guide', teach: 'teacher' };
export function sticker(id, cls = '') {
  const n = STICKERS.indexOf(OF_DIR[id] || id), el = h('i', { class: `sticker ${cls}`, 'aria-hidden': 'true' });
  el.style.setProperty('--sx', `${(n % 4) * 100 / 3}%`); el.style.setProperty('--sy', `${Math.floor(n / 4) * 100 / 3}%`);
  return el;
}

// Обычный экран: крупный заголовок, под ним содержимое.
export function page(kind, head, ...body) {
  return [h('section', { class: `head ${kind || ''}` }, h('div', { class: 'wrap' }, head)), h('div', { class: 'wrap body' }, body)];
}

// Шапка раздела в два столбца: слева заголовок, справа пояснение и кнопки.
export const lead = (text, sub, ...more) => [title(text), h('div', { class: 'lead' }, h('p', {}, sub), more)];

// Бумажная картинка рядом с заголовком раздела.
export const headPic = (name) => photo(name, 'head-pic');

// Крупная ссылка в конце раздела: куда идти дальше.
export const nextStep = (name, text, href, pic = 's-plan') => h('a', { class: 'onward', href }, photo(pic),
  h('span', {}, h('small', {}, w('next')), h('strong', {}, name), h('em', {}, text)), icon('arrow'));

// Белая плашка встаёт точно под активную вкладку: берём настоящие размеры кнопки, потому что названия разной длины.
export function slab(bar) {
  const put = () => {
    const b = bar.querySelector('[aria-current], [aria-selected=true], [aria-pressed=true]');
    if (b) { bar.style.setProperty('--sx', `${b.offsetLeft}px`); bar.style.setProperty('--sw', `${b.offsetWidth}px`); }
  };
  new ResizeObserver(put).observe(bar);
  document.fonts?.ready.then(put);
  return put;
}

// Синяя полоса вкладок с белой плашкой под активной. items — пары [адрес, название].
export function tabs(label, items, current, cls = '') {
  const bar = h('nav', { class: `tabs ${cls}`, 'aria-label': label }, h('i', { class: 'slab', 'aria-hidden': 'true' }),
    items.map(([href, name]) => h('a', { href, 'aria-current': href === current ? 'page' : null }, name)));
  bar.style.setProperty('--n', items.length); slab(bar);
  requestAnimationFrame(() => bar.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' }));
  return bar;
}

export function today() {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

// Кнопка копирования. Если браузер не даёт копировать, показываем текст для ручного копирования.
export function copyButton(getText, label) {
  const status = h('span', { class: 'status', role: 'status' });
  const box = h('textarea', { class: 'manual', rows: 4, readonly: true, 'aria-label': label, hidden: true });
  const btn = button(label, async () => {
    const text = getText();
    if (await copyText(text)) { status.textContent = t('copied'); return; }
    status.textContent = t('copyFail');
    box.value = text; box.hidden = false; box.select();
  }, 'secondary');
  return h('div', { class: 'copy' }, btn, status, box);
}

// «В план» работает как переключатель: второе нажатие убирает цель.
export function planButton(goal) {
  const b = h('button', { type: 'button', class: 'plan-btn' });
  const draw = () => {
    const on = hasGoal(load().plan, goal.key);
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', `${on ? w('added') : w('add')}: ${goal.text}`);
    b.replaceChildren(icon(on ? 'check' : 'plus'), on ? w('added') : w('add'));
  };
  b.addEventListener('click', (e) => {
    e.preventDefault();
    const { plan } = load();
    const next = hasGoal(plan, goal.key) ? removeGoal(plan, goal.key) : addGoal(plan, { ...goal, day: today() });
    if (next === plan) { b.textContent = w('full'); return; }
    save({ plan: next }); draw();
    dispatchEvent(new Event('bagdar:plan'));
  });
  draw();
  return b;
}

// Кнопки-фильтры: можно выбрать один вариант. items — пары [значение, надпись].
export function chips(label, items, value, onpick) {
  const box = h('div', { class: 'chips', role: 'group', 'aria-label': label });
  const draw = () => { for (const b of box.children) b.setAttribute('aria-pressed', String(b.dataset.v === value)); };
  box.append(...items.map(([v, name]) => h('button', { type: 'button', class: 'chip', 'data-v': v, onclick: () => { value = v; draw(); onpick(v); } }, name)));
  draw();
  return box;
}

// Роза компаса: длина лепестка — сила интереса. Те же числа есть рядом текстом, поэтому рисунок скрыт от чтения вслух.
export function rose(types, best) {
  const petal = (v, i) => {
    const r = 22 + 126 * v;
    const at = (deg, len) => { const x = ((deg - 90) * Math.PI) / 180; return `${(160 + Math.cos(x) * len).toFixed(1)} ${(160 + Math.sin(x) * len).toFixed(1)}`; };
    const mid = i * 60;
    return `<path class="${best.includes(i) ? 'petal hi' : 'petal'} t${i}" d="M160 160 L${at(mid - 26, r * 0.6)} L${at(mid, r)} L${at(mid + 26, r * 0.6)}Z"/>`;
  };
  const marks = Array.from({ length: 36 }, (_, i) => `<path d="M160 ${i % 6 ? 8 : 3}V14" transform="rotate(${i * 10} 160 160)"/>`).join('');
  return svg(`<svg class="rose" viewBox="0 0 320 320" aria-hidden="true"><g class="ring"><circle cx="160" cy="160" r="146"/><circle cx="160" cy="160" r="84"/>${marks}</g>${types.map(petal).join('')}<circle class="hub" cx="160" cy="160" r="4"/></svg>`);
}

// Плавное появление при прокрутке. Если человек просит меньше движения, всё видно сразу.
export function reveal(...els) {
  if (calm() || !('IntersectionObserver' in window)) return els;
  const eye = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); eye.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.flat().filter(Boolean).forEach((el, i) => { el.classList.add('rise'); el.style.setProperty('--i', i % 5); eye.observe(el); });
  return els;
}

export const scrollToEl = (el) => el.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' });
export const safety = () => h('section', { class: 'note' }, h('h2', {}, t('safeTitle')), h('p', {}, t('safeText')));
export const missing = () => page('', [title(t('notFound')), h('div', { class: 'lead' }, link(t('home'), '#/'))]);
