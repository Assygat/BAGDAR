// Запуск: npm test (нужен только Node 20+, ничего устанавливать не надо)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECTIONS, ORGS, directionById } from '../data/directions.js';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { PATHS, ROWS, GROUPS, SIDES, RETURN, countUnknown, countSourced } from '../data/paths.js';
import { SCHOOLS } from '../data/schools.js';
import { SOURCES } from '../data/sources.js';
import { LADDERS, STORIES, growthOf } from '../data/growth.js';
import * as grow from '../src/grow.js';
import { CAREERS, careerById } from '../data/careers.js';
import { QUESTIONS, TYPES, PRIORITIES, VALUES, PAIRS, CHAPTERS } from '../data/compass.js';
import { INDICATORS, OPPORTUNITIES, PLACES } from '../data/city.js';
import { SCENARIOS, TOTALS, YEARS, SECTORS, SIGNALS } from '../data/forecast.js';
import { compassResult, scoreCareer, typeScores, firstEmpty, similar, styleNotes, checkQuick, MAX } from '../src/match.js';
import { PARTNERS, PASSPORTS, STAGES, STATES, isConfirmed, partnerFor, taskState } from '../data/practice.js';
import * as route from '../src/journey.js';
import { addGoal, shiftGoal, editGoal, toggleGoal, removeGoal, moveGoal, progress, cleanPlan, PLAN_MAX } from '../src/plan.js';
import { suggestions, replyGoal } from '../src/suggest.js';
import { words, setLang } from '../src/i18n.js';
import { report } from '../tools/sources.mjs';
import { files as siteFiles, saved, version } from '../tools/version.mjs';
import * as home from '../src/views/home.js';
import * as about from '../src/views/about.js';
import * as compass from '../src/views/compass.js';
import * as careers from '../src/views/careers.js';
import * as city from '../src/views/city.js';
import * as compare from '../src/views/compare.js';
import * as future from '../src/views/future.js';
import * as plan from '../src/views/plan.js';
import * as task from '../src/views/task.js';
import * as tryView from '../src/views/try.js';
import * as parts from '../src/parts.js';
import { pack, readAnswer, readReply, readReceipt, newCode, newNonce } from '../src/codec.js';
import { acceptReply, acceptReceipt } from '../src/store.js';
import { allKeys } from '../src/i18n.js';
import { hasContact } from '../src/ui.js';
import { sus, median } from '../src/stats.js';

const answer = { v: 1, c: 'KTR-482', n: 'abcdefgh23', t: 'auto', q: '2', a: 'Сначала проверю провод және қосылысты' };
const reply = { v: 1, c: 'KTR-482', n: 'abcdefgh23', r: [1, 0, 1], m: 'Жақсы! Хорошо рассуждаешь.', w: 'учитель физики', i: 'talk' };

// Собираем все объекты { ru, kk } из данных, чтобы проверить перевод.
function texts(value, path = '', found = []) {
  if (value && typeof value === 'object') {
    if ('ru' in value || 'kk' in value) found.push([path, value]);
    else for (const [k, v] of Object.entries(value)) texts(v, `${path}.${k}`, found);
  }
  return found;
}

test('каждый текст есть на русском и казахском', () => {
  const cells = PATHS.flatMap((p) => DIRECTIONS.map((d) => p.cells(d.id)));
  const all = [...texts(DIRECTIONS), ...texts(SCHOOLS), ...texts(ROWS), ...texts(QUESTIONS), ...texts(cells), ...allKeys(),
    ...texts([CAREERS, TYPES, PRIORITIES, INDICATORS, OPPORTUNITIES, SCENARIOS, SECTORS, SIGNALS, plan.IDEAS, VALUES, PAIRS, CHAPTERS, SIDES, RETURN, GROUPS, STAGES, PASSPORTS, home.TABS, about.CREDITS, STORIES, LADDERS]),
    ...texts([compass.W, careers.W, city.W, compare.W, future.W, plan.W, parts.W, home.W, about.W, task.W, tryView.W, route.W, grow.W])];
  for (const [path, v] of all) assert.ok(v.ru?.trim() && v.kk?.trim(), `нет перевода: ${path}`);
});

