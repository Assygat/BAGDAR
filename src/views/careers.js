// Раздел 2. Профессии: каталог (#/careers), профессия (#/careers/nurse), сравнение (#/careers/vs/nurse/doctor).
import { CAREERS, careerById } from '../../data/careers.js';
import { DIRECTIONS } from '../../data/directions.js';
import { OPPORTUNITIES } from '../../data/city.js';
import { SECTORS, SIGNALS } from '../../data/forecast.js';
import { SOURCES } from '../../data/sources.js';
import { PATHS } from '../../data/paths.js';
import { TYPES, PAIRS, optionName } from '../../data/compass.js';
import { firstEmpty, scoreCareer, similar } from '../match.js';
import { h } from '../ui.js';
import { page, lead, title, button, link, textLink, external, sourceLink, planButton, tag, chips, missing, icon, rose, nextStep, scrollToEl, sticker, headPic } from '../parts.js';
import { t, tx, words, num, up, showDate } from '../i18n.js';
import { load, save } from '../store.js';
import { growthBlock } from '../grow.js';
import { setFocus } from '../journey.js';

export const W = {
  grow: { ru: 'Куда здесь расти', kk: 'Мұнда қалай өсуге болады' },
  brief: { ru: 'Коротко', kk: 'Қысқаша' },
  b_study: { ru: 'Учёба в Балхаше', kk: 'Балқаштағы оқу' }, b_work: { ru: 'Работа в Балхаше', kk: 'Балқаштағы жұмыс' },
  b_away: { ru: 'В других местах', kk: 'Басқа жерлерде' }, b_now: { ru: 'Что сделать сейчас', kk: 'Қазір не істеуге болады' },
  b_yes: { ru: 'Такая учёба в городе есть', kk: 'Қалада мұндай оқу бар' }, b_no: { ru: 'Программу в городе мы не нашли', kk: 'Қаладан бағдарлама таппадық' },
  b_workYes: { ru: 'Организации, где нужна такая работа, есть. Про свободные места спрашивай сам(а)', kk: 'Мұндай жұмыс керек ұйымдар бар. Бос орындарды өзің сұра' },
  b_workNo: { ru: 'Подтверждённых работодателей не нашли', kk: 'Расталған жұмыс берушіні таппадық' },
  b_awayT: { ru: 'Караганда, Германия и Корея в нашем сравнении', kk: 'Салыстыруымызда Қарағанды, Германия және Корея бар' },
  away: { ru: 'Где учат в других местах', kk: 'Басқа жерлерде қайда оқытады' },
  awayT: { ru: 'Показываем варианты для всего направления «{x}». Свою программу ищи на сайте вуза.', kk: '«{x}» бағыты бойынша нұсқаларды көрсетеміз. Өз бағдарламаңды ЖОО сайтынан ізде.' },
  awayNo: { ru: 'Отдельно по этой профессии мы другие города не проверяли.', kk: 'Бұл мамандық бойынша басқа қалаларды бөлек тексерген жоқпыз.' },
  moneyNo: { ru: 'Сколько стоит учёба, мы не нашли', kk: 'Оқу қанша тұратынын таппадық' },
  unk: { ru: 'Чего мы не знаем', kk: 'Біз білмейтін нәрсе' },
  unkT: { ru: 'Надёжных открытых данных нет. Эти вопросы можно взять в план и задать людям.', kk: 'Сенімді ашық дерек жоқ. Бұл сұрақтарды жоспарға алып, адамдарға қоюға болады.' },
  u1: { ru: 'Сколько получает новичок в Балхаше после вычетов', kk: 'Балқашта жаңа қызметкер ұсталымнан кейін қанша алады' },
  u2: { ru: 'Есть ли сейчас свободные места и берут ли без опыта', kk: 'Қазір бос орын бар ма және тәжірибесіз ала ма' },
  u3: { ru: 'Сколько бесплатных мест на учёбе и какой балл нужен', kk: 'Оқуда қанша тегін орын бар және қандай балл керек' },
  uGoal: { ru: 'Узнать: {x} ({j})', kk: 'Білу: {x} ({j})' },
  ten: { ru: 'за десять лет', kk: 'он жылда' },
  nav: { ru: 'Содержание', kk: 'Мазмұны' },
  toCity: { ru: 'Что для этой профессии уже есть в Балхаше, а чего нет', kk: 'Бұл мамандық үшін Балқашта не бар, не жоқ' },
  onT: { ru: 'Посмотри, где этому учат, рядом с домом и далеко от него', kk: 'Мұны үй жанында және алыста қайда үйрететінін қара' },
  tryT: { ru: 'Проверь на себе', kk: 'Өзіңнен өткіз' },
  noSrc: { ru: 'Рабочий день, умения и трудности описала наша команда по общим сведениям. Если знаешь человека из профессии, сверь с ним.', kk: 'Жұмыс күнін, дағдылар мен қиындықтарды жалпы мәлімет бойынша біздің команда сипаттады. Осы мамандықтағы адамды білсең, онымен салыстыр.' },
  checked: { ru: 'проверено {d}', kk: 'тексерілген күні {d}' },
  srcs: { ru: 'Источники и даты', kk: 'Дереккөздер мен күндер' },
  k_reading: { ru: 'Наш вывод', kk: 'Біздің қорытынды' },
  k_forecast: { ru: 'Прогноз или план', kk: 'Болжам не жоспар' },
  k_fact: { ru: 'Подтверждено', kk: 'Расталған' },
  futNo: { ru: 'Отдельного сигнала именно об этой профессии у нас нет.', kk: 'Дәл осы мамандық туралы бөлек белгі бізде жоқ.' },
  fut: { ru: 'Что может измениться', kk: 'Не өзгеруі мүмкін' },
  ind: { ru: 'Отрасли', kk: 'Салалар' },
  whoNo: { ru: 'Подтверждённых работодателей в городе не нашли. Посмотри вакансии.', kk: 'Қаладан расталған жұмыс берушіні таппадық. Бос орындарды қара.' },
  whoT: { ru: 'Организации города, где такая работа есть. Набирают ли сейчас, нужно спрашивать.', kk: 'Қаладағы осындай жұмыс бар ұйымдар. Қазір ала ма, сұрау керек.' },
  who: { ru: 'Кто нанимает', kk: 'Кім жұмысқа алады' },
  back: { ru: 'Все профессии', kk: 'Барлық мамандық' },
  remove: { ru: 'Убрать', kk: 'Алып тастау' },
  noRegion: { ru: 'Этой группы нет в прогнозе', kk: 'Бұл топ болжамда жоқ' },
  r_region: { ru: 'Прогноз области до 2035 года', kk: 'Облыстың 2035 жылға дейінгі болжамы' },
  r_score: { ru: 'Совпадение с Компасом', kk: 'Компаспен сәйкестік' },
  l_uni: { ru: 'университет', kk: 'университет' },
  l_college: { ru: 'колледж', kk: 'колледж' },
  d_nosame: { ru: 'Общих умений почти нет: это разная работа.', kk: 'Ортақ дағды жоқтың қасы: бұл — басқа-басқа жұмыс.' },
  d_same: { ru: 'Общие умения: {x}. Начни с них, и выбор можно отложить.', kk: 'Ортақ дағдылар: {x}. Солардан баста, сонда таңдауды кейінге қалдыруға болады.' },

  d_allhere: { ru: 'Всему этому учат в Балхаше', kk: 'Осының бәріне Балқашта оқытады' },
  d_nohere: { ru: 'Ни одной из них в Балхаше не учат, придётся уехать', kk: 'Балқашта бұлардың ешқайсысына оқытпайды, кету керек болады' },
  d_here: { ru: 'В Балхаше учат: {x}', kk: 'Балқашта оқытады: {x}' },
  d_study: { ru: 'Учёба: {x}', kk: 'Оқу: {x}' },
  diff: { ru: 'Главные отличия', kk: 'Басты айырмалар' },
  vsNone: { ru: 'Выбери профессию', kk: 'Мамандық таңда' },
  vsAdd: { ru: 'Добавить профессию', kk: 'Мамандық қосу' },
  vsL: { ru: 'Лучшей здесь нет. Смотри, какая разница важна именно тебе.', kk: 'Мұнда ең жақсысы жоқ. Қай айырма саған маңызды екеніне қара.' },
  vsT: { ru: 'Сравнение профессий', kk: 'Мамандықтарды салыстыру' },
  vsClear: { ru: 'Очистить', kk: 'Тазалау' },
  vsOne: { ru: 'Выбери ещё одну', kk: 'Тағы біреуін таңда' },
  vsGo: { ru: 'Сравнить рядом: {n}', kk: 'Қатар қою: {n}' },
  vsFull: { ru: 'Можно сравнить до трёх профессий. Убери одну.', kk: 'Үшке дейін мамандық салыстыруға болады. Біреуін алып таста.' },
  vsOn: { ru: 'Выбрано', kk: 'Таңдалды' },
  vs: { ru: 'Сравнить', kk: 'Салыстыру' },
  most: { ru: 'больше всего: {x}', kk: 'ең көбі: {x}' },
  profileT: { ru: 'Шесть типов занятий по базе O*NET. Длинный лепесток значит «этого много».', kk: 'O*NET базасы бойынша алты іс түрі. Ұзын күлте «бұл көп» дегенді білдіреді.' },

  lead: { ru: 'Выбери профессию и пройди с ней весь путь: чем заняты каждый день, где учат, что есть в Балхаше, какую задачу можно попробовать.', kk: 'Мамандықты таңдап, онымен бүкіл жолдан өт: күн сайын не істейді, қайда үйретеді, Балқашта не бар, қандай есепті байқап көруге болады.' },
  title: { ru: 'Профессии', kk: 'Мамандықтар' },
  search: { ru: 'Найти профессию', kk: 'Мамандықты табу' },
  findAll: { ru: 'Искать по всему Балхашу', kk: 'Бүкіл Балқаш бойынша іздеу' },
  ph: { ru: 'например, сварка или люди', kk: 'мысалы, дәнекерлеу немесе адамдар' },
  dir: { ru: 'Направление', kk: 'Бағыт' }, all: { ru: 'Все', kk: 'Бәрі' }, other: { ru: 'Офис и творчество', kk: 'Кеңсе және шығармашылық' },
  study: { ru: 'Где учиться', kk: 'Қайда оқу керек' }, here: { ru: 'Учат в Балхаше', kk: 'Балқашта оқытады' }, uni: { ru: 'Нужен университет', kk: 'Университет керек' },
  found: { ru: 'Показано: {n} из {all}', kk: 'Көрсетілді: {all} ішінен {n}' },
  sorted: { ru: 'Сначала те, что ближе к твоим ответам в Компасе.', kk: 'Алдымен Компастағы жауаптарыңа жақындары.' },
  noneT: { ru: 'Ничего не нашли', kk: 'Ештеңе табылмады' },
  none: { ru: 'В каталоге пока 16 профессий. Попробуй другое слово или сбрось фильтры.', kk: 'Каталогта әзірге 16 мамандық. Басқа сөз жазып көр немесе сүзгілерді алып таста.' },
  reset: { ru: 'Сбросить фильтры', kk: 'Сүзгілерді алып тастау' },
  noCompass: { ru: 'Пройди Компас, и здесь появятся твои баллы совпадения.', kk: 'Компастан өт, сонда мұнда сәйкестік балдарың шығады.' },
  toCompass: { ru: 'Пройти Компас', kk: 'Компастан өту' },
  score: { ru: '{n} из 100 по Компасу', kk: 'Компас бойынша 100-ден {n}' },
  tryTask: { ru: 'Решить задачу', kk: 'Есепті шешу' },
  day: { ru: 'Обычный день', kk: 'Кәдімгі күн' },
  need: { ru: 'Что пригодится', kk: 'Не керек болады' },
  skills: { ru: 'Умения', kk: 'Дағдылар' }, subjects: { ru: 'Предметы', kk: 'Пәндер' }, place: { ru: 'Где проходит день', kk: 'Күн қайда өтеді' },
  ways: { ru: 'Где учиться', kk: 'Қайда оқу керек' }, cmp: { ru: 'Сравнить пути учёбы', kk: 'Оқу жолдарын салыстыру' },
  city: { ru: 'Что известно в Балхаше', kk: 'Балқашта не белгілі' },
  verified: { ru: 'Есть источник', kk: 'Дереккөзі бар' }, general: { ru: 'Общие сведения', kk: 'Жалпы мәлімет' }, nodata: { ru: 'Данных нет', kk: 'Дерек жоқ' },
  demand: { ru: 'Кого будут искать в области', kk: 'Облыста кімді іздейді' },
  demandT: { ru: 'Официальный прогноз по Карагандинской области на 2026–2035 годы. Группа в прогнозе называется «{g}».', kk: 'Қарағанды облысы бойынша 2026–2035 жылдарға ресми болжам. Болжамдағы топ атауы: «{g}».' },
  near: { ru: 'Это близкая группа, а не точное совпадение с профессией.', kk: 'Бұл — мамандықпен дәл сәйкес емес, жақын топ.' },
  perTen: { ru: 'человек за десять лет', kk: 'он жылда адам' },
 pes: { ru: 'если экономика растёт медленно', kk: 'экономика баяу өссе' }, opt: { ru: 'если быстро', kk: 'тез өссе' },
  noDemand: { ru: 'Среди ста самых востребованных профессий области этой группы нет, поэтому цифры не показываем. Это не значит, что работы нет.', kk: 'Облыстағы ең сұранысқа ие жүз мамандық ішінде бұл топ жоқ, сондықтан сан көрсетпейміз. Бұл жұмыс жоқ деген сөз емес.' },
  hard: { ru: 'Честно о трудном', kk: 'Қиындығы туралы ашық' },
  week: { ru: 'Попробуй на этой неделе', kk: 'Осы аптада байқап көр' },
  ask: { ru: 'Спроси того, кто так работает', kk: 'Осылай жұмыс істейтін адамнан сұра' },
  alike: { ru: 'Похожие по интересам', kk: 'Қызығушылығы ұқсас' },
  goal: { ru: 'Узнать больше о профессии: {x}', kk: 'Мамандық туралы көбірек білу: {x}' },
  goalAsk: { ru: 'Спросить: {x}', kk: 'Сұрау: {x}' },
  toFuture: { ru: 'Посмотреть весь прогноз', kk: 'Бүкіл болжамды көру' },
};
const w = words(W);
const filter = { q: '', dir: 'all', study: 'all' }; // помним фильтры, пока открыт сайт
const SEARCH = 'https://www.enbek.kz/ru/search/vacancy?region_id=3516';

