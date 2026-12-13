// Подсказки для плана. Смотрим, что ученик сделал в других разделах, и предлагаем следующий шаг.
// Здесь только правила, без случайности и без нейросети: одинаковые данные дают одинаковые подсказки.
import { careerById } from '../data/careers.js';
import { OPPORTUNITIES } from '../data/city.js';
import { VALUES } from '../data/compass.js';
import { PATHS, pathById } from '../data/paths.js';
import { directionById } from '../data/directions.js';
import { compassResult, firstEmpty } from './match.js';
import { hasGoal } from './plan.js';

const L = (ru, kk) => ({ ru, kk });
const both = (f) => L(f('ru'), f('kk')); // собираем подсказку сразу на двух языках

// Следующий шаг после отзыва взрослого. Что предложил взрослый, то и попадает в план.
const AFTER = {
  none: L('Подумать над отзывом: {x}', 'Пікірді ойластыру: {x}'),
  talk: L('Обсудить задачу со взрослым, который её проверил: {x}', 'Есепті тексерген ересек адаммен талқылау: {x}'),
  visit: L('Договориться с учителем о группе, чтобы прийти на рабочее место: {x}', 'Жұмыс орнына топпен бару туралы мұғаліммен келісу: {x}'),
  again: L('Доработать ответ и отправить ещё раз: {x}', 'Жауапты толықтырып, қайта жіберу: {x}'),
};
export function replyGoal(a) {
  const { task } = directionById(a.t);
  return { key: `reply-${a.c}`, term: 'short', link: a.reply.i === 'again' ? `#/task/${a.t}` : '#/my', text: both((l) => AFTER[a.reply.i][l].replace('{x}', task.title[l])) };
}

export function suggestions(state) {
  const out = [];
  const add = (from, key, term, link, text) => { if (!out.some((x) => x.key === key)) out.push({ from, key, term, link, text }); };
  const addTask = (dir) => { if (!state.attempts.some((a) => a.t === dir)) add('try', `s-task-${dir}`, 'short', `#/task/${dir}`, both((l) => (l === 'ru' ? 'Решить задачу: ' : 'Есеп шығару: ') + directionById(dir).task.title[l])); };

  // Сначала то, что ответил живой человек.
  for (const a of state.attempts) if (a.status === 'reviewed' && directionById(a.t)) { const g = replyGoal(a); add('try', g.key, g.term, g.link, g.text); }

  // Потом профессия, которую ученик изучает сейчас: спросить, узнать в колледже, попробовать, сравнить.
  const now = careerById(state.focus);
  if (now) {
    add('careers', `ask-${now.id}`, 'short', `#/careers/${now.id}`, both((l) => (l === 'ru' ? `Спросить: ${now.ask.ru}` : `Сұрау: ${now.ask.kk}`)));
    const place = now.study.here && OPPORTUNITIES.find((o) => o.type === 'study' && o.dirs.includes(now.dir));
    if (place) add('city', `city-${place.id}`, 'short', '#/city/places', both((l) => `${place.name[l]}: ${place.ask[l]}`));
    if (now.dir) addTask(now.dir);
    if (now.dir && !state.compare?.day) add('compare', `s-compare-${now.dir}`, 'mid', `#/compare/${now.dir}`, both((l) => (l === 'ru' ? `Сравнить, где учиться: ${now.name.ru}` : `Қайда оқуды салыстыру: ${now.name.kk}`)));
  }
  const { answers = {} } = state.compass || {};
  const ready = firstEmpty(answers) < 0;

  if (!ready) {
    add('compass', 's-compass', 'short', '#/compass', L(Object.keys(answers).length ? 'Закончить Компас' : 'Пройти Компас', Object.keys(answers).length ? 'Компасты аяқтау' : 'Компастан өту'));
  } else {
    const top = compassResult(answers).top.map((x) => x.career);
    for (const c of top.filter((x) => x !== now).slice(0, 2)) add('compass', `job-${c.id}`, 'short', `#/careers/${c.id}`, both((l) => (l === 'ru' ? `Узнать больше о профессии: ${c.name.ru}` : `Мамандық туралы көбірек білу: ${c.name.kk}`)));
    const value = VALUES.find((v) => answers.values?.includes(v.id));
    if (value) add('compass', `val-${top[0].id}-${value.id}`, 'short', `#/careers/${top[0].id}`, both((l) => (l === 'ru' ? `Спросить в профессии «${top[0].name.ru}»: ${value.ask.ru}` : `«${top[0].name.kk}» мамандығында сұрау: ${value.ask.kk}`)));
    if (top[0].dir && !now) addTask(top[0].dir);
  }

  const vs = (state.vs || []).map(careerById).filter(Boolean);
  if (vs.length > 1) add('careers', `s-vs-${vs.map((c) => c.id).join('-')}`, 'mid', `#/careers/vs/${vs.map((c) => c.id).join('/')}`, both((l) => (l === 'ru' ? 'Решить, что мне ближе: ' : 'Маған қайсысы жақын екенін шешу: ') + vs.map((c) => c.name[l]).join(', ')));

  const { a, b, dir } = state.compare || {};
  if (pathById(a) && pathById(b) && directionById(dir)) {
    for (const p of a === b ? [pathById(a)] : [pathById(a), pathById(b)]) {
      add('compare', `cmp-${p.id}-${dir}`, 'short', `#/compare/${dir}`, both((l) => `${p.name[l]}. ${p.cells(dir).ask.text[l]}`));
      if (!p.cells(dir).money) add('compare', `gap-${p.id}-money-${dir}`, 'mid', `#/compare/${dir}`, both((l) => (l === 'ru' ? `Узнать, сколько стоит учёба: ${p.name.ru}` : `Оқу қанша тұратынын білу: ${p.name.kk}`)));
    }
  }
  if (answers.place === 'abroad' || PATHS.slice(2).some((p) => p.id === a || p.id === b)) add('compare', 'ret-before-0', 'mid', '#/compare/return', L('Узнать: признают ли этот диплом в Казахстане и что для этого нужно', 'Білу: бұл дипломды Қазақстанда мойындай ма және ол үшін не керек'));

  const waiting = state.attempts.find((x) => x.status === 'ready');
  if (waiting) add('try', `s-send-${waiting.c}`, 'short', `#/send/${waiting.c}`, both((l) => (l === 'ru' ? `Отправить ответ ${waiting.c} учителю или мастеру` : `${waiting.c} жауабын мұғалімге не шеберге жіберу`)));
  if (state.school && !state.requests.some((r) => r.school === state.school)) add('city', 'i-trial', 'short', '#/ask', L('Спросить в школе дату профпробы', 'Мектептен кәсіби сынама күнін сұрау'));

  return out.filter((x) => !hasGoal(state.plan, x.key));
}