test('у каждой цифры есть источник', () => {
  for (const d of DIRECTIONS) {
    for (const f of d.facts) assert.ok(SOURCES[f.src], `${d.id}: ${f.src}`);
    if (/\d/.test(d.limit.ru)) assert.ok(SOURCES[d.limitSrc], `${d.id}: ограничение без источника`);
    for (const p of PATHS) {
      for (const [row, cell] of Object.entries(p.cells(d.id))) {
        if (cell?.src) assert.ok(SOURCES[cell.src], `${p.id}.${row}`);
        else if (cell) assert.doesNotMatch(cell.text.ru, /\d/, `${p.id}.${row}: цифра без источника`);
      }
    }
  }
});

test('все пути сравниваются по одинаковым строкам, пробелы считаются', () => {
  const ids = ROWS.map((r) => r.id).sort();
  for (const p of PATHS) for (const d of DIRECTIONS) assert.deepEqual(Object.keys(p.cells(d.id)).sort(), ids);
  assert.equal(countUnknown('balkhash', 'auto'), 4);
  assert.equal(countUnknown('karaganda', 'med'), 5);
  assert.equal(countSourced('balkhash', 'auto'), 6); // наши советы за источник не считаем
  for (const r of ROWS) assert.ok(GROUPS.some((g) => g.id === r.g), r.id);
});

test('в графике профпроб 16 школ и нет повторов', () => {
  assert.equal(SCHOOLS.length, 16);
  assert.equal(new Set(SCHOOLS.map((s) => s.id)).size, 16);
});

// Ответы Компаса для проверок: все занятия оценены одинаково, отдельные можно поменять.
const pick = (level, extra = {}) => ({ ...Object.fromEntries(QUESTIONS.filter((q) => q.kind === 'scale').map((q) => [q.id, level])),
  env: [], subjects: [], skills: [], prior: [], values: [], style: PAIRS.map(() => 0), place: 'unsure', study: 'unsure', ...extra });
const both = (type) => Object.fromEntries(QUESTIONS.filter((q) => q.type === type).map((q) => [q.id, 3]));

test('Компас: каждый тип измеряют два вопроса, у каждого вопроса есть объяснение', () => {
  TYPES.forEach((_, i) => assert.equal(QUESTIONS.filter((q) => q.type === i).length, 2));
  for (const q of QUESTIONS) assert.ok(q.why.ru && q.why.kk, q.id);
  assert.equal(QUESTIONS.length, 20);
  for (const c of CHAPTERS) assert.ok(QUESTIONS.some((q) => q.ch === c.id), c.id);
});

test('Компас: сильный интерес приводит к профессиям этого типа', () => {
  const first = (type) => compassResult(pick(0, both(type))).top.map((r) => r.career.id);
  assert.ok(first(0).includes('welder'));
  assert.ok(first(1).includes('programmer'));
  assert.equal(first(2)[0], 'designer');
  assert.ok(first(3).includes('teacher') && first(3).includes('nurse'));
  assert.ok(first(4).includes('guide'));
  assert.equal(first(5)[0], 'accountant');
});

test('Компас: баллы не выходят за 100 и складываются из частей', () => {
  for (const level of [0, 1, 2, 3]) {
    for (const c of CAREERS) {
      const r = scoreCareer(c, pick(level, { env: c.env, subjects: c.subjects, skills: c.skills }));
      assert.equal(r.total, Object.values(r.points).reduce((a, b) => a + b, 0));
      for (const [k, v] of Object.entries(r.points)) assert.ok(v >= 0 && v <= MAX[k], `${c.id} ${k} ${v}`);
      if (level === 3) assert.equal(r.total, 100);
    }
  }
  assert.ok(compassResult(pick(0)).ranked.every((r) => r.total === 0));
});

test('Компас: город, приоритеты и срок учёбы не меняют баллы', () => {
  const base = compassResult(pick(2, both(0))).ranked.map((r) => [r.career.id, r.total]);
  for (const place of ['balkhash', 'kz', 'abroad']) {
    assert.deepEqual(compassResult(pick(2, { ...both(0), place, study: 'college', prior: ['near', 'world'], values: ['salary'], style: PAIRS.map(() => 1) })).ranked.map((r) => [r.career.id, r.total]), base);
  }
});

