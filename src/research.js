// Страница для команды: записывает интервью и тесты, засекает время, считает SUS
// и выдаёт журналы в формате положения. Имена не спрашиваем. Всё хранится в этом браузере.
import { h, copyText } from './ui.js';
import { sus, median } from './stats.js';

const KEY = 'bagdar.research.v1', OLD = 'roots.research.v1'; // записи под прежним именем проекта тоже читаем
const main = document.getElementById('main');

const TASKS = [
  { id: 't0', name: 'Замер до BAĞDAR', text: 'Не показывайте BAĞDAR. «Найди в Балхаше место, где школьник может попробовать профессию. Назови, кто проводит и как туда попасть». Любой поиск, до 5 минут.' },
  { id: 't1', name: 'Найти пробу в BAĞDAR', text: 'Дайте открытый BAĞDAR. «Найди в Балхаше место, где можно попробовать интересную тебе профессию. Назови, кто проводит и как туда попасть». До 5 минут.' },
  { id: 't6', name: 'Увидеть рост', text: '«Назови одну работу в Балхаше, до которой можно вырасти, и покажи, с чего человек начинал».' },
  { id: 't4', name: 'Пройти Компас', text: '«Пройди Компас. Потом скажи, почему тебе показали первую профессию и что в ней надо проверить».' },
  { id: 't2', name: 'Сравнить два пути', text: '«Сравни учёбу в Балхаше с другим путём. Скажи одно отличие, покажи источник и назови, чего мы не знаем».' },
  { id: 't5', name: 'Собрать план', text: '«Сделай себе план из трёх шагов. Один возьми из другого раздела, один напиши сам(а)».' },
];
const RESULTS = ['да', 'с подсказкой', 'нет'];
const SUS = [
  ['Я хотел(а) бы пользоваться этим сайтом часто', 'Мен бұл сайтты жиі пайдаланғым келеді'],
  ['Сайт слишком сложный', 'Сайт тым күрделі'],
  ['Сайтом легко пользоваться', 'Сайтты пайдалану оңай'],
  ['Мне нужна помощь, чтобы пользоваться сайтом', 'Сайтты пайдалану үшін маған көмек керек'],
  ['Разные части сайта хорошо связаны между собой', 'Сайттың бөліктері бір-бірімен жақсы байланысқан'],
  ['В сайте слишком много несогласованного', 'Сайтта бір-біріне сәйкес келмейтін нәрсе тым көп'],
  ['Большинство людей быстро научится им пользоваться', 'Адамдардың көбі оны тез үйренеді'],
  ['Пользоваться сайтом неудобно', 'Сайтты пайдалану ыңғайсыз'],
  ['Я чувствовал(а) себя уверенно', 'Мен өзімді сенімді сезіндім'],
  ['Мне пришлось многому научиться, прежде чем начать', 'Бастамас бұрын маған көп нәрсе үйренуге тура келді'],
];

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLD));
    return { interviews: d?.interviews || [], tests: d?.tests || [] };
  } catch { return { interviews: [], tests: [] }; }
}
let data = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { alert('Браузер не сохраняет данные. Скопируйте журнал сразу.'); }
}

const now = () => new Date().toLocaleDateString('ru-RU');
const btn = (label, onclick, kind = 'secondary') => h('button', { type: 'button', class: `btn ${kind}`, onclick }, label);
const field = (id, label, extra = {}) => [h('label', { for: id }, label), h('input', { id, type: 'text', autocomplete: 'off', ...extra })];
const area = (id, label) => [h('label', { for: id }, label), h('textarea', { id, rows: 3 })];
const options = (id, label, list) => [h('label', { for: id }, label), h('select', { id }, list.map((x) => h('option', { value: x }, x || 'выберите')))];
const val = (id) => document.getElementById(id).value.trim();

