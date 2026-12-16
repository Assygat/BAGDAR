// Каркас приложения: шапка, меню и переключение экранов. Адрес после # решает, какой экран показать.
// Экраны загружаются только тогда, когда их открыли, поэтому первая страница лёгкая.
import { h, calm } from './ui.js';
import { page, title, button, link, missing, icon, photo } from './parts.js';
import { t, getLang, setLang } from './i18n.js';
import { load, save } from './store.js';
import { progress } from './plan.js';

const main = document.getElementById('main');
const byId = (id) => document.getElementById(id);
// Порядок разделов повторяет путь ученика: интерес, профессия, город, сравнение, практика, план.
export const MODULES = ['compass', 'careers', 'city', 'compare', 'try', 'future', 'plan'];
const EXTRA = ['ai', 'find', 'my', 'about'];

// ---------- переключение экранов ----------
const lazy = (file, name) => async () => (await import(`./views/${file}.js`))[name];
const ROUTES = {
  '': lazy('home', 'viewHome'),
  compass: lazy('compass', 'viewCompass'), quiz: lazy('compass', 'viewCompass'),
  careers: lazy('careers', 'viewCareers'), city: lazy('city', 'viewCity'), compare: lazy('compare', 'viewCompare'),
  future: lazy('future', 'viewFuture'), plan: lazy('plan', 'viewPlan'),
  try: lazy('try', 'viewTry'), d: lazy('try', 'viewDirection'), ask: lazy('try', 'viewAsk'),
  task: lazy('task', 'viewTask'), send: lazy('task', 'viewSend'), review: lazy('task', 'viewReview'),
  got: lazy('task', 'viewGot'), reply: lazy('task', 'viewReply'), my: lazy('task', 'viewMy'), about: lazy('about', 'viewAbout'),
  find: lazy('find', 'viewFind'), ai: lazy('ai', 'viewAi'), story: lazy('story', 'viewStory'), share: lazy('story', 'viewShare'),
};
// Какой пункт меню подсветить на вложенных экранах.
const PARENT = { quiz: 'compass', d: 'city', story: 'city', share: 'city', task: 'try', ask: 'try', send: 'try', my: 'try', got: 'try', reply: 'try' };
// На этих экранах под шапкой видна полоска маршрута. У самой задачи своя полоса: её статус.
const WAY = { careers: 'careers', city: 'city', d: 'city', compare: 'compare', future: '', plan: 'plan', try: 'try', my: 'try', ask: 'try' };
let drawWay = () => {};
let canSave = true;
let turn = 0; // номер перехода: если человек быстро нажал другое, старый экран не показываем

const showOffline = () => { byId('offline').textContent = navigator.onLine ? '' : t('offline'); };
const planCount = () => { const p = progress(load().plan); return p.all - p.done; };

// Что ученик уже сделал в разделе: показываем в меню.
function doneNote(id) {
  const s = load();
  if (id === 'compass') return s.compass.day ? t('mDone') : Object.keys(s.compass.answers).length ? t('mGoing') : '';
  if (id === 'compare') return s.compare.day ? t('mSaved') : '';
  if (id === 'plan') return s.plan.length ? t('mPlan', progress(s.plan)) : '';
  return '';
}

function drawMenu(current) {
  const box = byId('menu');
  const close = () => box.close();
  const item = (id) => h('li', {}, h('a', { href: `#/${id}`, onclick: close, 'aria-current': id === current ? 'page' : null },
    h('strong', {}, t(`nav_${id}`)), h('span', {}, t(`mod_${id}`), doneNote(id) ? h('b', {}, doneNote(id)) : null)));
  box.setAttribute('aria-label', t('menu'));
  box.replaceChildren(h('div', { class: 'menu-in' },
    h('div', { class: 'menu-side' }, photo('s-compare'), h('p', {}, h('span', {}, 'Your future, your direction'))),
    h('div', { class: 'menu-list' }, h('button', { type: 'button', class: 'menu-x', 'aria-label': t('close'), onclick: close }, icon('close')),
      h('ol', {}, MODULES.map(item)), h('p', { class: 'menu-more' }, EXTRA.map((id) => h('a', { href: `#/${id}`, onclick: close }, t(`nav_${id}`)))))));
}

// Кнопка «Спросить BAĞDAR» в углу экрана. Прячем там, где внизу уже есть своя панель или идёт задача.
function drawAsk(name) {
  let fab = byId('ask-fab');
  if (!fab) { fab = h('a', { id: 'ask-fab', class: 'ask-fab', href: '#/ai' }); document.body.append(fab); }
  fab.replaceChildren(icon('ask'), h('span', {}, t('nav_ai')));
  fab.hidden = ['ai', 'story', 'share', 'compare', 'task', 'send', 'review', 'reply', 'got', 'quiz', 'compass'].includes(name);
}