test('Компас: ровный и слабый профиль замечаем, до каждой профессии можно дойти', () => {
  assert.ok(compassResult(pick(3)).flat);
  assert.ok(compassResult(pick(0)).weak);
  assert.equal(compassResult(pick(0, both(2))).flat, false);
  for (const c of CAREERS) {
    const main = c.onet.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(([, i]) => i);
    const r = compassResult(pick(0, { ...both(main[0]), ...both(main[1]), env: c.env, subjects: c.subjects, skills: c.skills }));
    assert.ok(r.top.some((x) => x.career === c), c.id);
  }
});

test('Компас: пропущенный или испорченный ответ находим', () => {
  assert.equal(firstEmpty({}), 0);
  assert.equal(firstEmpty(pick(1)), -1);
  assert.equal(firstEmpty(pick(1, { a5: 9 })), 4);
  assert.equal(firstEmpty(pick(1, { env: ['shop', 'desk', 'people'] })), 14); // можно только два
  assert.equal(firstEmpty(pick(1, { style: [1, 0] })), 15); // ответ нужен в каждой паре
  assert.equal(firstEmpty(pick(1, { place: 'moon' })), 18);
  assert.deepEqual(typeScores({}), [0, 0, 0, 0, 0, 0]);
});

test('Компас: рабочий стиль даёт подсказки и не спорит с нейтральным ответом', () => {
  for (const c of CAREERS) {
    const left = styleNotes(c, PAIRS.map(() => -1)), right = styleNotes(c, PAIRS.map(() => 1));
    assert.equal(left.fits.length, right.clashes.length, c.id); // что подходит одному краю, не подходит другому
    assert.deepEqual(styleNotes(c, PAIRS.map(() => 0)), { fits: [], clashes: [] });
  }
});

test('профессии рядом: отличия посчитаны, победителя нет', () => {
  setLang('ru');
  const lines = careers.differences([careerById('nurse'), careerById('programmer')]);
  assert.ok(lines.length >= 2 && lines.some((x) => x.includes('колледж') && x.includes('университет')));
  assert.ok(lines.every((x) => !/лучш|хуже/i.test(x)));
});

test('план: подсказки приходят из разделов и не повторяются', () => {
  const empty = { compass: { answers: {} }, plan: [], attempts: [], requests: [], compare: {}, vs: [], school: '' };
  assert.equal(suggestions(empty)[0].link, '#/compass');
  const full = { ...empty, compass: { answers: pick(2, { ...both(0), values: ['salary'], place: 'abroad' }), day: '2026-12-13' }, compare: { a: 'balkhash', b: 'germany', dir: 'auto' }, vs: ['nurse', 'doctor'], school: 's1', attempts: [{ c: 'KTR-482', t: 'med', status: 'ready' }] };
  const list = suggestions(full);
  assert.deepEqual([...new Set(list.map((x) => x.from))].sort(), ['careers', 'city', 'compare', 'compass', 'try']);
  assert.equal(new Set(list.map((x) => x.key)).size, list.length);
  for (const x of list) assert.ok(x.text.ru.trim() && x.text.kk.trim() && x.link.startsWith('#/') && !/undefined/.test(x.text.ru + x.text.kk + x.link), x.key);
  const taken = list.reduce((p, x) => addGoal(p, { ...x, text: x.text.ru, day: '2026-12-13' }), []);
  assert.deepEqual(suggestions({ ...full, plan: taken }), []);
});

test('без интернета: каждый файл из списка сохранения существует, все экраны в нём есть', () => {
  const files = siteFiles();
  for (const f of files) assert.ok(f === './' || existsSync(f), f);
  for (const v of ['home', 'compass', 'careers', 'city', 'compare', 'future', 'plan', 'try', 'task', 'about']) assert.ok(files.includes(`src/views/${v}.js`), v);
  for (const dir of ['src', 'data']) for (const f of readdirSync(dir).filter((x) => x.endsWith('.js') && !['research.js', 'stats.js'].includes(x))) assert.ok(files.includes(`${dir}/${f}`), f);
});