// ---------- интервью ----------
function interviewForm() {
  const error = h('p', { class: 'error', role: 'alert' });
  const add = () => {
    const row = { date: now(), who: val('i-who'), side: val('i-side'), how: val('i-how'), quote: val('i-quote'), seen: val('i-seen'), yes: val('i-yes'), no: val('i-no'), change: val('i-change') };
    if (!row.who || !row.quote || !row.how || !row.side) { error.textContent = 'Заполните, кто это, как говорили и дословную цитату.'; return; }
    data.interviews.push(row); save(); render();
  };
  return h('section', { class: 'panel' }, h('h2', {}, 'Новое интервью'),
    options('i-side', 'Сторона', ['', 'школьник', 'вторая сторона: педагог, колледж, работодатель, акимат']),
    field('i-who', 'Возрастная группа и роль, без имени', { placeholder: 'например, 16–17 лет, 11 класс, школа в Балхаше' }),
    options('i-how', 'Как говорили', ['', 'лично', 'звонок', 'чат']),
    area('i-quote', 'Главное, дословно'), area('i-seen', 'Что заметили сами: паузы, эмоции, что показал на телефоне'),
    field('i-yes', 'Какие гипотезы подтвердились (номера из docs/ЖУРНАЛЫ.md)'), field('i-no', 'Какие гипотезы не подтвердились'), area('i-change', 'Что изменили в продукте (можно дописать позже)'),
    error, btn('Сохранить интервью', add, 'primary'));
}

// ---------- тест с секундомером ----------
function taskBlock(task, record) {
  let started = 0;
  let timer = 0;
  const time = h('strong', { class: 'code' }, '0 с');
  const toggle = btn('Старт', () => {
    if (!started) {
      started = Date.now();
      toggle.textContent = 'Стоп';
      timer = setInterval(() => { time.textContent = `${Math.round((Date.now() - started) / 1000)} с`; }, 500);
      return;
    }
    clearInterval(timer);
    record.sec = Math.max(1, Math.round((Date.now() - started) / 1000));
    time.textContent = `${record.sec} с`;
    started = 0;
    toggle.textContent = 'Заново';
  });
  return h('div', { class: 'item' }, h('h3', {}, task.name), h('p', {}, task.text), h('div', { class: 'row' }, toggle, time),
    h('fieldset', {}, h('legend', {}, 'Справился?'), RESULTS.map((r) => h('label', { class: 'choice' },
      h('input', { type: 'radio', name: `r-${task.id}`, onchange: () => { record.ok = r; } }), h('span', {}, r)))),
    h('label', { for: `h-${task.id}` }, 'Насколько трудно было (спросите участника)'),
    h('select', { id: `h-${task.id}`, onchange: (e) => { record.hard = e.target.value; } }, ['', '1, очень легко', '2', '3', '4', '5, очень трудно'].map((x) => h('option', { value: x }, x || 'не спросили'))),
    h('label', { for: `n-${task.id}` }, 'Что мешало'),
    h('input', { id: `n-${task.id}`, type: 'text', oninput: (e) => { record.note = e.target.value.trim(); } }));
}

function testForm() {
  const records = Object.fromEntries(TASKS.map((x) => [x.id, { ok: null, sec: null, hard: '', note: '' }]));
  const scores = Array(10).fill(null);
  const error = h('p', { class: 'error', role: 'alert' });
  const add = () => {
    const missing = TASKS.filter((x) => !records[x.id].ok || !records[x.id].sec).map((x) => x.name);
    const round = val('t-round');
    // Во втором раунде замер «до» уже не нужен: человек знает BAĞDAR.
    const needed = round === '2' ? missing.filter((x) => x !== TASKS[0].name) : missing;
    if (!val('t-who')) { error.textContent = 'Укажите возраст и роль.'; return; }
    if (needed.length) { error.textContent = `Нет времени или результата: ${needed.join(', ')}.`; return; }
    if (scores.some((x) => x === null)) { error.textContent = 'Ответьте на все 10 вопросов SUS.'; return; }
    data.tests.push({ date: now(), round, who: val('t-who'), device: val('t-device'), tasks: records, sus: sus(scores) });
    save(); render();
  };
  return h('section', { class: 'panel' }, h('h2', {}, 'Новый тест'),
    h('p', {}, 'Скажите: «Проверяем сайт, а не тебя. Можно остановиться в любой момент». Не подсказывайте. Если подсказали, отметьте это.'),
    options('t-round', 'Раунд', ['1', '2']), field('t-who', 'Возраст и роль, без имени'), field('t-device', 'Телефон и интернет', { placeholder: 'например, Redmi 9A, мобильный интернет' }),
    TASKS.map((x) => taskBlock(x, records[x.id])),
    h('h3', {}, 'SUS: 1 — совсем не согласен, 5 — полностью согласен'),
    SUS.map(([ru, kk], i) => h('div', { class: 'item' }, h('label', { for: `sus-${i}` }, `${i + 1}. ${ru} / ${kk}`),
      h('select', { id: `sus-${i}`, onchange: (e) => { scores[i] = e.target.value ? Number(e.target.value) : null; } },
        ['', 1, 2, 3, 4, 5].map((x) => h('option', { value: x }, x || 'выберите'))))),
    error, btn('Сохранить тест', add, 'primary'));
}

