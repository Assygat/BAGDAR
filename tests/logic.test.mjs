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
import { addGoal, shiftGoal, editGoal, toggleGoal, removeGoal, moveGoal, progress, cleanPlan, planCsv, PLAN_MAX } from '../src/plan.js';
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
import * as findView from '../src/views/find.js';
import * as aiView from '../src/views/ai.js';
import * as storyView from '../src/views/story.js';
import { answer as askBagdar, matchSchool, matchCollege, fixTypos, contextFor, searchWords, ASK_MAX } from '../src/assistant.js';
import { QUESTIONS as ASKED } from './assistant-questions.mjs';
import { findAll, terms, NEAR } from '../src/find.js';
import * as parts from '../src/parts.js';
import { pack, readAnswer, readReply, readReceipt, readStory, STORY, newCode, newNonce } from '../src/codec.js';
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
    ...texts([compass.W, careers.W, city.W, compare.W, future.W, plan.W, parts.W, home.W, about.W, task.W, tryView.W, route.W, grow.W, findView.W, aiView.W, storyView.W, storyView.EXAMPLES])];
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
  for (const v of ['home', 'compass', 'careers', 'city', 'compare', 'future', 'plan', 'try', 'task', 'about', 'find', 'ai', 'story']) assert.ok(files.includes(`src/views/${v}.js`), v);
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
  assert.ok(hasContact('звоните +7 700 000 00 00'));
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

test('план для Excel: сроки по порядку, кавычки и формулы не ломают таблицу', () => {
  const plan = [{ key: 'a', term: 'long', text: 'После школы', day: '2026-12-16', done: false },
    { key: 'b', term: 'short', text: 'Спросить "мастера"; потом решить', day: '2026-12-15', done: true },
    { key: 'c', term: 'short', text: '=HYPERLINK("x")', day: '', done: false }];
  const csv = planCsv(plan, ['Срок', 'Цель', 'Сделано', 'Добавлено'], (t) => t.toUpperCase());
  assert.ok(csv.startsWith('\uFEFF"Срок";"Цель"'));
  const rows = csv.slice(1).split('\r\n');
  assert.equal(rows.length, 4);
  assert.equal(rows[1], '"SHORT";"Спросить ""мастера""; потом решить";"✓";"2026-12-15"');
  assert.equal(rows[2], '"SHORT";"\'=HYPERLINK(""x"")";"";""');
  assert.ok(rows[3].startsWith('"LONG";"После школы"'));
  assert.equal(planCsv([], ['a'], String), '\uFEFF"a"');
});

test('поиск: находит профессию на двух языках, учёбу в городе и задачу, чужое не выдумывает', () => {
  const ids = (list) => list.map((x) => x.id);
  const welder = findAll('сварщик');
  assert.deepEqual(ids(welder.careers), ['welder']);
  assert.ok(welder.study.length > 0 && welder.study.every((x) => x.place.org.phone), 'учёба только в колледжах города');
  assert.deepEqual(ids(welder.tasks), ['metal']);
  assert.deepEqual(ids(findAll('дәнекерлеуші').careers), ['welder']);
  assert.deepEqual(findAll('мейірбике').near, ['nurse']); // разговорное слово ведёт к близкой профессии, а не к точной
  assert.deepEqual(ids(findAll('хочу стать программистом в Балхаше').careers), ['programmer']);
  assert.deepEqual(ids(findAll('школа 9').schools), ['s9']); // номер школы сужает список
  for (const q of ['юрист', 'космонавт', '<script>', '', '   ', '%%%']) assert.equal(findAll(q).total, 0, q);
  assert.equal(findView.readQuery('%E0%A4%A'), ''); // испорченный адрес не роняет экран
  assert.equal(findView.readQuery('a'.repeat(500)).length, 60);
  assert.ok(terms('в на и Балхаше').length === 0, 'служебные слова не ищем');
  for (const [, id] of NEAR) assert.ok(careerById(id), `близкая профессия ${id} есть в каталоге`);
  for (const c of CAREERS) assert.ok(findAll(c.name.ru).careers.some((x) => x.id === c.id) && findAll(c.name.kk).careers.some((x) => x.id === c.id), `${c.id} находится по названию`);
});