test('без интернета: номер версии совпадает с файлами сайта (если нет, запустите npm run version)', () => {
  assert.equal(saved(), version());
});

test('реестр источников совпадает с данными сайта (если нет, запустите npm run sources)', () => {
  assert.equal(readFileSync('docs/ИСТОЧНИКИ.md', 'utf8').replace(/\r\n/g, '\n'), report());
  assert.ok(!/undefined|null|NaN/.test(report()));
});

test('профессии: поля заполнены, ссылки на источники настоящие', () => {
  const options = (id) => QUESTIONS.find((q) => q.id === id).options.map(([v]) => v);
  assert.equal(new Set(CAREERS.map((c) => c.id)).size, 16);
  for (const c of CAREERS) {
    assert.equal(c.onet.length, 6);
    assert.ok(c.onet.every((x) => x >= 1 && x <= 7));
    for (const k of ['env', 'subjects', 'skills']) assert.ok(c[k].every((x) => options(k).includes(x)), `${c.id} ${k}`);
    for (const src of [c.study.src, c.city.src]) if (src) assert.ok(SOURCES[src], src);
    for (const t of [c.study, c.city]) if (/\d/.test(t.text.ru)) assert.ok(t.src, `${c.id}: цифра без источника`);
    if (c.region) { const [base, opt, pes] = c.region.n; assert.ok(pes < base && base < opt, c.id); }
    assert.equal(similar(c).length, 3);
  }
});

test('профессии: поиск работает на двух языках, пустой результат возможен', () => {
  const ids = (f) => careers.findCareers(f).map((c) => c.id);
  assert.deepEqual(ids({ q: 'сварка' }), ['welder']);
  assert.deepEqual(ids({ q: 'дәнекерлеу' }), ['welder']);
  assert.equal(ids({}).length, 16);
  assert.ok(ids({ study: 'here' }).every((id) => careerById(id).study.here));
  assert.deepEqual(ids({ dir: 'other' }), ['designer', 'accountant']);
  assert.deepEqual(ids({ q: 'космонавт' }), []);
});

test('город: у показателей есть период и источник, фильтры складываются', () => {
  for (const x of INDICATORS) assert.ok(SOURCES[x.src] && x.period.ru && x.means.ru, x.id);
  for (const o of OPPORTUNITIES) {
    if (o.src) assert.ok(SOURCES[o.src], o.id);
    if (o.level === 'verified') assert.ok(o.src || o.href, `${o.id}: подтверждённое без источника`);
  }
  assert.ok(city.findOpportunities({ type: 'study', dir: 'med' }).every((o) => o.type === 'study' && o.dirs.includes('med')));
  assert.equal(city.findOpportunities({ type: 'future', level: 'verified' }).length, 0);
  const level = (id) => OPPORTUNITIES.find((o) => o.id === id).level;
  assert.equal(level('npp'), 'plan'); // станция только строится, это не рабочие места
  assert.equal(level('mentors'), 'idea'); // наше предложение, его никто не подтвердил
  assert.equal(level('workshops'), 'own');
  for (const o of OPPORTUNITIES) assert.ok(city.W[o.level], o.level);
});

test('куда расти: у каждой истории есть ступени и источник, пробелы не прячем', () => {
  for (const s of [...STORIES, ...Object.values(LADDERS)]) assert.ok(SOURCES[s.src] && s.steps.length >= 2, s.id || s.src);
  for (const s of STORIES) assert.ok(DIRECTIONS.some((d) => d.id === s.dir), s.id);
  assert.ok(STORIES.some((s) => s.away) && STORIES.some((s) => !s.away)); // показываем и отъезд с возвращением, и учёбу дома
  assert.deepEqual(growthOf('service'), { stories: [], ladder: null }); // здесь сайт пишет «не нашли»
});

test('город: расстояние до Улькена и место на карте пересчитаны по координатам', () => {
  const { balkhash: a, ulken: b } = PLACES;
  const rad = Math.PI / 180;
  const cos = Math.sin(a.lat * rad) * Math.sin(b.lat * rad) + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.cos((a.lon - b.lon) * rad);
  const km = 6371 * Math.acos(cos);
  assert.ok(km > 190 && km < 200, String(km));
  assert.ok(Math.abs((b.lon - 73.4231) / 5.8355 * 1000 - b.x) < 3);
});