function drawFrame(name) {
  const current = PARENT[name] || name;
  document.documentElement.lang = getLang();
  document.title = MODULES.includes(name) || EXTRA.includes(name) ? `${t(`nav_${name}`)} — BAĞDAR` : 'BAĞDAR — Your future, your direction';
  document.body.className = name === '' ? 'home' : `in ${name}`;
  const other = getLang() === 'ru' ? 'Қазақша' : 'Русский';
  byId('lang').replaceChildren(h('span', { class: 'wide' }, other), h('span', { class: 'slim', 'aria-hidden': 'true' }, other.slice(0, 3)));
  byId('lang').setAttribute('aria-label', other);
  byId('lang').lang = getLang() === 'ru' ? 'kk' : 'ru';
  byId('skip').textContent = t('skip');
  byId('open').setAttribute('aria-label', t('menu'));
  byId('links').setAttribute('aria-label', t('menu'));
  byId('links').replaceChildren(...MODULES.filter((id) => id !== 'plan').map((id) => h('a', { href: `#/${id}`, 'aria-current': id === current ? 'page' : null }, t(`nav_${id}`))));
  drawGo(name);
  drawMenu(current);
  drawAsk(name);
  byId('foot').replaceChildren(h('p', {}, h('b', {}, 'BAĞDAR'), ' ', t('footLine')), h('p', {}, EXTRA.map((id) => h('a', { href: `#/${id}` }, t(`nav_${id}`)))),
    h('p', {}, t('footJury'), h('a', { href: 'BAGDAR-паспорт.pdf', target: '_blank', rel: 'noopener' }, t('footPass')), h('a', { href: 'BAGDAR-презентация-FINAL.pdf', target: '_blank', rel: 'noopener' }, t('footDeck'))));
  showOffline();
}
// Синяя кнопка справа всегда ведёт в план: сайт собирает шаги, а не проводит тест.
function drawGo() {
  const n = planCount();
  byId('go').href = '#/plan';
  byId('go').replaceChildren(t('nav_plan'), n ? h('i', {}, n) : '');
}

// Экран не загрузился: обычно пропал интернет, а раздел ещё не открывали.
const viewFailed = () => page('', [title(t('loadFail')), h('div', { class: 'lead' }, h('p', {}, t('loadFailText')),
  h('div', { class: 'row' }, button(t('retry'), () => location.reload()), link(t('home'), '#/', 'secondary')))]);

async function render({ focus = true, smooth = false } = {}) {
  const mine = ++turn;
  const [, name = '', ...args] = location.hash.split('/');
  const wait = setTimeout(() => { if (mine === turn) main.replaceChildren(h('p', { class: 'wrap loading', role: 'status' }, t('loading'))); }, 250);
  let view = missing;
  if (Object.hasOwn(ROUTES, name)) view = await ROUTES[name]().catch(() => viewFailed);
  const stop = name === 'compass' && args[0] === 'result' ? 'compass' : WAY[name];
  const way = stop === undefined ? null : await import('./journey.js').catch(() => null);
  clearTimeout(wait);
  if (mine !== turn) return;
  const draw = () => {
    drawFrame(name);
    const blocks = view(args[0] || '', ...args.slice(1)).flat(Infinity).filter(Boolean);
    if (way) blocks.splice(1, 0, way.journey(stop)); // после экрана: он мог поменять профессию
    main.replaceChildren(...blocks);
    drawWay = () => { if (way) main.querySelector('.way')?.replaceWith(way.journey(stop)); };
    if (!canSave) main.prepend(h('p', { class: 'verdict wrap', role: 'status' }, t('noSave')));
    if (focus) { scrollTo(0, 0); main.querySelector('h1')?.focus({ preventScroll: true }); }
  };
  // Плавный переход, если браузер умеет и человек не просил меньше движения.
  // Если человек быстро нажал дальше, браузер пропускает анимацию и сообщает об этом ошибкой. Экран при этом рисуется, так что ошибку глушим.
  if (smooth && document.startViewTransition && !calm()) document.startViewTransition(draw).ready.catch(() => {}); else draw();
}

function start() {
  if (location.search) history.replaceState(null, '', location.pathname + location.hash); // метка обновления в адресе не нужна
  setLang(load().lang || ((navigator.language || '').startsWith('kk') ? 'kk' : 'ru'));
  canSave = save({});
  byId('lang').addEventListener('click', () => {
    setLang(getLang() === 'ru' ? 'kk' : 'ru');
    save({ lang: getLang() });
    render({ focus: false });
  });
  byId('open').addEventListener('click', () => { drawMenu(location.hash.split('/')[1]); byId('menu').showModal(); });
  byId('menu').addEventListener('click', (e) => { if (e.target === byId('menu')) byId('menu').close(); });
  byId('skip').addEventListener('click', (e) => { e.preventDefault(); main.querySelector('h1')?.focus(); });
  addEventListener('bagdar:plan', () => { drawGo(); drawWay(); });
  addEventListener('hashchange', () => { if (byId('menu').open) byId('menu').close(); render({ smooth: true }); });
  addEventListener('online', showOffline);
  addEventListener('offline', showOffline);
  render({ focus: false });
  watchVersion();
}

// Вышла новая версия сайта. Если человек ещё ничего не нажал, обновляем страницу сразу,
// иначе при следующем переходе: так не пропадёт то, что он сейчас пишет.
function watchVersion() {
  if (!('serviceWorker' in navigator)) return;
  const had = navigator.serviceWorker.controller; // при первом посещении обновлять нечего
  let busy = false;
  const touch = () => { busy = true; };
  for (const type of ['pointerdown', 'keydown']) addEventListener(type, touch, { once: true });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!had) return;
    if (busy) addEventListener('hashchange', () => location.reload(), { once: true }); else location.reload();
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
}
start();