test('сравнение колледжей: у каждого есть описание и специальности, профпробы и связь только по данным', () => {
  for (const key of Object.keys(ORGS)) {
    const x = city.collegeFacts(key);
    assert.ok(x.opp && x.opp.src, `${key}: описание с источником`);
    assert.ok(x.dirs.length > 0, `${key}: специальности`);
    assert.ok(x.stage, `${key}: ступень связи записана`);
    assert.ok(!/соглас/.test(x.stage.ru), `${key}: без согласия партнёром не называем`);
    if (key !== 'PTK') assert.equal(x.trials.length, 0, `${key}: профпроб в нашем графике нет`);
  }
  assert.ok(city.collegeFacts('PTK').trials.length > 0);
  assert.equal(city.collegeFacts('PTK').stage.ru, 'ответили, обсуждаем'); // ответ представителя 16.12.2026, не партнёрство
  assert.ok(ORGS.PTK.cost && SOURCES[ORGS.PTK.costSrc], 'цена колледжа только с источником');
});

test('помощник BAĞDAR: отвечает только из базы, у фактов есть источник, чего нет — так и говорит', () => {
  const check = (a, q) => {
    assert.ok(a.parts.length > 0 && a.parts.every((p) => typeof p.text === 'string' && p.text.length > 0), `${q}: есть текст`);
    for (const p of a.parts) if (p.src) assert.ok(SOURCES[p.src], `${q}: источник ${p.src} есть в реестре`);
    assert.deepEqual(a.sources, [...new Set(a.parts.map((p) => p.src).filter(Boolean))], `${q}: список источников совпадает с ответом`);
    for (const p of a.parts) if (/₸/.test(p.text)) assert.ok(p.src || p.href === '#/compare', `${q}: цифра в тенге без источника: ${p.text}`);
    assert.ok(!a.parts.some((p) => /оставайся|уезжай|тебе надо уехать|тебе надо остаться/i.test(p.text)), `${q}: не уговаривает`);
  };
  for (const lang of ['ru', 'kk']) {
    const welder = askBagdar(lang === 'ru' ? 'Где в Балхаше учат на сварщика?' : 'Балқашта дәнекерлеушіге қайда оқытады?', lang);
    check(welder, 'сварщик');
    assert.ok(welder.parts.some((p) => p.href === '#/careers/welder'), `${lang}: нашёл сварщика`);
    assert.ok(!welder.parts.some((p) => p.href === '#/careers/kindergarten'), `${lang}: слово «учат» не тянет воспитателя`);
    assert.ok(welder.sources.includes('ptkSpecs'));
    for (const q of aiView.QUICK) { const a = askBagdar(q[lang], lang); check(a, q[lang]); assert.equal(a.kind, 'found', `быстрый вопрос отвечен: ${q[lang]}`); }
  }
  const nine = askBagdar('когда профпроба в школе 9');
  assert.ok(nine.parts[0].text.includes('05.01.2026') && nine.parts[0].text.includes('2025–2026') && nine.sources.includes('ptkTrials'), 'дата прошлого года и честная пометка');
  assert.equal(matchSchool('школа 99'), null);
  assert.equal(matchSchool('гимназия 7').id, 's7g');
  assert.equal(matchSchool('№ 9 мектепте').id, 's9');
  const wage = askBagdar('сколько зарплата у медсестры');
  assert.ok(wage.parts.some((p) => p.src === 'statRegion' && p.scope === 'region'), 'зарплата только областная и подписана');
  for (const q of ['юрист', 'космонавт', '<script>alert(1)</script>', 'qwerty']) assert.equal(askBagdar(q).kind, 'none', q);
  assert.equal(askBagdar('мой номер 87000000000').kind, 'contact');
  assert.equal(askBagdar('пиши на test@mail.kz').sources.length, 0);
  assert.equal(askBagdar('').kind, 'empty');
  const almaty = askBagdar('а в Алматы?');
  assert.ok(almaty.parts[0].text.includes('не сравнивали') && almaty.sources.length === 0, 'Алматы в базе нет, так и говорим');
  assert.ok(askBagdar('Караганда').parts.some((p) => p.text.includes('не уговаривает')));
  assert.equal(searchWords('где учат на сварщика в школе 9'), 'где сварщика');
  assert.deepEqual(matchCollege('телефон колледжа сервиса'), ['BKS']);
  assert.deepEqual(fixTypos('свачик').fixes, ['сварщик']);
  assert.deepEqual(fixTypos('летом дома').fixes, [], 'обычные слова не правим');
  assert.doesNotThrow(() => askBagdar('а'.repeat(5000)));
  assert.ok(contextFor(askBagdar('сварщик')).includes('проверено'), 'выжимка для модели несёт источники');
  const junk = ['', ' ', '???', '№', '№№ 9 9', '<img src=x>', '"; DROP TABLE', '😀', 'ﷺ', '\u0000', '-1', '1e9', 'Ё', 'ӘҒҚ'];
  for (const q of junk) check(askBagdar(q), JSON.stringify(q));
  assert.equal(ASK_MAX, 300);
});