test('прогноз: суммы по годам и отраслям сходятся с итогом области', () => {
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  const near = (n) => assert.ok(Math.abs(n - TOTALS.region.base) <= 20, String(n)); // округление в таблицах
  near(sum(YEARS.map(([, n]) => n)));
  near(sum(SECTORS.map((s) => s.n)));
  near(TOTALS.region.fresh + TOTALS.region.replace);
  for (const id of [...SECTORS, ...SIGNALS].flatMap((s) => s.careers)) assert.ok(careerById(id), id);
  for (const s of SIGNALS) if (s.kind !== 'reading') assert.ok(SOURCES[s.src], s.title.ru);
});

test('прогноз: вывод «люди нужны при любом сценарии» следует из цифр', () => {
  const gap = (id) => future.drop(careerById(id).region.n);
  for (const steady of ['nurse', 'teacher', 'kindergarten']) for (const shaky of ['welder', 'finisher']) assert.ok(gap(steady) < gap(shaky));
});

test('сравнение: приоритеты поднимают строки, ничего не теряется', () => {
  const rows = compare.orderRows(['money']);
  assert.deepEqual(rows.filter((r) => r.hot).map((r) => r.id), ['money', 'live', 'help']);
  assert.ok(rows.slice(0, 3).every((r) => r.hot));
  assert.equal(rows.length, ROWS.length);
  assert.ok(compare.orderRows([]).every((r) => !r.hot));
  for (const p of PRIORITIES) assert.ok(p.rows.every((id) => ROWS.some((r) => r.id === id)), p.id);
});

test('план: цель добавляется один раз, меняется и удаляется', () => {
  const goal = { key: 'k', term: 'short', text: ' Спросить ', day: '2026-12-13' };
  const one = addGoal([], goal);
  assert.equal(one[0].text, 'Спросить');
  assert.equal(addGoal(one, goal), one);
  assert.deepEqual(addGoal([], { ...goal, text: '  ' }), []);
  assert.deepEqual(addGoal([], { ...goal, term: 'never' }), []);
  assert.equal(moveGoal(editGoal(one, 'k', 'Сходить'), 'k', 'long')[0].term, 'long');
  assert.equal(editGoal(one, 'k', ' ')[0].text, 'Спросить');
  assert.deepEqual(progress(toggleGoal(one, 'k')), { done: 1, all: 1 });
  assert.deepEqual(removeGoal(one, 'k'), []);
  let many = []; for (let i = 0; i < 80; i++) many = addGoal(many, { ...goal, key: String(i) });
  assert.equal(many.length, PLAN_MAX);
  assert.deepEqual(cleanPlan([null, { key: 1 }, { key: 'a', text: 'x', term: 'zzz' }, ...one]), one);
  assert.deepEqual(cleanPlan('мусор'), []);
});

test('надписи: неизвестный ключ падает сразу, подстановка работает', () => {
  setLang('ru');
  const w = words({ a: { ru: 'Вопрос {n}', kk: '{n}-сұрақ' } });
  assert.equal(w('a', { n: 3 }), 'Вопрос 3');
  assert.throws(() => w('b'));
});

test('ответы задач пересчитаны независимо', () => {
  const quick = (id) => directionById(id).task.quick;
  assert.ok(checkQuick(quick('energy'), ((2000 + 1500 + 200) / 220).toFixed(2)));
  assert.ok(checkQuick(quick('metal'), ((1000 * 0.01 * 0.85) / 0.25).toFixed(2)));
  const area = 2 * (8 + 6) * 3 - 3 * 2 * 1.5 - 0.9 * 2;
  assert.ok(checkQuick(quick('build'), String(Math.ceil((area * 2 * 0.15) / 10))));
});

test('короткий ответ: запятая подходит, пустое и текст нет', () => {
  const q = directionById('energy').task.quick;
  assert.ok(checkQuick(q, ' 16,8 '));
  for (const bad of ['', ' ', 'abc', '16,8 А', null, undefined, '25']) assert.equal(checkQuick(q, bad), false);
  assert.equal(checkQuick(directionById('med').task.quick, ''), false);
});

