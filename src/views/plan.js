// Раздел 6. Мой план: доска на три срока. Подсказки приходят из других разделов, остальное ученик пишет сам.
import { TERMS, GOAL_MAX, planCsv, addGoal, editGoal, moveGoal, shiftGoal, toggleGoal, removeGoal, hasGoal, progress } from '../plan.js';
import { suggestions } from '../suggest.js';
import { careerById } from '../../data/careers.js';
import { compassResult, firstEmpty } from '../match.js';
import { h } from '../ui.js';
import { page, lead, button, copyButton, errorLine, today, icon, headPic } from '../parts.js';
import { tx, words, showDate } from '../i18n.js';
import { load, save } from '../store.js';

export const W = {
  none: { ru: 'Пусто. Возьми подсказку или добавь своё.', kk: 'Бос. Кеңес ал не өзіңдікін қос.' },
  ofAll: { ru: 'из {all} сделано', kk: '/ {all} орындалды' },
  keep: { ru: 'Сохрани себе', kk: 'Өзіңе сақта' },
  b_try: { ru: 'Отправлено: {n}, получено: {g}, отзывов: {m}', kk: 'Жіберілді: {n}, алынды: {g}, пікір: {m}' },
  b_careers: { ru: 'Выбрано для сравнения: {n}', kk: 'Салыстыруға таңдалды: {n}' },
  b_compareNo: { ru: 'Пути ещё не сохранены', kk: 'Жолдар әлі сақталмаған' },
  b_compare: { ru: 'Сохранено {d}', kk: '{d} сақталды' },
  b_compassNo: { ru: 'Ещё не пройден', kk: 'Әлі өтілмеген' },
  b_compass: { ru: 'Ближе всего: {x}', kk: 'Ең жақыны: {x}' },
  base: { ru: 'Что собрано', kk: 'Не жиналды' },
  left: { ru: 'осталось', kk: 'қалды' },
  drag: { ru: 'Порядок меняют стрелки. Срок можно поменять через «Изменить» или перетащить цель мышью в другой столбец.', kk: 'Ретін көрсеткілер өзгертеді. Мерзімін «Өзгерту» арқылы не мақсатты тышқанмен басқа бағанға сүйреп ауыстыруға болады.' },
  moreI: { ru: 'Ещё идеи', kk: 'Тағы идеялар' },
  f_base: { ru: 'Пригодится всем', kk: 'Бәріне керек' },
  higher: { ru: 'Выше', kk: 'Жоғары' }, lower: { ru: 'Ниже', kk: 'Төмен' },
  f_try: { ru: 'Практика', kk: 'Тәжірибе' },
  f_compare: { ru: 'Сравнение', kk: 'Салыстыру' },
  f_city: { ru: 'Мой город', kk: 'Менің қалам' },
  f_careers: { ru: 'Профессии', kk: 'Мамандықтар' },
  f_compass: { ru: 'Компас', kk: 'Компас' },
  take: { ru: 'В мой план', kk: 'Жоспарыма' },
  nextT: { ru: 'Мы смотрим на то, что ты уже сделал(а) в BAĞDAR. Решаешь ты: бери только нужное.', kk: 'BAĞDAR-да не істегеніңе қараймыз. Шешім сенікі: тек керегін ал.' },
  next: { ru: 'Подсказки из разделов', kk: 'Бөлімдерден кеңестер' },
  lead: { ru: 'Здесь сходятся все разделы. Бери подсказки, добавляй своё, меняй сколько угодно.', kk: 'Мұнда барлық бөлім тоғысады. Кеңестерді ал, өзіңдікін қос, қалағаныңша өзгерт.' },
  title: { ru: 'Мой план', kk: 'Жоспарым' },
  local: { ru: 'План хранится только в этом браузере на этом телефоне. Мы его не видим. Если очистить данные браузера, он исчезнет, поэтому скопируй его или скачай таблицу.', kk: 'Жоспар тек осы телефондағы осы браузерде сақталады. Біз оны көрмейміз. Браузер деректерін тазаласаң, ол жоғалады, сондықтан оны көшіріп ал немесе кестені жүктеп ал.' },
  short: { ru: 'Ближайший месяц', kk: 'Жақын ай' },
  shortT: { ru: 'Спросить, сходить, попробовать', kk: 'Сұрау, бару, байқап көру' },
  mid: { ru: 'До конца школы', kk: 'Мектеп біткенше' },
  midT: { ru: 'Экзамены, язык, документы, решения', kk: 'Емтихан, тіл, құжат, шешімдер' },
  long: { ru: 'После школы', kk: 'Мектептен кейін' },
  longT: { ru: 'Учёба, переезд, возвращение, работа', kk: 'Оқу, көшу, қайту, жұмыс' },
  add: { ru: 'Добавить свою цель', kk: 'Өз мақсатыңды қосу' },
  what: { ru: 'Что сделать', kk: 'Не істеу керек' },
  when: { ru: 'Когда', kk: 'Қашан' },
  ph: { ru: 'например, сдать пробный ЕНТ', kk: 'мысалы, сынама ҰБТ тапсыру' },
  save: { ru: 'Добавить', kk: 'Қосу' },
  need: { ru: 'Напиши, что нужно сделать.', kk: 'Не істеу керегін жаз.' },
  full: { ru: 'В плане уже 60 целей. Удали лишние.', kk: 'Жоспарда 60 мақсат бар. Артығын өшір.' },
  edit: { ru: 'Изменить', kk: 'Өзгерту' },
  ok: { ru: 'Сохранить', kk: 'Сақтау' },
  cancel: { ru: 'Отмена', kk: 'Бас тарту' },
  del: { ru: 'Удалить', kk: 'Өшіру' },
  removed: { ru: 'Цель удалена.', kk: 'Мақсат өшірілді.' },
  undo: { ru: 'Вернуть', kk: 'Қайтару' },
  where: { ru: 'Откуда', kk: 'Қайдан' },
  copy: { ru: 'Скопировать план', kk: 'Жоспарды көшіру' },
  xls: { ru: 'Скачать для Excel', kk: 'Excel үшін жүктеу' },
  c_term: { ru: 'Срок', kk: 'Мерзім' },
  c_goal: { ru: 'Цель', kk: 'Мақсат' },
  c_done: { ru: 'Сделано', kk: 'Орындалды' },
  c_day: { ru: 'Добавлено', kk: 'Қосылған күні' },
};
const w = words(W);
const L = (ru, kk) => ({ ru, kk });
export const IDEAS = [
  { key: 'i-talk', term: 'short', link: '', text: L('Обсудить с родителями, что для нас важно в выборе', 'Таңдауда біз үшін не маңызды екенін ата-анаммен талқылау') },
  { key: 'i-ent', term: 'mid', link: '', text: L('Узнать профильные предметы ЕНТ для своей программы', 'Бағдарламама керек ҰБТ бейіндік пәндерін білу') },
  { key: 'i-docs', term: 'mid', link: '', text: L('Составить список документов и сроков для поступления', 'Түсуге керек құжаттар мен мерзімдер тізімін жасау') },
  { key: 'i-spare', term: 'long', link: '#/compare', text: L('Выбрать запасной путь на случай, если основной не получится', 'Негізгі жол болмай қалса, қосалқы жол таңдау') },
];