test('помощник на 52 вопросах школьника: нужный ответ, нет лишних профессий, контакты только официальные', () => {
  const official = new Set(Object.values(ORGS).map((o) => o.phone.replace(/\D/g, '')));
  for (const [cat, lang, q, expect] of ASKED) {
    const a = askBagdar(q, lang);
    const all = a.parts.map((p) => `${p.text} ${p.href || ''}`).join('\n');
    if (expect.kind) assert.equal(a.kind, expect.kind, `${cat}: «${q}»`);
    if (expect.what) assert.ok(all.includes(expect.what), `${cat}: «${q}» должен содержать «${expect.what}»\n${all}`);
    if (expect.not) assert.ok(!all.includes(expect.not), `${cat}: «${q}» не должен содержать «${expect.not}»\n${all}`);
    // Телефоны в ответе только колледжей из базы: чужие контакты помощник не выдумывает.
    for (const m of all.matchAll(/\+7[\s\u00a0(]*\d[\d\s\u00a0()\u2011-]{7,}\d/g)) assert.ok(official.has(m[0].replace(/\D/g, '')), `${q}: чужой телефон ${m[0]}`);
    for (const p of a.parts) if (p.src) assert.ok(SOURCES[p.src], `${q}: источник ${p.src}`);
    for (const p of a.parts) if (/₸/.test(p.text)) assert.ok(p.src, `${q}: сумма без источника: ${p.text}`);
  }
  assert.ok(ASKED.length >= 40 && ASKED.some(([, l]) => l === 'kk'));
});

test('история роста от взрослого: ссылка проверяется, выдуманные примеры не попадают в базу', () => {
  const good = { v: 1, s: 1, a: 1, ok: 1, j: 'Мастер участка', g: 'Балхаш', p: ['Колледж', 'Сварщик', 'Мастер'], t: '' };
  assert.deepEqual(readStory(pack(good)), good);
  for (const bad of [{ a: 0 }, { ok: 0 }, { j: '' }, { j: 'х'.repeat(STORY.job + 1) }, { p: ['один шаг'] }, { p: Array(STORY.maxSteps + 1).fill('шаг') },
    { p: ['шаг', ''] }, { p: ['шаг', 5] }, { t: 'х'.repeat(STORY.tip + 1) }, { v: 2 }]) assert.equal(readStory(pack({ ...good, ...bad })), null, JSON.stringify(bad));
  assert.equal(readStory('не-ссылка'), null);
  // Выдуманных людей нет ни в историях роста, ни в поиске и чате: те берут факты только из data/.
  const real = JSON.stringify(STORIES);
  for (const e of storyView.EXAMPLES) assert.ok(!real.includes(e.job.ru), 'пример не попал в STORIES');
  assert.equal(askBagdar('инженер по машинному обучению').parts.some((p) => /удалённо/.test(p.text)), false);
  assert.ok(/не существует/.test(storyView.W.fakeL.ru) && /жоқ/.test(storyView.W.fakeL.kk), 'над примерами написано, что они выдуманы');
});

test('данные от пользователя: ссылка проверяется, чат предлагает поделиться только там, где ответа нет', async () => {
  const { readFact, FACT } = await import('../src/codec.js');
  const good = { v: 1, f: 1, q: 'Цена учёбы: колледж «Казахмыс»', a: 'Сказали в приёмной: уточнить в июне', h: 'call' };
  assert.deepEqual(readFact(pack(good)), good);
  for (const bad of [{ f: 0 }, { q: '' }, { a: 'x' }, { h: 'guess' }, { q: 'х'.repeat(FACT.q + 1) }, { a: 'х'.repeat(FACT.a + 1) }]) assert.equal(readFact(pack({ ...good, ...bad })), null, JSON.stringify(bad));
  assert.equal(readFact('мусор'), null);
  const cost = askBagdar('сколько стоит учеба в колледже казахмыс');
  assert.equal(cost.gap, true, 'на вопрос о цене чат предлагает поделиться');
  assert.equal(askBagdar('колледжде оқу қанша тұрады', 'kk').gap, true, 'вопрос о цене на казахском');
  assert.equal(askBagdar('юрист').gap, true);
  assert.equal(askBagdar('зарплата сварщика').gap, true);
  assert.equal(askBagdar('где учат на сварщика').gap, false);
  assert.equal(askBagdar('Когда профпроба в школе № 9?').gap, false);
});