test('ответ и отзыв проходят через ссылку без потерь', () => {
  assert.deepEqual(readAnswer(pack(answer)), answer);
  assert.deepEqual(readReply(pack(reply)), { ...reply, h: 0 });
  assert.equal(readReply(pack({ ...reply, h: 1 })).h, 1); // отметка «ответили с этого же телефона» не теряется
});

test('испорченные ссылки отклоняются', () => {
  for (const bad of ['', '%%%', pack(answer).slice(0, -9), pack(null), pack([]), pack({ ...answer, t: 'nope' }),
    pack({ ...answer, t: '__proto__' }), pack({ ...answer, a: 'x'.repeat(601) }), pack({ ...answer, c: '<b>' })]) {
    assert.equal(readAnswer(bad), null);
  }
  for (const bad of [{ i: 'money' }, { r: [1] }, { r: [2, 0, 0] }, { m: ' ' }, { w: 5 }]) {
    assert.equal(readReply(pack({ ...reply, ...bad })), null);
  }
});

test('отзыв с чужой секретной меткой не принимается', () => {
  const mine = { ...answer, status: 'sent' };
  assert.equal(acceptReply(mine, { ...reply, n: 'zzzzzzzzzz' }), null);
  assert.equal(acceptReply(null, reply), null);
  assert.equal(acceptReply(mine, reply).status, 'reviewed');
});

test('получение подтверждает только ссылка взрослого, отзыв она не затирает', () => {
  const mine = { ...answer, status: 'sent' }, got = { v: 1, g: 1, c: answer.c, n: answer.n, h: 0 };
  assert.equal(acceptReceipt(mine, readReceipt(pack(got))).status, 'got');
  assert.equal(acceptReceipt(mine, { ...got, n: 'zzzzzzzzzz' }), null);
  assert.equal(acceptReceipt(null, got), null);
  assert.equal(acceptReceipt({ ...mine, status: 'reviewed' }, got).status, 'reviewed');
  for (const bad of ['', '%%%', pack(reply), pack(answer), pack({ ...got, c: 1 })]) assert.equal(readReceipt(bad), null);
});

test('статус задачи следует из того, что было на самом деле', () => {
  const st = (patch) => taskState({ attempts: [], drafts: {}, ...patch }, 'auto');
  assert.equal(st({}), 'free');
  assert.equal(st({ drafts: { auto: { q: '', a: 'пишу' } } }), 'work');
  assert.equal(st({ attempts: [{ t: 'auto', status: 'ready' }] }), 'work'); // готово, но не отправлено
  for (const s of ['sent', 'got', 'reviewed']) { assert.equal(st({ attempts: [{ t: 'auto', status: s }] }), s); assert.ok(STATES.includes(s)); }
  assert.equal(st({ attempts: [{ t: 'med', status: 'reviewed' }] }), 'free');
});

test('никого не называем партнёром без должности и даты согласия', () => {
  assert.equal(isConfirmed({ stage: 'confirmed' }), false);
  assert.equal(isConfirmed({ stage: 'confirmed', date: '2026-12-15' }), false);
  assert.equal(isConfirmed({ stage: 'confirmed', date: '2026-12-15', role: { ru: 'мастер', kk: 'шебер' } }), true);
  for (const p of PARTNERS) assert.ok(ORGS[p.org] && STAGES[p.stage] && p.dirs.every(directionById), p.org);
  for (const d of DIRECTIONS) assert.ok(PASSPORTS[d.id], d.id);
  assert.equal(partnerFor('teach'), null);
});

test('маршрут: профессия ведёт через город, сравнение и практику', () => {
  const none = { compass: { answers: {} }, compare: {}, attempts: [], plan: [] };
  assert.ok(route.stops(none).every((s) => !s.done));
  const on = Object.fromEntries(route.stops({ ...none, focus: 'nurse', seenCity: true, attempts: [{ status: 'ready' }] }).map((s) => [s.id, s]));
  assert.equal(on.city.href, '#/city/industries/med');
  assert.equal(on.compare.href, '#/compare/med');
  assert.equal(on.try.href, '#/task/med');
  assert.ok(on.careers.done && on.city.done);
  assert.equal(on.try.done, false); // готовый, но не отправленный ответ практикой не считаем
  assert.equal(route.stops({ ...none, focus: 'designer' })[4].href, '#/try'); // у дизайнера нет своей задачи
});