export function viewPlan() {
  const board = h('div', { class: 'board' }), stats = h('div', { class: 'score-line', role: 'status' }), tips = h('section', { class: 'tips' }), undo = h('p', { class: 'undo', role: 'status' });
  let allTips = false, held = null;
  const put = (plan) => { save({ plan }); dispatchEvent(new Event('bagdar:plan')); draw(); };
  const toGoal = (x) => ({ key: x.key, term: x.term, link: x.link, text: tx(x.text), day: today() });

  const shift = (g, step) => {
    put(shiftGoal(load().plan, g.key, step));
    const row = [...board.querySelectorAll('.goal')].find((x) => x.dataset.key === g.key); // список перерисован, возвращаем фокус на ту же кнопку
    (row?.querySelector(`[data-step="${step}"]:not(:disabled)`) || row?.querySelector('[data-step]:not(:disabled)'))?.focus();
  };
  const goalItem = (g, i, list) => {
    const li = h('li', { class: g.done ? 'goal done' : 'goal', 'data-key': g.key, draggable: 'true', ondragstart: (e) => { held = g.key; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', g.text); li.classList.add('held'); }, ondragend: () => { held = null; li.classList.remove('held'); } });
    const view = () => li.replaceChildren(
      h('label', {}, h('input', { type: 'checkbox', checked: g.done, onchange: () => put(toggleGoal(load().plan, g.key)) }), h('span', {}, g.text)),
      h('div', { class: 'goal-go' }, g.link ? h('a', { href: g.link }, w('where')) : null,
        list.length > 1 ? [['higher', -1, 'up', 0], ['lower', 1, 'down', list.length - 1]].map(([k, step, pic, end]) => h('button', { type: 'button', class: 'step-btn', 'data-step': step, disabled: i === end, 'aria-label': `${w(k)}: ${g.text}`, onclick: () => shift(g, step) }, icon(pic))) : null,
        h('button', { type: 'button', 'aria-label': `${w('edit')}: ${g.text}`, onclick: edit }, w('edit')),
        h('button', { type: 'button', 'aria-label': `${w('del')}: ${g.text}`, onclick: () => {
          const old = load().plan;
          put(removeGoal(old, g.key));
          undo.replaceChildren(`${w('removed')} `, h('button', { type: 'button', class: 'textlink', onclick: () => { undo.textContent = ''; put(old); } }, w('undo')));
        } }, w('del'))));
    const edit = () => {
      const text = h('textarea', { rows: 3, maxlength: GOAL_MAX, 'aria-label': w('what'), value: g.text });
      const term = h('select', { 'aria-label': w('when') }, TERMS.map((x) => h('option', { value: x }, w(x))));
      term.value = g.term;
      li.removeAttribute('draggable');
      li.replaceChildren(h('div', { class: 'goal-edit' }, text, term, h('div', { class: 'row' },
        button(w('ok'), () => { if (!text.value.trim()) { text.focus(); return; } put(moveGoal(editGoal(load().plan, g.key, text.value), g.key, term.value)); }), button(w('cancel'), () => { li.setAttribute('draggable', 'true'); view(); }, 'secondary'))));
      text.focus();
    };
    view();
    return li;
  };

  function drawTips(state) {
    const list = [...suggestions(state), ...IDEAS.filter((i) => !hasGoal(state.plan, i.key)).map((i) => ({ ...i, from: 'base' }))];
    const seen = allTips ? list : list.slice(0, 6);
    tips.hidden = !list.length;
    tips.replaceChildren(h('div', { class: 'duo' }, h('h2', {}, w('next')), h('p', {}, w('nextT'))),
      h('ul', {}, seen.map((x) => h('li', {}, h('small', {}, w(`f_${x.from}`)), h('p', {}, tx(x.text)), h('div', { class: 'row' },
        h('button', { type: 'button', class: 'plan-btn', 'aria-label': `${w('take')}: ${tx(x.text)}`, onclick: () => put(addGoal(load().plan, toGoal(x))) }, icon('plus'), w('take')), h('span', {}, w(x.term)))))),
      list.length > seen.length ? h('button', { type: 'button', class: 'textlink', onclick: () => { allTips = true; draw(); } }, w('moreI'), icon('plus')) : '');
  }

  function draw() {
    const state = load(), { plan } = state, p = progress(plan);
    stats.hidden = !p.all;
    stats.replaceChildren(h('b', {}, p.done), h('span', {}, w('ofAll', p)), h('i', {})); stats.style.setProperty('--p', p.all ? p.done / p.all : 0);
    board.replaceChildren(...TERMS.map((term) => {
      const list = plan.filter((g) => g.term === term);
      const col = h('section', { 'aria-label': w(term), ondragover: (e) => { if (held) { e.preventDefault(); col.classList.add('over'); } }, ondragleave: (e) => { if (!col.contains(e.relatedTarget)) col.classList.remove('over'); },
        ondrop: (e) => { e.preventDefault(); if (held) put(moveGoal(load().plan, held, term)); } },
      h('h2', {}, w(term), list.length ? h('small', {}, list.filter((g) => !g.done).length, ' ', w('left')) : null), h('p', { class: 'muted' }, w(`${term}T`)), list.length ? h('ul', {}, list.map(goalItem)) : h('p', { class: 'blank' }, w('none')));
      return col;
    }));
    drawTips(state);
  }

  const error = errorLine('goal-error');
  const text = h('input', { id: 'goal', type: 'text', maxlength: GOAL_MAX, placeholder: w('ph'), autocomplete: 'off', 'aria-describedby': 'goal-error', onkeydown: (e) => { if (e.key === 'Enter') add(); } });
  const term = h('select', { id: 'term' }, TERMS.map((x) => h('option', { value: x }, w(x))));
  function add() {
    if (!text.value.trim()) { error.textContent = w('need'); text.focus(); return; }
    const { plan } = load();
    const next = addGoal(plan, { key: `own-${Date.now()}`, term: term.value, text: text.value, day: today() });
    error.textContent = next === plan ? w('full') : '';
    if (next !== plan) { text.value = ''; put(next); }
  }
  const asText = () => [`BAĞDAR. ${w('title')}, ${showDate(today())}`, ...TERMS.flatMap((x) => {
    const list = load().plan.filter((g) => g.term === x);
    return list.length ? ['', w(x), ...list.map((g) => `${g.done ? '[x]' : '[ ]'} ${g.text}`)] : [];
  })].join('\n');

  // Файл для Excel собирается прямо в браузере, никуда не отправляется.
  const download = button(w('xls'), () => {
    const csv = planCsv(load().plan, [w('c_term'), w('c_goal'), w('c_done'), w('c_day')], (x) => w(x));
    const a = h('a', { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })), download: `bagdar-plan-${today()}.csv` });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, 'secondary');

  // Что уже сделано в остальных разделах.
  const s = load(), count = (...kinds) => s.attempts.filter((a) => kinds.includes(a.status)).length;
  const base = [
    ['compass', '#/compass', firstEmpty(s.compass.answers) < 0 ? w('b_compass', { x: tx(compassResult(s.compass.answers).top[0].career.name) }) : w('b_compassNo')],
    ['careers', s.vs?.filter(careerById).length > 1 ? `#/careers/vs/${s.vs.join('/')}` : '#/careers', w('b_careers', { n: s.vs?.filter(careerById).length || 0 })],
    ['compare', `#/compare/${s.compare.dir || ''}`, s.compare.day ? w('b_compare', { d: showDate(s.compare.day) }) : w('b_compareNo')],
    ['try', '#/my', w('b_try', { n: count('sent', 'got', 'reviewed'), g: count('got', 'reviewed'), m: count('reviewed') })]];
  draw();
  const desk = h('section', { class: 'desk' }, h('div', { class: 'goal-form' }, h('div', {}, h('label', { for: 'goal' }, w('add')), text), h('div', {}, h('label', { for: 'term' }, w('when')), term), button(w('save'), add)), error, undo, board, h('p', { class: 'muted drag-tip' }, w('drag')));
  // Пока план пуст, первыми показываем подсказки.
  return page('plan-head', [headPic('s-plan'), ...lead(w('title'), w('lead'), stats)], s.plan.length ? [desk, tips] : [tips, desk],
    h('div', { class: 'halves' }, h('section', {}, h('h2', {}, w('base')), h('ul', { class: 'lines' }, base.map(([id, to, note]) => h('li', {}, h('a', { class: 'line-go', href: to }, h('span', {}, h('b', {}, w(`f_${id}`)), h('small', {}, note)), icon('arrow')))))),
      h('section', {}, h('h2', {}, w('keep')), h('p', { class: 'muted' }, w('local')), copyButton(asText, w('copy')), download)));
}