// ---------- итоги и выгрузка ----------
const clean = (s) => String(s || '—').replace(/\|/g, '/').replace(/\s+/g, ' ');

function summary(round) {
  const tests = data.tests.filter((x) => x.round === round);
  const lines = TASKS.map((task) => {
    const rows = tests.map((x) => x.tasks[task.id]).filter((r) => r?.ok && r.sec);
    const done = rows.filter((r) => r.ok === 'да');
    // Для поиска пробы в зачёт идёт только успех без подсказки за 5 минут.
    const ok = task.id === 't0' || task.id === 't1' ? done.filter((r) => r.sec <= 300) : done;
    return rows.length ? `| ${task.name} | ${ok.length} из ${rows.length} | ${median(rows.map((r) => r.sec))} с |` : null;
  }).filter(Boolean);
  const scores = tests.map((x) => x.sus);
  const mean = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '—';
  return { count: tests.length, lines, mean };
}

function markdown() {
  const out = ['# Журнал интервью', '', '| Участник | Дата | Кто | Сторона | Как | Главное, дословно | Что заметили | Гипотезы «да» | Гипотезы «нет» | Что изменили |', '|---|---|---|---|---|---|---|---|---|---|',
    ...data.interviews.map((x, i) => `| И${i + 1} | ${x.date} | ${clean(x.who)} | ${clean(x.side)} | ${x.how} | «${clean(x.quote)}» | ${clean(x.seen)} | ${clean(x.yes)} | ${clean(x.no)} | ${clean(x.change)} |`),
    '', '# Журнал тестирования', '', '| Участник | Раунд | Дата | Кто | Телефон | Задача | Справился | Время, с | Трудность, 1–5 | Что мешало |', '|---|---|---|---|---|---|---|---|---|---|'];
  data.tests.forEach((x, i) => TASKS.forEach((task) => {
    const r = x.tasks[task.id];
    if (r?.ok && r.sec) out.push(`| У${i + 1} | ${x.round} | ${x.date} | ${clean(x.who)} | ${clean(x.device)} | ${task.name} | ${r.ok} | ${r.sec} | ${clean(r.hard)} | ${clean(r.note)} |`);
  }));
  for (const round of ['1', '2']) {
    const s = summary(round);
    if (s.count) out.push('', `## Итоги, раунд ${round}. Участников: ${s.count}`, '', '| Задача | Успех без подсказки | Медиана времени |', '|---|---|---|', ...s.lines, '', `Средний SUS: ${s.mean}`);
  }
  return out.join('\n');
}

function render() {
  const status = h('span', { class: 'status', role: 'status' });
  const students = data.interviews.filter((x) => x.side === 'школьник').length;
  const output = h('textarea', { id: 'out', rows: 12, readonly: true, value: markdown() });
  const wipe = () => {
    if (!confirm('Удалить весь журнал из этого браузера? Сначала скопируйте его.')) return;
    data = { interviews: [], tests: [] }; save(); render();
  };
  main.replaceChildren(
    h('h1', {}, 'Журнал исследования'),
    h('p', {}, 'Записывайте только настоящие разговоры и тесты. За придуманные интервью по правилам хакатона дисквалифицируют.'),
    h('ul', {},
      h('li', {}, `Интервью со школьниками: ${students} из 3`),
      h('li', {}, `Вторая сторона: ${data.interviews.length - students} из 1`),
      h('li', {}, `Тесты, раунд 1: ${summary('1').count} из 3`),
      h('li', {}, `Тесты, раунд 2 после исправлений: ${summary('2').count}`)),
    interviewForm(), testForm(),
    h('h2', {}, h('label', { for: 'out' }, 'Готовый журнал')), h('p', {}, 'Скопируйте и вставьте в docs/ЖУРНАЛЫ.md.'), output,
    h('div', { class: 'row' }, btn('Скопировать журнал', async () => {
      if (await copyText(output.value)) status.textContent = 'Скопировано'; else output.select();
    }, 'primary'), btn('Удалить журнал', wipe)), status);
  scrollTo(0, 0);
}
render();
