// Маршрут ученика: интерес, профессия, город, сравнение, практика, план.
// Помним профессию, которую он изучает сейчас, и ведём с ней через все разделы.
import { careerById } from '../data/careers.js';
import { firstEmpty } from './match.js';
import { taskState } from '../data/practice.js';
import { h } from './ui.js';
import { icon } from './parts.js';
import { tx, words } from './i18n.js';
import { load, save } from './store.js';

const L = (ru, kk) => ({ ru, kk });
export const W = {
  label: L('Твой маршрут', 'Сенің бағытың'),
  now: L('Изучаешь: ', 'Зерттеп жүрсің: '),
  none: L('Выбери профессию, и маршрут подстроится под неё', 'Мамандық таңда, сонда бағыт соған бейімделеді'),
  pick: L('Выбрать', 'Таңдау'), change: L('Сменить', 'Ауыстыру'),
  done: L('готово', 'дайын'),
  s_compass: L('Интерес', 'Қызығушылық'), s_careers: L('Профессия', 'Мамандық'), s_city: L('Балхаш', 'Балқаш'),
  s_compare: L('Сравнение', 'Салыстыру'), s_try: L('Практика', 'Тәжірибе'), s_plan: L('План', 'Жоспар'),
};
const w = words(W);

export const focusCareer = () => careerById(load().focus) || null;
// Направление профессии в фокусе: нужно городу, сравнению и практике. У двух профессий каталога его нет.
export const focusDir = () => focusCareer()?.dir || '';
export function setFocus(id) { if (careerById(id) && load().focus !== id) save({ focus: id }); }

export const STOPS = ['compass', 'careers', 'city', 'compare', 'try', 'plan'];
// Куда ведёт каждая остановка и пройдена ли она. Чистая функция, её проверяют тесты.
export function stops(state) {
  const c = careerById(state.focus), dir = c?.dir || '';
  const ready = firstEmpty(state.compass?.answers || {}) < 0;
  return [
    { id: 'compass', href: ready ? '#/compass/result' : '#/compass', done: ready },
    { id: 'careers', href: c ? `#/careers/${c.id}` : '#/careers', done: Boolean(c) },
    { id: 'city', href: dir ? `#/city/industries/${dir}` : '#/city', done: Boolean(state.seenCity) },
    { id: 'compare', href: dir ? `#/compare/${dir}` : '#/compare', done: Boolean(state.compare?.day) },
    { id: 'try', href: dir ? `#/task/${dir}` : '#/try', done: (state.attempts || []).some((a) => ['sent', 'got', 'reviewed'].includes(a.status)) },
    { id: 'plan', href: '#/plan', done: (state.plan || []).length > 0 },
  ];
}

// Тонкая полоска маршрута под шапкой раздела.
export function journey(current) {
  const c = focusCareer();
  const list = h('ol', {}, stops(load()).map((s) => h('li', { class: s.done ? 'done' : null }, h('a', { href: s.href, 'aria-current': s.id === current ? 'step' : null },
    h('i', { 'aria-hidden': 'true' }, s.done ? icon('check') : null), h('span', {}, w(`s_${s.id}`)), s.done ? h('em', { class: 'sr' }, `, ${w('done')}`) : null))));
  // На телефоне полоска шире экрана: сразу показываем ту остановку, где ученик сейчас.
  requestAnimationFrame(() => { const at = list.querySelector('[aria-current]')?.parentNode; if (at) list.scrollLeft = at.offsetLeft - (list.clientWidth - at.offsetWidth) / 2; });
  return h('nav', { class: 'way wrap', 'aria-label': w('label') },
    h('p', {}, c ? [w('now'), h('b', {}, tx(c.name)), ' ', h('a', { href: '#/careers' }, w('change'))] : [w('none'), ' ', h('a', { href: '#/careers' }, w('pick'))]),
    list);
}