const results = () => {
  const { answers } = load().compass;
  return firstEmpty(answers) < 0 ? Object.fromEntries(CAREERS.map((c) => [c.id, scoreCareer(c, answers).total])) : null;
};

// Ищем сразу на двух языках: название, описание, рабочий день и предметы.
const haystack = (c) => [c.name, c.short, ...c.day, ...c.subjects.map((s) => optionName('subjects', s)), ...c.env.map((s) => optionName('env', s)), DIRECTIONS.find((d) => d.id === c.dir)?.name]
  .filter(Boolean).flatMap((x) => [x.ru, x.kk]).join(' ').toLowerCase();

export function findCareers({ q = '', dir = 'all', study = 'all' }) {
  const parts = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return CAREERS.filter((c) => (dir === 'all' || (dir === 'other' ? !c.dir : c.dir === dir))
    && (study === 'all' || (study === 'here' ? c.study.here : c.study.level === 'uni'))
    && parts.every((x) => haystack(c).includes(x.length > 5 ? x.slice(0, -2) : x.length > 3 ? x.slice(0, -1) : x))); // короче основа — «сварка» найдёт «сварщик»
}

const names = (qid, ids) => ids.map((x) => tx(optionName(qid, x)).toLowerCase()).join(', ');
const level = (c) => w(`l_${c.study.level === 'uni' ? 'uni' : 'college'}`);
// O*NET меряет от 1 до 7, розе нужна доля от 0 до 1.
const petals = (c) => c.onet.map((x) => (x - 1) / 6);
const strongest = (c) => c.onet.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(([, i]) => i);
const roseOf = (c) => rose(petals(c), strongest(c));
const mostText = (c) => w('most', { x: strongest(c).map((i) => tx(TYPES[i].name).toLowerCase()).join(', ') });

