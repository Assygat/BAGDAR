// Раздел 4. Сравнение путей: #/compare, #/compare/med (направление), #/compare/return (уехать и вернуться).
// Приоритеты ученика поднимают нужные строки наверх. Общего балла нет специально: что важнее, решает сам ученик.
import { DIRECTIONS, directionById } from '../../data/directions.js';
import { PATHS, ROWS, GROUPS, SIDES, RETURN, pathById, countSourced, countUnknown } from '../../data/paths.js';
import { PRIORITIES } from '../../data/compass.js';
import { addGoal } from '../plan.js';
import { h } from '../ui.js';
import { tear } from '../tear.js';
import { page, lead, title, button, link, sourceLink, planButton, nextStep, icon, today, missing, scrollToEl, headPic } from '../parts.js';
import { t, tx, words } from '../i18n.js';
import { load, save } from '../store.js';
import { focusDir } from '../journey.js';

export const W = {
  bothSame: { ru: 'Одинаково для обоих путей', kk: 'Екі жолға да бірдей' },
  noBoth: { ru: 'Данных нет ни по одному из путей', kk: 'Екі жол бойынша да дерек жоқ' },
  retTable: { ru: 'Сравнить пути учёбы', kk: 'Оқу жолдарын салыстыру' },
  retAsk: { ru: 'Узнать: {x}', kk: 'Білу: {x}' },
  retL: { ru: 'Можно отучиться или поработать в другом месте и приехать домой с профессией. Готового ответа у нас нет, зато есть вопросы. Чем раньше их задашь, тем легче решить.', kk: 'Басқа жерде оқып не жұмыс істеп, үйге мамандықпен келуге болады. Дайын жауабымыз жоқ, бірақ сұрақтар бар. Оларды ертерек қойсаң, шешу оңайырақ.' },
  retT: { ru: 'Вернуться с опытом', kk: 'Тәжірибемен оралу' },
  asks: { ru: 'Что спросить до решения', kk: 'Шешімге дейін не сұрау керек' },
  holesT: { ru: 'По этим двум путям мы не нашли ответ на {n} вопросов. Они войдут в план, если важны тебе.', kk: 'Осы екі жол бойынша {n} сұраққа жауап таппадық. Саған маңыздылары жоспарға кіреді.' },

  hotG: { ru: 'Важно тебе', kk: 'Саған маңызды' },
  all: { ru: 'Пятнадцать вопросов по темам', kk: 'Тақырып бойынша он бес сұрақ' },
  noSides: { ru: 'Для этого направления данных почти нет, поэтому выводов не делаем.', kk: 'Бұл бағыт бойынша дерек жоқтың қасы, сондықтан қорытынды жасамаймыз.' },
  sidesN: { ru: 'Это наш вывод из таблицы ниже. Для тебя ограничение может быть неважным.', kk: 'Бұл — төмендегі кестеден шыққан біздің қорытынды. Сен үшін шектеу маңызды болмауы мүмкін.' },
  minus: { ru: 'Что ограничивает', kk: 'Шектейтіні' },
  plus: { ru: 'Что в пользу', kk: 'Артықшылығы' },
  s_no: { ru: 'Данных нет', kk: 'Дерек жоқ' },
  s_tip: { ru: 'Наш совет', kk: 'Біздің кеңес' },
  s_ok: { ru: 'Есть источник', kk: 'Дереккөзі бар' },
  mapL: { ru: 'Нажми на строку, чтобы перейти к ней.', kk: 'Жолға өту үшін оны бас.' },
  mapT: { ru: 'Что известно, а что нет', kk: 'Не белгілі, не белгісіз' },
  lead: { ru: 'Пятнадцать одинаковых вопросов к двум путям: учёба, деньги, жизнь, работа и возвращение домой. Победителя мы не называем, решаешь ты.', kk: 'Екі жолға бірдей он бес сұрақ: оқу, қаржы, өмір, жұмыс және үйге оралу. Жеңімпазды атамаймыз, сен шешесің.' },
  title: { ru: 'Сравнение путей', kk: 'Жолдарды салыстыру' },
  dir: { ru: 'Направление', kk: 'Бағыт' }, a: { ru: 'Первый путь', kk: 'Бірінші жол' }, b: { ru: 'Второй путь', kk: 'Екінші жол' },
  prior: { ru: 'Что для тебя важнее? До трёх', kk: 'Саған не маңыздырақ? Үшке дейін' },
  priorT: { ru: 'Нужные строки поднимутся наверх.', kk: 'Керекті жолдар жоғары көтеріледі.' },
  many: { ru: 'Уже три приоритета. Сними один, чтобы выбрать другой.', kk: 'Үш басымдық таңдалды. Басқасын таңдау үшін біреуін алып таста.' },
  only: { ru: 'Показать только важное для меня', kk: 'Тек маған маңыздысын көрсету' },
  same: { ru: 'Выбраны одинаковые пути. Поменяй один, чтобы было что сравнить.', kk: 'Бірдей жолдар таңдалды. Салыстыру үшін біреуін өзгерт.' },
  known: { ru: 'С источником: {n} из {all}', kk: 'Дереккөзі бар: {all} ішінен {n}' },
  gapT: { ru: 'Мы не нашли надёжного источника.', kk: 'Сенімді дереккөз таппадық.' },
  gapMoney: { ru: 'Цену мы ещё не узнали. Это не значит, что учёба бесплатная.', kk: 'Бағасын әлі білмедік. Бұл оқу тегін дегенді білдірмейді.' },
  gap: { ru: 'Узнать: {row}, {path}', kk: 'Білу: {row}, {path}' },
  saveT: { ru: 'Забери с собой', kk: 'Өзіңмен ал' },
  saveTx: { ru: 'Сохраним сравнение в план: по одному вопросу к каждому пути и список того, что надо узнать из важного для тебя.', kk: 'Салыстыруды жоспарға сақтаймыз: әр жолға бір сұрақтан және саған маңыздысынан нені білу керегі.' },
  save: { ru: 'Сохранить в план', kk: 'Жоспарға сақтау' },
  saved: { ru: 'Готово, добавили в план: {n}', kk: 'Дайын, жоспарға қосылды: {n}' },
  savedNo: { ru: 'Эти вопросы уже в плане', kk: 'Бұл сұрақтар жоспарда бар' },
  openPlan: { ru: 'Открыть план', kk: 'Жоспарды ашу' },
  askGoal: { ru: '{path}. {x}', kk: '{path}. {x}' },
  back: { ru: 'Пути можно соединить', kk: 'Жолдарды біріктіруге болады' },
  backT: { ru: 'Например, колледж в Балхаше, потом университет в другом городе, потом работа дома. Если думаешь вернуться, заранее узнай, признают ли диплом и кому в Балхаше нужна такая профессия.', kk: 'Мысалы, Балқаштағы колледж, кейін басқа қаладағы университет, содан соң үйдегі жұмыс. Қайтуды ойласаң, дипломды мойындай ма және Балқашта мұндай мамандық кімге керек екенін алдын ала біл.' },
};
const w = words(W);
const PLACE_PAIR = { balkhash: ['balkhash', 'karaganda'], kz: ['karaganda', 'balkhash'], abroad: ['germany', 'korea'], unsure: ['balkhash', 'germany'] };