test('план: порядок внутри срока меняется, чужие сроки не трогаем', () => {
  const plan = [['a', 'short'], ['x', 'long'], ['b', 'short'], ['c', 'short']].map(([key, term]) => ({ key, term, text: key }));
  const keys = (p) => p.filter((g) => g.term === 'short').map((g) => g.key).join('');
  assert.equal(keys(shiftGoal(plan, 'b', -1)), 'bac');
  assert.equal(keys(shiftGoal(plan, 'b', 1)), 'acb');
  assert.equal(shiftGoal(plan, 'a', -1), plan);
  assert.equal(shiftGoal(plan, 'нет', 1), plan);
  assert.equal(shiftGoal(plan, 'c', -1).find((g) => g.term === 'long').key, 'x');
});

test('отзыв превращается в следующий шаг плана', () => {
  for (const i of ['none', 'talk', 'visit', 'again']) {
    const g = replyGoal({ c: 'KTR-482', t: 'auto', reply: { i } });
    assert.ok(g.text.ru && g.text.kk && !/\{|undefined/.test(g.text.ru + g.text.kk), i);
    assert.equal(g.link, i === 'again' ? '#/task/auto' : '#/my');
  }
  const state = { focus: 'nurse', compass: { answers: {} }, plan: [], requests: [], compare: {}, vs: [], school: '', attempts: [{ c: 'KTR-482', t: 'med', status: 'reviewed', reply: { i: 'again' } }] };
  const list = suggestions(state);
  assert.equal(list[0].key, 'reply-KTR-482');
  assert.ok(list.some((x) => x.key === 'ask-nurse') && list.some((x) => x.key === 'city-medcol'));
  assert.equal(new Set(list.map((x) => x.key)).size, list.length);
  for (const x of list) assert.ok(plan.W[`f_${x.from}`], x.from);
});

test('код и метка проходят собственную проверку', () => {
  for (let i = 0; i < 200; i++) assert.ok(readAnswer(pack({ ...answer, c: newCode(), n: newNonce() })));
});

test('телефон и почта в ответе распознаются, обычные числа нет', () => {
  assert.ok(hasContact('звоните +7 701 123 45 67'));
  assert.ok(hasContact('пишите a@b.kz'));
  assert.equal(hasContact('Датчики 22,1 и 22,3 рядом, а третий 39,8. Ток 16,8 А'), false);
});

test('SUS и медиана считаются правильно', () => {
  assert.equal(sus([5, 1, 5, 1, 5, 1, 5, 1, 5, 1]), 100);
  assert.equal(sus([3, 3, 3, 3, 3, 3, 3, 3, 3, 3]), 50);
  assert.equal(sus([1, 5, 1, 5, 1, 5, 1, 5, 1, 5]), 0);
  assert.equal(sus([5, 1]), null);
  assert.equal(median([30, 10, 20]), 20);
  assert.equal(median([10, 20]), 15);
  assert.equal(median([]), null);
});

test('каждая общая функция, которую вызывает страница, подключена', () => {
  const files = ['src', 'src/views'].flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.js')).map((f) => `${d}/${f}`));
  const body = Object.fromEntries(files.map((f) => [f, readFileSync(f, 'utf8')]));
  const shared = new Set(Object.values(body).flatMap((s) => [...s.matchAll(/^export (?:const|function|async function) ([\w$]+)/gm)].map((m) => m[1])));
  for (const [f, s] of Object.entries(body)) for (const n of shared) {
    const used = new RegExp(`(?<![\\w$.'"-])${n}\\(`).test(s);
    const known = new RegExp(`(import [^;]*\\b${n}\\b|(const|let|function) ([^;=]*[ ,{[])?${n}\\b|[(,{ ]${n}[,)}:]? ?[^;\\n]*=>)`).test(s);
    assert.ok(!used || known, `${f}: ${n} не подключена`);
  }
});