// Выбранные для сравнения профессии помним до перезагрузки и после неё.
const picked = () => (load().vs || []).filter(careerById).slice(0, 3);
function pickBar() {
  const bar = h('div', { class: 'pickbar', role: 'status' });
  const draw = (warn = '') => {
    const ids = picked();
    bar.hidden = !ids.length;
    bar.replaceChildren(h('p', {}, warn || ids.map((id) => tx(careerById(id).name)).join(' / ')), h('div', { class: 'row' },
      ids.length > 1 ? link(w('vsGo', { n: ids.length }), `#/careers/vs/${ids.join('/')}`, 'white') : h('span', {}, w('vsOne')),
      button(w('vsClear'), () => { save({ vs: [] }); dispatchEvent(new Event('bagdar:vs')); }, 'clear')));
  };
  draw();
  return { bar, draw };
}
function vsButton(c, onfull) {
  const b = h('button', { type: 'button', class: 'vs-btn' });
  const draw = () => { const on = picked().includes(c.id); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', `${w(on ? 'vsOn' : 'vs')}: ${tx(c.name)}`); b.replaceChildren(icon(on ? 'check' : 'swap'), h('span', {}, w(on ? 'vsOn' : 'vs'))); };
  b.addEventListener('click', () => {
    const ids = picked();
    if (ids.includes(c.id)) save({ vs: ids.filter((x) => x !== c.id) });
    else if (ids.length >= 3) { onfull(); return; }
    else save({ vs: [...ids, c.id] });
    dispatchEvent(new Event('bagdar:vs'));
  });
  draw();
  return { b, draw };
}

export function viewCareers(id, ...rest) {
  if (id === 'vs') return viewVersus(rest);
  if (id) return careerById(id) ? viewCareer(careerById(id)) : missing();
  const score = results();
  const list = h('ul', { class: 'index' });
  const count = h('p', { class: 'state', role: 'status' });
  const side = h('aside', { class: 'peek', 'aria-hidden': 'true' });
  const { bar, draw: drawBar } = pickBar();
  let marks = [];
  const redraw = () => { if (!bar.isConnected) { removeEventListener('bagdar:vs', redraw); return; } drawBar(); marks.forEach((m) => m.draw()); };
  addEventListener('bagdar:vs', redraw);
  let shown = null;
  const peek = (c) => { if (!c || shown === c) return; shown = c; side.replaceChildren(roseOf(c), h('h3', {}, tx(c.name)), h('p', { class: 'accent' }, up(mostText(c))), h('p', {}, tx(c.day[0]), '.')); };
  const draw = () => {
    const found = findCareers(filter);
    if (score) found.sort((a, b) => score[b.id] - score[a.id]);
    count.textContent = w('found', { n: found.length, all: CAREERS.length });
    marks = found.map((c) => vsButton(c, () => drawBar(w('vsFull'))));
    list.replaceChildren(...found.map((c, i) => h('li', { onpointerenter: () => peek(c), onfocusin: () => peek(c) }, sticker(c.id),
      h('a', { href: `#/careers/${c.id}` }, h('strong', {}, tx(c.name)), h('span', {}, up(tx(c.short))),
        h('small', {}, c.study.here ? w('here') : up(level(c)), score ? h('b', {}, w('score', { n: score[c.id] })) : null)), marks[i].b)));
    if (!found.length) list.replaceChildren(h('li', { class: 'empty' }, h('h2', {}, w('noneT')), h('p', {}, w('none')), h('div', { class: 'row' }, filter.q.trim() ? link(w('findAll'), `#/find/${encodeURIComponent(filter.q.trim())}`) : null, button(w('reset'), reset, 'secondary'))));
    side.hidden = !found.length; peek(found[0]);
  };
  const search = h('input', { id: 'find', type: 'search', maxlength: 40, autocomplete: 'off', placeholder: w('ph'), value: filter.q, oninput: (e) => { filter.q = e.target.value; draw(); } });
  const bars = h('div', { class: 'cats' });
  const drawBars = () => bars.replaceChildren(
    h('div', {}, h('p', { class: 'label' }, w('dir')), chips(w('dir'), [['all', w('all')], ...DIRECTIONS.map((d) => [d.id, tx(d.name)]), ['other', w('other')]], filter.dir, (v) => { filter.dir = v; draw(); })),
    h('div', {}, h('p', { class: 'label' }, w('study')), chips(w('study'), [['all', w('all')], ['here', w('here')], ['uni', w('uni')]], filter.study, (v) => { filter.study = v; draw(); })));
  function reset() { Object.assign(filter, { q: '', dir: 'all', study: 'all' }); search.value = ''; drawBars(); draw(); search.focus(); }
  drawBars(); draw();
  return page('', [headPic('s-careers'), ...lead(w('title'), w('lead'))],
    h('section', { class: 'finder' }, h('div', { class: 'seek' }, h('label', { for: 'find' }, w('search')), search), bars),
    h('section', { class: 'catalog' }, h('div', {}, h('div', { class: 'count-row' }, count, h('p', { class: 'muted' }, score ? w('sorted') : [w('noCompass'), ' ', h('a', { href: '#/compass' }, w('toCompass'))])), list), side), bar);
}

// ---------- сравнение профессий ----------
function viewVersus(ids) {
  const list = [...new Set(ids)].map(careerById).filter(Boolean).slice(0, 3);
  const go = (next) => { save({ vs: next }); location.hash = next.length ? `#/careers/vs/${next.join('/')}` : '#/careers/vs'; };
  const pick = (i) => {
    const now = list[i];
    const s = h('select', { 'aria-label': w('vsNone'), onchange: (e) => { const next = list.map((c) => c.id); next[i] = e.target.value; go(next.filter(Boolean)); } },
      now ? null : h('option', { value: '' }, w(i ? 'vsAdd' : 'vsNone')), CAREERS.filter((c) => c === now || !list.includes(c)).map((c) => h('option', { value: c.id }, tx(c.name))));
    s.value = now?.id || ''; return s;
  };
  const score = results();
  const slots = Array.from({ length: Math.min(3, Math.max(2, list.length + 1)) }, (_, i) => i);
  const row = (name, cell) => h('section', { class: 'vs-row' }, h('h2', {}, name), h('div', {}, list.map((c) => h('div', {}, cell(c)))));
  const grid = h('div', { class: 'versus' },
    h('div', { class: 'vs-row vs-top' }, h('div', {}, slots.map((i) => h('div', {}, pick(i), list[i] ? [roseOf(list[i]), h('p', {}, up(mostText(list[i])))] : null)))),
    list.length ? [
      score ? row(w('r_score'), (c) => h('p', { class: 'big-n' }, score[c.id], h('small', {}, ' / 100'))) : null,
      row(w('day'), (c) => h('ul', {}, c.day.map((x) => h('li', {}, tx(x))))),
      row(w('skills'), (c) => up(names('skills', c.skills))), row(w('subjects'), (c) => up(names('subjects', c.subjects))), row(w('place'), (c) => up(names('env', c.env))),
      row(w('ways'), (c) => [h('b', {}, up(level(c))), h('p', {}, tx(c.study.text), ' ', sourceLink(c.study.src))]),
      row(w('city'), (c) => [tag(levelOf(c), w(levelOf(c))), h('p', {}, tx(c.city.text), ' ', sourceLink(c.city.src))]),
      row(w('r_region'), (c) => c.region ? [h('p', { class: 'big-n' }, num(c.region.n[0])), h('small', {}, w('perTen')), rangeBar(c.region.n), h('p', { class: 'muted' }, `${num(c.region.n[2])} – ${num(c.region.n[1])}. `, c.region.near ? w('near') : '', ' ', sourceLink('forecastPdf'))] : h('p', { class: 'muted' }, w('noRegion'))),
      row(w('hard'), (c) => tx(c.hard)),
      h('div', { class: 'vs-row' }, h('div', {}, list.map((c) => h('div', { class: 'row' }, textLink(tx(c.name), `#/careers/${c.id}`), planButton(jobGoal(c)),
        h('button', { type: 'button', class: 'textlink', onclick: () => go(list.filter((x) => x !== c).map((x) => x.id)) }, w('remove'))))))] : null);
  grid.style.setProperty('--n', list.length > 1 ? slots.length === 3 && list.length === 2 ? 3 : list.length : 2);
  return page('', [h('a', { class: 'textlink', href: '#/careers' }, icon('back'), w('back')), lead(w('vsT'), w('vsL'))], list.length > 1 ? h('section', { class: 'diff' }, h('h2', {}, w('diff')), h('ul', {}, differences(list).map((x) => h('li', {}, x)))) : null,
    h('div', { class: 'scroll-x', tabindex: '0', role: 'region', 'aria-label': w('vsT') }, grid));
}
const jobGoal = (c) => ({ key: `job-${c.id}`, term: 'short', text: w('goal', { x: tx(c.name) }), link: `#/careers/${c.id}` });
const levelOf = (c) => (['verified', 'general'].includes(c.city.level) ? c.city.level : 'nodata');

// Отличия считаем по данным профессий, без готовых фраз «что лучше».
export function differences(list) {
  const out = [], say = (f) => list.map((c) => `${tx(c.name)} — ${f(c)}`).join(', ');
  if (new Set(list.map((c) => c.study.level)).size > 1) out.push(w('d_study', { x: say(level) }));
  const here = list.filter((c) => c.study.here);
  out.push(here.length === list.length ? w('d_allhere') : here.length ? w('d_here', { x: here.map((c) => tx(c.name)).join(', ') }) : w('d_nohere'));
  for (const p of PAIRS) {
    const lean = list.map((c) => { const [l, r] = p.ends.map((ids) => Math.max(...ids.map((i) => c.onet[i]))); return Math.abs(r - l) < 1 ? 0 : Math.sign(r - l); });
    if (lean.includes(-1) && lean.includes(1)) { out.push(list.map((c, i) => lean[i] && `${tx(c.name)} — ${tx(lean[i] < 0 ? p.a : p.b).toLowerCase()}`).filter(Boolean).join(', ')); if (out.length > 3) break; }
  }
  const same = list[0].skills.filter((s) => list.every((c) => c.skills.includes(s)));
  out.push(same.length ? w('d_same', { x: names('skills', same) }) : w('d_nosame'));
  return out;
}

// Полоска прогноза: от пессимистичного до оптимистичного, черта — базовый. max задаёт общий масштаб для списка.
export function rangeBar([base, opt, pes], max = opt) {
  const bar = h('div', { class: 'range', 'aria-hidden': 'true' }, h('i', {}), h('b', {}));
  bar.style.setProperty('--lo', pes / max); bar.style.setProperty('--mid', base / max); bar.style.setProperty('--hi', opt / max);
  return bar;
}

function viewCareer(c) {
  setFocus(c.id); // дальше город, сравнение и практика открываются уже для этой профессии
  const score = results();
  const link0 = `#/careers/${c.id}`;
  const study = OPPORTUNITIES.filter((o) => o.type === 'study' && c.dir && o.dirs.includes(c.dir));
  const work = OPPORTUNITIES.filter((o) => o.type === 'work' && c.dir && o.dirs.includes(c.dir));
  const trades = SECTORS.filter((s) => s.careers.includes(c.id));
  const signals = SIGNALS.filter((s) => s.careers.includes(c.id));
  const used = [...new Set([c.study.src, c.city.src, ...study.map((o) => o.src), ...work.map((o) => o.src), c.region || trades.length ? 'forecastPdf' : null, ...signals.map((s) => s.src), 'onet'])].filter((x) => SOURCES[x]);
  const orgs = (list) => h('ul', { class: 'lines' }, list.map((o) => h('li', {}, h('span', {}, h('b', {}, tx(o.name)), h('small', {}, tx(o.text), ' ', sourceLink(o.src))))));
  const away = c.dir ? PATHS.slice(1).map((p) => [p, p.cells(c.dir)]) : [];
  const fact = (k, ...body) => h('div', {}, h('dt', {}, w(k)), h('dd', {}, body));
  const parts = [
    ['brief', h('dl', { class: 'facts4' }, fact('b_study', h('p', {}, w(c.study.here ? 'b_yes' : 'b_no'))), fact('b_work', h('p', {}, w(work.length ? 'b_workYes' : 'b_workNo'))),
      fact('b_away', h('p', {}, away.length ? w('b_awayT') : w('awayNo'))), fact('b_now', h('p', {}, c.dir ? `${w('tryTask')}: ${tx(DIRECTIONS.find((d) => d.id === c.dir).task.title)}` : tx(c.tryit))))],
    ['day', h('ol', { class: 'steps' }, c.day.map((x) => h('li', {}, tx(x))))],
    ['need', h('dl', { class: 'facts4' }, [['skills', 'skills'], ['subjects', 'subjects'], ['place', 'env']].map(([k, key]) => h('div', {}, h('dt', {}, w(k)), h('dd', {}, h('p', {}, up(names(key, c[key])))))))],
    ['ways', [h('p', { class: 'big-p' }, tx(c.study.text), ' ', sourceLink(c.study.src)), study.length ? orgs(study) : null,
      h('h3', {}, w('away')), away.length ? [h('p', { class: 'muted' }, w('awayT', { x: tx(DIRECTIONS.find((d) => d.id === c.dir).name) })), h('ul', { class: 'lines' }, away.map(([p, x]) => h('li', {}, h('span', {}, h('b', {}, tx(p.name)),
        h('small', {}, tx(x.what.text), '. ', sourceLink(x.what.src)), h('small', {}, x.money ? [tx(x.money.text), '. ', sourceLink(x.money.src)] : [w('moneyNo'), '.'])))))] : h('p', { class: 'muted' }, w('awayNo')), textLink(w('cmp'), `#/compare/${c.dir || ''}`)]],
    ['city', [h('p', { class: 'big-p' }, tag(levelOf(c), w(levelOf(c))), ' ', tx(c.city.text), ' ', sourceLink(c.city.src)), h('h3', {}, w('who')), h('p', { class: 'muted' }, work.length ? w('whoT') : w('whoNo')), work.length ? orgs(work) : null, external(t('vacancies'), SEARCH, 'textlink'),
      c.dir ? [h('h3', {}, w('grow')), growthBlock(c.dir, tx(DIRECTIONS.find((d) => d.id === c.dir).name))] : null,
      trades.length ? [h('h3', {}, w('ind')), h('p', {}, trades.map((s) => tx(s.name)).join(', '), '. ', sourceLink('forecastPdf'))] : null]],
    ['tryT', h('ul', { class: 'lines' },
      c.dir ? h('li', {}, h('a', { class: 'line-go', href: `#/task/${c.dir}` }, h('span', {}, h('b', {}, w('tryTask')), h('small', {}, tx(DIRECTIONS.find((d) => d.id === c.dir).task.title))), icon('arrow'))) : null,
      h('li', {}, h('span', {}, h('b', {}, w('week')), h('small', {}, tx(c.tryit))), planButton({ key: `try-${c.id}`, term: 'short', text: tx(c.tryit), link: link0 })),
      h('li', {}, h('span', {}, h('b', {}, w('ask')), h('small', {}, tx(c.ask))), planButton({ key: `ask-${c.id}`, term: 'short', text: w('goalAsk', { x: tx(c.ask) }), link: link0 })))],
    ['hard', h('p', { class: 'quote' }, tx(c.hard))],
    ['demand', c.region ? [h('p', { class: 'huge-n' }, num(c.region.n[0]), h('small', {}, w('perTen'))), rangeBar(c.region.n),
      h('p', {}, `${num(c.region.n[2])} ${w('pes')}, ${num(c.region.n[1])} ${w('opt')}.`),
      h('p', { class: 'muted' }, w('demandT', { g: tx(c.region.group) }), ' ', c.region.near ? `${w('near')} ` : '', sourceLink('forecastPdf')), textLink(w('toFuture'), '#/future')]
      : [h('p', {}, w('noDemand'), ' ', sourceLink('forecastPdf')), textLink(w('toFuture'), '#/future')]],
    ['fut', signals.length ? h('ul', { class: 'lines' }, signals.map((s) => h('li', {}, h('span', {}, h('b', {}, tx(s.title)), h('small', {}, tx(s.text), ' ', sourceLink(s.src))), tag(s.kind, w(`k_${s.kind}`))))) : h('p', { class: 'muted' }, w('futNo'))],
    ['unk', [h('p', { class: 'muted' }, w('unkT')), h('ul', { class: 'lines' }, ['u1', 'u2', 'u3'].map((k) => h('li', {}, h('span', {}, w(k)), planButton({ key: `${k}-${c.id}`, term: 'mid', text: w('uGoal', { x: w(k), j: tx(c.name).toLowerCase() }), link: link0 }))))]],
    ['srcs', [h('p', { class: 'muted' }, w('noSrc')), h('ul', { class: 'lines srcs' }, used.map((k) => h('li', {}, external(SOURCES[k].title, SOURCES[k].url, ''), h('small', {}, w('checked', { d: showDate(SOURCES[k].checked) })))))]],
  ];
  const blocks = parts.map(([k, body]) => h('section', { class: `part ${k}` }, h('h2', {}, w(k)), body));
  const nav = h('nav', { class: 'toc', 'aria-label': w('nav') }, parts.map(([k], i) => h('button', { type: 'button', onclick: () => scrollToEl(blocks[i]) }, w(k))));
  return [h('section', { class: 'head job-head' }, h('div', { class: 'wrap' },
    h('div', {}, h('a', { class: 'textlink', href: '#/careers' }, icon('back'), w('back')), h('div', { class: 'job-name' }, sticker(c.id, 'big'), title(tx(c.name))), h('p', { class: 'big-p' }, up(tx(c.short)), '.'),
      h('div', { class: 'row' }, c.dir ? link(w('tryTask'), `#/task/${c.dir}`) : link(w('cmp'), '#/compare'), planButton(jobGoal(c)), textLink(w('vs'), `#/careers/vs/${c.id}/${similar(c, 1)[0].id}`)),
      score ? h('p', { class: 'accent' }, w('score', { n: score[c.id] })) : null),
    h('figure', {}, roseOf(c), h('figcaption', {}, h('b', {}, up(mostText(c))), h('span', {}, w('profileT'), ' ', sourceLink('onet')))))),
    h('div', { class: 'wrap article' }, nav, h('div', {}, blocks)),
    h('div', { class: 'wrap body' }, h('section', {}, h('h2', {}, w('alike')), h('ul', { class: 'index two' }, similar(c, 4).map((x) => h('li', {}, sticker(x.id), h('a', { href: `#/careers/${x.id}` }, h('strong', {}, tx(x.name)), h('span', {}, up(tx(x.short)))))))),
      c.dir ? nextStep(t('nav_city'), w('toCity'), `#/city/industries/${c.dir}`, 's-city') : nextStep(w('cmp'), w('onT'), '#/compare', 's-compare'))];
}