// Строки с важными для ученика темами идут первыми, порядок остальных не меняется.
export function orderRows(priorities) {
  const hot = new Set(PRIORITIES.filter((p) => priorities.includes(p.id)).flatMap((p) => p.rows));
  return [...ROWS.filter((r) => hot.has(r.id)), ...ROWS.filter((r) => !hot.has(r.id))].map((r) => ({ ...r, hot: hot.has(r.id) }));
}

// Последний выбор помним. Первый раз берём место и приоритеты из Компаса.
function start() {
  const { compare, compass } = load();
  const [a, b] = PLACE_PAIR[compass.answers.place] || ['balkhash', 'karaganda'];
  const pr = Array.isArray(compare.pr) ? compare.pr : Array.isArray(compass.answers.prior) ? compass.answers.prior : [];
  return { a: pathById(compare.a) ? compare.a : a, b: pathById(compare.b) ? compare.b : b, pr, dir: focusDir() || (directionById(compare.dir) ? compare.dir : 'auto') };
}

const status = (cell) => (!cell ? 'no' : cell.src ? 'ok' : 'tip');

export function viewCompare(arg) {
  if (arg === 'return') return viewReturn();
  if (arg && !directionById(arg)) return missing();
  const c = start();
  const dir = arg || c.dir;
  if (!load().compare.b && countUnknown(c.b, dir) > 8) c.b = c.a === 'germany' ? 'korea' : 'germany'; // не предлагаем пустой путь первым
  let only = false;
  const keep = () => save({ compare: { ...load().compare, a: c.a, b: c.b, pr: c.pr, dir } });
  const note = h('p', { class: 'error', role: 'status' });
  const overviewBox = h('section', { class: 'known-map' }), table = h('section', { class: 'table' }), holes = h('section', { class: 'cant' });

  const cell = (path, row, data) => {
    if (data) return h('div', { class: `cell ${status(data)}` }, h('p', {}, tx(data.text)), data.src ? h('small', {}, sourceLink(data.src)) : h('small', {}, w('s_tip')));
    return h('div', { class: 'cell no' }, h('p', {}, w('s_no')), h('small', {}, w(row.id === 'money' ? 'gapMoney' : 'gapT')),
      planButton({ key: `gap-${path.id}-${row.id}-${dir}`, term: 'mid', text: w('gap', { row: tx(row.name).toLowerCase(), path: tx(path.name) }), link: `#/compare/${dir}` }));
  };

  // Нет данных ни по одному пути: одна короткая строка вместо двух одинаковых рамок.
  const emptyBoth = (row) => h('div', { class: 'cell no wide' }, h('p', {}, w('noBoth')), row.id === 'money' ? h('small', {}, w('gapMoney')) : null, planButton({ key: `gap-${c.a}-${c.b}-${row.id}-${dir}`, term: 'mid', link: `#/compare/${dir}`,
    text: w('gap', { row: tx(row.name).toLowerCase(), path: `${tx(pathById(c.a).name)} / ${tx(pathById(c.b).name)}` }) }));
  // Ответ один и тот же: пишем его один раз и прямо говорим, что разницы нет.
  const same = (data) => h('div', { class: `cell same ${status(data)}` }, h('p', {}, tx(data.text)), h('small', {}, w('bothSame'), '. ', data.src ? sourceLink(data.src) : w('s_tip')));
  const row = (r, a, b, x, y) => (a === b ? [cell(a, r, x), cell(b, r, y)] : !x && !y ? emptyBoth(r) : x && y && x.text.ru === y.text.ru ? same(x) : [cell(a, r, x), cell(b, r, y)]);
  const draw = () => {
    const a = pathById(c.a), b = pathById(c.b), both = [a, b];
    const cells = both.map((p) => p.cells(dir));
    const rows = orderRows(c.pr).filter((r) => !only || r.hot);
    note.textContent = a === b ? w('same') : '';
    const lines = Object.fromEntries(rows.map((r) => [r.id, h('section', { class: r.hot ? 'cmp hot' : 'cmp' }, h('h3', {}, tx(r.name)), row(r, a, b, cells[0][r.id], cells[1][r.id]))]));
    // Сначала важное для ученика, потом остальные вопросы по темам.
    const hot = rows.filter((r) => r.hot);
    const block = (name, list) => (list.length ? [h('p', { class: 'cmp-group' }, name), list.map((r) => lines[r.id])] : []);
    table.replaceChildren(h('div', { class: 'cmp cmp-head' }, h('span', {}), both.map((p) => h('strong', {}, tx(p.name)))),
      ...[block(w('hotG'), hot), GROUPS.map((g) => block(tx(g.name), rows.filter((r) => !r.hot && r.g === g.id)))].flat(Infinity));
    const bare = (p) => countUnknown(p.id, dir) > 8; // почти пусто: выводы делать не из чего
    overviewBox.replaceChildren(h('div', { class: 'duo' }, h('h2', {}, w('mapT')), h('p', {}, w('mapL'))),
      h('div', { class: 'dots' }, h('div', { class: 'dot-head', 'aria-hidden': 'true' }, both.map((p) => h('span', {}, tx(p.name).split(':')[0]))), rows.map((r) => h('button', { type: 'button', onclick: () => scrollToEl(lines[r.id]) }, h('span', {}, tx(r.name)),
        both.map((p, i) => h('i', { class: `st ${status(cells[i][r.id])}`, role: 'img', 'aria-label': `${tx(p.name)}: ${w(`s_${status(cells[i][r.id])}`)}` })))),
        h('p', { class: 'key' }, ['ok', 'tip', 'no'].map((k) => h('span', {}, h('i', { class: `st ${k}` }), w(`s_${k}`))))),
      h('div', { class: 'sides' }, both.map((p) => h('div', {}, h('h3', {}, tx(p.name)), h('p', { class: 'muted' }, w('known', { n: countSourced(p.id, dir), all: ROWS.length })),
        bare(p) ? h('p', {}, w('noSides')) : ['plus', 'minus'].map((k) => [h('h4', {}, w(k)), h('ul', {}, SIDES[p.id][k].map((x) => h('li', { class: k }, tx(x))))]))), h('p', { class: 'muted' }, w('sidesN'))));
    const gone = countUnknown(a.id, dir) + (a === b ? 0 : countUnknown(b.id, dir));
    holes.replaceChildren(h('div', {}, h('h2', {}, w('asks')), h('p', {}, w('holesT', { n: gone }))), h('ul', {}, both.map((p, i) => h('li', {}, h('b', {}, tx(p.name)), h('p', {}, tx(cells[i].ask.text))))));
  };
  const picker = (id, label, items, value, onpick) => {
    const s = h('select', { id, onchange: (e) => onpick(e.target.value) }, items.map((p) => h('option', { value: p.id }, tx(p.name))));
    s.value = value;
    return h('div', { class: id }, h('label', { for: id }, label), s);
  };

  const onlyBox = h('input', { type: 'checkbox', id: 'only', onchange: (e) => { only = e.target.checked; draw(); } });
  const onlyRow = h('label', { class: 'choice', for: 'only' }, onlyBox, h('span', {}, w('only')));
  const warn = h('p', { class: 'error', role: 'alert' });
  const showOnly = () => { onlyRow.hidden = !c.pr.length; if (!c.pr.length) { only = false; onlyBox.checked = false; } };
  const prior = h('div', { class: 'chips', role: 'group', 'aria-label': w('prior') }, PRIORITIES.map((p) => {
    const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(c.pr.includes(p.id)), onclick: () => {
      warn.textContent = '';
      if (c.pr.includes(p.id)) c.pr = c.pr.filter((x) => x !== p.id);
      else if (c.pr.length >= 3) { warn.textContent = w('many'); return; }
      else c.pr = [...c.pr, p.id];
      b.setAttribute('aria-pressed', String(c.pr.includes(p.id)));
      keep(); showOnly(); draw();
    } }, tx(p.name));
    return b;
  }));
  showOnly(); draw();

  const done = h('div', { class: 'row', role: 'status' });
  const saveAll = () => {
    let { plan } = load();
    const before = plan.length;
    const day = today();
    for (const id of new Set([c.a, c.b])) {
      const path = pathById(id), cells = path.cells(dir);
      plan = addGoal(plan, { key: `cmp-${id}-${dir}`, term: 'short', text: w('askGoal', { path: tx(path.name), x: tx(cells.ask.text) }), link: `#/compare/${dir}`, day });
      for (const r of orderRows(c.pr)) if (r.hot && !cells[r.id]) plan = addGoal(plan, { key: `gap-${id}-${r.id}-${dir}`, term: 'mid', text: w('gap', { row: tx(r.name).toLowerCase(), path: tx(path.name) }), link: `#/compare/${dir}`, day });
    }
    save({ plan, compare: { a: c.a, b: c.b, pr: c.pr, dir, day } });
    const n = plan.length - before;
    done.replaceChildren(h('p', {}, n ? w('saved', { n }) : w('savedNo')), link(w('openPlan'), '#/plan', 'secondary'));
    dispatchEvent(new Event('bagdar:plan'));
    draw();
  };

  // Наверху лист разорван пополам: день слева, ночь справа. Над каждой половиной свой путь.
  const sky = h('div', { class: 'split-sky' });
  requestAnimationFrame(() => tear(sky, { split: true, delay: .2 }));
  return [h('section', { class: 'split frame' }, sky, h('div', { class: 'split-in' }, title(w('title')), h('p', {}, w('lead')), h('div', { class: 'pickers' },
    picker('path-a', w('a'), PATHS, c.a, (v) => { c.a = v; keep(); draw(); }), picker('path-b', w('b'), PATHS, c.b, (v) => { c.b = v; keep(); draw(); })))),
  h('div', { class: 'wrap body compare' },
    h('section', { class: 'prefs' }, picker('dir', w('dir'), DIRECTIONS, dir, (v) => { save({ compare: { ...load().compare, a: c.a, b: c.b, pr: c.pr, dir: v } }); location.hash = `#/compare/${v}`; }),
      h('div', {}, h('p', { class: 'label' }, w('prior')), prior, warn, onlyRow), note),
    overviewBox, h('div', { class: 'table-box' }, h('div', { class: 'duo' }, h('h2', {}, w('all')), h('p', {}, w('priorT'))), table), holes,
    h('section', { class: 'take' }, h('div', {}, h('h2', {}, w('saveT')), h('p', { class: 'muted' }, w('saveTx'))), h('div', {}, button(w('save'), saveAll), done)),
    h('section', { class: 'lines' }, h('a', { class: 'line-go', href: '#/compare/return' }, h('span', {}, h('b', {}, w('back')), h('small', {}, w('backT'))), icon('arrow'))),
    nextStep(t('tryTask'), t('compareNext'), `#/task/${dir}`, 's-try'))];
}

function viewReturn() {
  return page('', [headPic('p-back'), h('a', { class: 'textlink', href: '#/compare' }, icon('back'), w('title')), lead(w('retT'), w('retL'))],
    h('section', { class: 'return' }, RETURN.map((step) => h('div', {}, h('h2', {}, tx(step.name)), h('ul', { class: 'lines' }, step.ask.map((x, i) => h('li', {}, h('span', {}, tx(x), '?'),
      planButton({ key: `ret-${step.id}-${i}`, term: step.id === 'before' ? 'mid' : 'long', text: w('retAsk', { x: tx(x) }), link: '#/compare/return' }))))))),
    nextStep(w('retTable'), w('lead'), '#/compare', 's-compare'));
}
