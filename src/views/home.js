// Главная: рвущееся небо, что такое BAĞDAR, шесть шагов маршрута одной полосой и ночь в конце.
import { h, svg, calm } from '../ui.js';
import { tear } from '../tear.js';
import { icon, link, photo, reveal, slab, sticker, textLink } from '../parts.js';
import { t, tx, words } from '../i18n.js';
import { load, save } from '../store.js';

export const W = {
  hint: { ru: 'Проведи по небу: оно рвётся', kk: 'Аспанды сипап көр: ол жыртылады' },
  art: { ru: 'Шокан Уалиханов смотрит сквозь озеро Балхаш', kk: 'Шоқан Уәлиханов Балқаш көлі арқылы қарап тұр' },
  for: { ru: 'Для старшеклассников Балхаша', kk: 'Балқаштың жоғары сынып оқушыларына' },
  h1a: { ru: 'Твоё будущее,', kk: 'Сенің болашағың,' }, h1b: { ru: 'твоё направление', kk: 'сенің бағытың' },
  what: { ru: 'Остаться, уехать или вернуться? Посмотри, куда можно расти в Балхаше, сравни с другими городами и странами, попробуй рабочую задачу и составь план. Решаешь ты.', kk: 'Қалу, кету әлде қайтып келу? Балқашта қалай өсуге болатынын көр, басқа қалалармен және елдермен салыстыр, жұмыс есебін байқап көр де, жоспар құр. Шешім сенікі.' },
  start: { ru: 'Что есть в Балхаше', kk: 'Балқашта не бар' }, quiz: { ru: 'Пройти Компас, 6 минут', kk: 'Компастан өту, 6 минут' }, more: { ru: 'Продолжить Компас', kk: 'Компасты жалғастыру' }, see: { ru: 'Мой результат', kk: 'Менің нәтижем' },
  time: { ru: 'Без регистрации', kk: 'Тіркеусіз' },
  know: { ru: 'Уже знаю профессию', kk: 'Мамандығымды білемін' }, here: { ru: 'Куда здесь расти', kk: 'Мұнда қалай өсуге болады' }, ahead: { ru: 'Посмотреть прогноз до 2035 года', kk: '2035 жылға дейінгі болжамды көру' },
  strip: { ru: 'Профессии в каталоге', kk: 'Каталогтағы мамандықтар' },
  tabs: { ru: 'Разделы BAĞDAR', kk: 'BAĞDAR бөлімдері' }, open: { ru: 'Открыть раздел', kk: 'Бөлімді ашу' },
  three: { ru: 'Путь можно собрать самому', kk: 'Жолыңды өзің құрастыра аласың' },
  threeT: { ru: 'Можно начать с колледжа в Балхаше, продолжить в другом городе и вернуться с опытом. Или выбрать что-то одно. Порядок можно поменять позже, а мы покажем, что известно о каждом шаге и чего пока никто не знает.', kk: 'Балқаштағы колледжден бастап, басқа қалада жалғастырып, тәжірибемен оралуға болады. Немесе біреуін ғана таңдауға болады. Ретін кейін өзгертесің, ал біз әр қадам туралы не белгілі және нені әзірге ешкім білмейтінін көрсетеміз.' },
  stay: { ru: 'Учиться и работать в Балхаше', kk: 'Балқашта оқып, жұмыс істеу' }, stayT: { ru: 'Четыре колледжа, завод, школы и больница рядом с домом. Истории тех, кто здесь вырос, и честно о том, чего не хватает.', kk: 'Үй жанындағы төрт колледж, зауыт, мектептер мен аурухана. Осында өскен адамдардың тарихы және не жетіспейтіні туралы ашық сөз.' },
  go: { ru: 'Учиться в другом городе или стране', kk: 'Басқа қалада не елде оқу' }, goT: { ru: 'Караганда, Германия, Корея. Сколько стоит, какой нужен язык и кто за это платит.', kk: 'Қарағанды, Германия, Корея. Қанша тұрады, қандай тіл керек және оны кім төлейді.' },
  back: { ru: 'Вернуться с опытом', kk: 'Тәжірибемен оралу' }, backT: { ru: 'Отучиться в другом месте и приехать домой с профессией. Что для этого узнать заранее.', kk: 'Басқа жерде оқып, үйге мамандықпен келу. Ол үшін алдын ала нені білу керек.' },
  l_stay: { ru: 'Что есть в городе', kk: 'Қалада не бар' }, l_go: { ru: 'Сравнить пути', kk: 'Жолдарды салыстыру' }, l_back: { ru: 'Что узнать заранее', kk: 'Алдын ала нені білу керек' },
  n1: { ru: 'Днём звёзд не видно.', kk: 'Күндіз жұлдыз көрінбейді.' }, n2: { ru: 'Но они на месте', kk: 'Бірақ олар орнында' },
  nT: { ru: 'По Темірқазық, Полярной звезде, в степи находили дорогу. Твой ориентир тоже уже есть. Осталось его разглядеть.', kk: 'Далада жолды Темірқазықтан тапқан. Сенің бағдарың да бар. Енді соны көре білу ғана қалды.' },
  nS: { ru: 'Небо над Балхашем, 19 декабря 2026 года, 22:00, взгляд на север. В круге Темірқазық.', kk: 'Балқаш аспаны, 2026 жылғы 19 желтоқсан, 22:00, солтүстікке қарағанда. Шеңберде Темірқазық.' },
  sample: { ru: 'Пример', kk: 'Мысал' }, mine: { ru: 'Твой результат', kk: 'Сенің нәтижең' },
  seekL: { ru: 'Кем хочешь стать? Покажем, что для этого есть в Балхаше', kk: 'Кім болғың келеді? Ол үшін Балқашта не барын көрсетеміз' },
  seekPh: { ru: 'сварщик…', kk: 'аспаз…' }, seekGo: { ru: 'Найти', kk: 'Табу' },
  seekAsk: { ru: 'или задай вопрос BAĞDAR', kk: 'не BAĞDAR-ға сұрақ қой' },
};
const w = words(W);
const L = (ru, kk) => ({ ru, kk });

// Вкладки главной. Четыре пункта рассказывают, что внутри. draw берёт настоящие данные раздела для карточки с графиком.
export const TABS = [
  { id: 'city', pic: 's-city', tab: L('Мой город', 'Менің қалам'), name: L('Узнать, что есть в Балхаше', 'Балқашта не барын білу'),
    text: L('Колледжи, завод, больница, профпробы и планы. Как росли те, кто остался или вернулся, и чего городу не хватает.', 'Колледждер, зауыт, аурухана, кәсіби сынамалар және жоспарлар. Қалған не қайтып келген адам қалай өсті және қалаға не жетіспейді.'),
    items: [['flag', L('Куда расти', 'Қалай өсу'), L('пути людей из города', 'қала адамдарының жолы')], ['layers', L('Отрасли', 'Салалар'), L('от дела к профессии и учёбе', 'істен мамандық пен оқуға дейін')], ['eye', L('Ярлыки', 'Белгілер'), L('есть источник, план или пробел', 'дереккөзі бар, жоспар не олқылық')], ['chart', L('Цифры', 'Сандар'), L('с датой и источником', 'күні мен дереккөзі бар')]],
    draw: async () => { const { OPPORTUNITIES } = await import('../../data/city.js'); const n = (x) => OPPORTUNITIES.filter((o) => o.type === x).length;
      return { tag: L2('Больше всего в каталоге', 'Каталогта ең көбі'), bars: [['study', 'Учёба', 'Оқу'], ['work', 'Работа', 'Жұмыс'], ['try', 'Пробы', 'Сынама'], ['help', 'Помощь', 'Көмек'], ['future', 'Планы', 'Жоспар']].map(([id, ru, kk]) => [tx(L(ru, kk)), n(id)]) }; } },
  { id: 'compare', pic: 's-compare', tab: L('Сравнение', 'Салыстыру'), name: L('Сравнить пути честно', 'Жолдарды әділ салыстыру'),
    text: L('Балхаш, Караганда, Германия и Корея отвечают на пятнадцать одинаковых вопросов. Победителя нет: наверх поднимается то, что важно тебе.', 'Балқаш, Қарағанды, Германия және Корея бірдей он бес сұраққа жауап береді. Жеңімпаз жоқ: саған маңыздысы жоғары көтеріледі.'),
    items: [['flag', L('Твои приоритеты', 'Сенің басымдықтарың'), L('важное видно первым', 'маңыздысы бірінші көрінеді')], ['swap', L('Отличия', 'Айырмашылық'), L('коротко о главном', 'ең бастысы қысқаша')], ['eye', L('Пробелы', 'Олқылықтар'), L('где данных пока нет', 'дерек әзірге жоқ жерлер')], ['ask', L('Вопросы', 'Сұрақтар'), L('кого и о чём спросить', 'кімнен не сұрау керек')]],
    draw: async () => { const { PATHS, countSourced } = await import('../../data/paths.js'); const at = load().compare.dir || 'auto';
      return { tag: L2('Больше всего подтверждённых ответов', 'Расталған жауаптың көбі'), bars: PATHS.map((p) => [tx(p.name).split(':')[0].split(' ').pop(), countSourced(p.id, at)]), max: 15 }; } },
  { id: 'try', pic: 's-try', tab: L('Практика', 'Тәжірибе'), name: L('Попробовать на деле', 'Іс жүзінде байқап көру'),
    text: L('Решаешь короткую рабочую задачу, отправляешь её взрослому, которого знаешь, и получаешь отзыв. Статус меняется, только когда он правда ответил.', 'Қысқа жұмыс есебін шығарып, таныс ересек адамға жібересің және пікір аласың. Күйі ол шынымен жауап бергенде ғана өзгереді.'),
    items: [['hand', L('Семь задач', 'Жеті есеп'), L('с моделью, которую можно крутить', 'өзің басқаратын моделі бар')], ['clock', L('Десять минут', 'Он минут'), L('без регистрации', 'тіркеусіз')], ['check', L('Честный статус', 'Шынайы күй'), L('видно, получен ли ответ', 'жауап жетті ме, көрінеді')], ['ask', L('Отзыв', 'Пікір'), L('от живого человека', 'тірі адамнан')]],
    draw: async () => { const { STATES, taskState } = await import('../../data/practice.js'); const { DIRECTIONS } = await import('../../data/directions.js'); const all = DIRECTIONS.map((d) => taskState(load(), d.id));
      return { tag: L2('Твои семь задач, больше всего', 'Жеті есебің, ең көбі'), bars: STATES.map((s) => [t(`my_${s}`), all.filter((x) => x === s).length]), max: 7 }; } },
  { id: 'plan', pic: 's-plan', tab: L('Мой план', 'Жоспарым'), name: L('Собрать свой маршрут', 'Өз маршрутыңды құру'),
    text: L('Профессии, вопросы и пробы из всех разделов складываются в план на месяц, до конца школы и после неё.', 'Барлық бөлімдегі мамандықтар, сұрақтар мен сынамалар бір айға, мектеп біткенше және одан кейінге арналған жоспарға жиналады.'),
    items: [['spark', L('Подсказки', 'Кеңестер'), L('по твоим ответам', 'жауаптарыңа қарай')], ['plus', L('Свои цели', 'Өз мақсаттарың'), L('добавляй и двигай', 'қосып, жылжыта бер')], ['check', L('Прогресс', 'Ілгерілеу'), L('видно, что уже сделано', 'не істелгені көрінеді')], ['ask', L('Разговор', 'Әңгіме'), L('скопируй и покажи родителям', 'көшіріп, ата-анаңа көрсет')]],
    draw: async () => { const { IDEAS } = await import('./plan.js'); const { plan } = load(); const list = plan.length ? plan : IDEAS;
      return { tag: plan.length ? L2('Больше всего твоих шагов', 'Қадамдарыңның көбі') : L2('Больше всего готовых шагов', 'Дайын қадамдардың көбі'), bars: [['short', 'Месяц', 'Бір ай'], ['mid', 'До конца школы', 'Мектеп біткенше'], ['long', 'После', 'Кейін']].map(([id, ru, kk]) => [tx(L(ru, kk)), list.filter((g) => g.term === id).length]) }; } },
  { id: 'compass', pic: 's-compass', tab: L('Компас', 'Компас'), name: L('Понять, что тебе по душе', 'Саған не ұнайтынын түсіну'),
    text: L('Двадцать коротких вопросов об интересах, сильных сторонах и ценностях. С каждым ответом бумага рвётся шире и открывает картину.', 'Қызығушылық, мықты жақтар және құндылықтар туралы жиырма қысқа сұрақ. Әр жауап сайын қағаз кеңірек жыртылып, сурет ашыла береді.'),
    items: [['eye', L('Шесть интересов', 'Алты қызығушылық'), L('видно, какой сильнее', 'қайсысы күшті екені көрінеді')], ['list', L('Причины', 'Себептері'), L('откуда взялся каждый балл', 'әр балл қайдан шықты')], ['ask', L('Сомнения', 'Күмәндар'), L('что стоит перепроверить', 'нені қайта тексерген жөн')], ['layers', L('Профессии', 'Мамандықтар'), L('от трёх до пяти на старт', 'бастауға үштен беске дейін')]],
    draw: async () => { const { TYPES } = await import('../../data/compass.js'); const { typeScores } = await import('../match.js'); const a = load().compass; const v = a.day ? typeScores(a.answers).map((x) => Math.round(x * 6)) : [5, 4, 1, 2, 1, 3];
      return { tag: w(a.day ? 'mine' : 'sample'), bars: TYPES.map((x, i) => [tx(x.name).toLowerCase(), v[i]]), max: 6 }; } },
  { id: 'careers', pic: 's-careers', tab: L('Профессии', 'Мамандықтар'), name: L('Увидеть работу изнутри', 'Жұмысты ішінен көру'),
    text: L('Шестнадцать профессий: обычный день, трудные стороны, где учат и что известно в Балхаше.', 'Он алты мамандық: кәдімгі күн, қиын жақтары, қайда үйретеді және Балқашта не белгілі.'),
    items: [['clock', L('Обычный день', 'Кәдімгі күн'), L('что человек делает с утра', 'адам таңнан бастап не істейді')], ['swap', L('Сравнение', 'Салыстыру'), L('до трёх профессий рядом', 'үш мамандыққа дейін қатар')], ['book', L('Учёба', 'Оқу'), L('где учат и сколько лет', 'қайда және неше жыл')], ['hand', L('Проба', 'Сынама'), L('задача на десять минут', 'он минуттық есеп')]],
    draw: async () => { const { CAREERS } = await import('../../data/careers.js'); const list = CAREERS.filter((c) => c.region).sort((a, b) => b.region.n[0] - a.region.n[0]).slice(0, 6);
      return { tag: L2('Прогноз области до 2035 года, первое место', '2035 жылға дейінгі облыс болжамы, бірінші орын'), bars: list.map((c) => [tx(c.name).toLowerCase(), c.region.n[0]]) }; } },
];
function L2(ru, kk) { return tx({ ru, kk }); }

// Карточка с графиком: столбики меняются вместе с вкладкой.
function chart() {
  const box = h('div', { class: 'glass', 'aria-hidden': 'true' });
  return { box, show({ tag, bars, max }) {
    const top = max || Math.max(...bars.map(([, v]) => v), 1), hi = bars.reduce((m, [, v], i) => (v > bars[m][1] ? i : m), 0);
    const short = bars.every(([name]) => name.length < 6); // длинные названия под узкие столбики не влезают, тогда пишем только лидера
    const cols = bars.map(([name, v], i) => { const li = h('li', { class: i === hi ? 'hi' : null }, h('i', {}), short ? h('span', {}, name) : null); li.style.setProperty('--p', Math.max(.03, v / top)); li.style.setProperty('--i', i); return li; });
    const line = h('b', { class: 'guide' }, short ? tag : `${tag}: ${bars[hi][0]}`);
    box.replaceChildren(h('div', { class: 'glass-in' }, line, h('ol', {}, cols)));
    requestAnimationFrame(() => requestAnimationFrame(() => box.firstChild.classList.add('up')));
  } };
}

const HOLD = 6000; // сколько миллисекунд показываем вкладку, пока человек сам не выбрал другую
function features() {
  let at = 0, auto = !calm(), left = HOLD, last = 0, paused = false;
  const pic = h('div', { class: 'shot' });
  const card = chart();
  const words1 = h('div', { class: 'feat-words', role: 'tabpanel', id: 'feat' });
  const bar = h('div', { class: 'tabs six', role: 'tablist', 'aria-label': w('tabs') }, h('i', { class: 'slab' }));
  bar.style.setProperty('--n', TABS.length);
  const btns = TABS.map((x, i) => h('button', { type: 'button', role: 'tab', 'aria-controls': 'feat', onclick: () => { auto = false; bar.classList.remove('auto'); go(i); },
    onkeydown: (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { auto = false; bar.classList.remove('auto'); go((at + d + TABS.length) % TABS.length); btns[at].focus(); } } }, tx(x.tab)));
  bar.append(...btns, h('i', { class: 'run' }));
  const place = slab(bar);
  const text = (x) => [h('div', {}, h('h2', {}, tx(x.name)), h('p', {}, tx(x.text)), link(w('open'), `#/${x.id}`)),
    h('ul', { class: 'feat-items' }, x.items.map(([i, a, b]) => h('li', {}, icon(i), h('b', {}, tx(a)), h('span', {}, tx(b)))))];
  function go(i, first) {
    at = i; left = HOLD;
    bar.style.setProperty('--run', 0);
    btns.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; }); place();
    if (!first) { const b = btns[i]; bar.scrollTo({ left: b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' }); }
    const x = TABS[i];
    const swap = () => { words1.replaceChildren(...text(x)); words1.classList.remove('out'); };
    if (first || calm()) swap(); else { words1.classList.add('out'); setTimeout(() => at === i && swap(), 260); }
    const img = photo(x.pic); img.loading = 'eager';
    pic.append(img); img.decode?.().catch(() => {}).then(() => { img.classList.add('on'); setTimeout(() => { while (pic.children.length > 1 && pic.firstChild !== img) pic.firstChild.remove(); }, 700); });
    x.draw().then((d) => at === i && card.show(d)).catch(() => {});
  }
  const root = h('section', { class: 'features' }, h('div', { class: 'feat-text' }, bar, words1), h('div', { class: 'feat-pic' }, pic, card.box));
  bar.addEventListener('pointerenter', () => { paused = true; }); bar.addEventListener('pointerleave', () => { paused = false; });
  root.addEventListener('focusin', () => { paused = true; }); root.addEventListener('focusout', () => { paused = false; });
  root.addEventListener('pointermove', (e) => {
    if (calm() || e.pointerType !== 'mouse') return;
    const r = root.getBoundingClientRect(); root.style.setProperty('--mx', (e.clientX - r.left) / r.width - .5); root.style.setProperty('--my', (e.clientY - r.top) / r.height - .5);
  });
  go(0, true);
  if (auto) {
    bar.classList.add('auto');
    const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting && auto) { last = performance.now(); requestAnimationFrame(step); } else last = 0; }, { threshold: .4 });
    const step = (now) => {
      if (!root.isConnected) { eye.disconnect(); return; }
      if (!auto || !last) return;
      if (!paused) left -= Math.min(100, now - last);
      last = now; bar.style.setProperty('--run', 1 - Math.max(0, left) / HOLD);
      if (left <= 0) go((at + 1) % TABS.length);
      requestAnimationFrame(step);
    };
    eye.observe(root);
  }
  return root;
}

// Бегущая строка: шестнадцать профессий, каждая ведёт на свою страницу.
function strip() {
  const row = h('div', { class: 'strip-in' });
  import('../../data/careers.js').then(({ CAREERS }) => {
    const set = (copy) => h('ul', copy ? { 'aria-hidden': 'true' } : {}, CAREERS.map((c, i) => h('li', {}, h('a', { href: `#/careers/${c.id}`, class: `s${i % 4}`, tabindex: copy ? -1 : null }, sticker(c.id), tx(c.name)))));
    row.replaceChildren(set(false), ...(calm() ? [] : [set(true)]));
  }).catch(() => {});
  return h('nav', { class: 'strip', 'aria-label': w('strip') }, row);
}

// Бумажный самолётик вылетает из разрыва и чертит свой маршрут.
const ROUTE = 'M846 150C960 170 985 300 905 330C830 356 790 290 850 262C930 226 1010 400 880 440C820 458 790 462 752 462';
const flyer = () => svg(`<svg class="flyer" viewBox="0 0 1000 520" aria-hidden="true"><mask id="way"><path d="${ROUTE}" pathLength="1" class="way"/></mask><path d="${ROUTE}" class="trail" mask="url(#way)"/>
  <g class="paper"><path d="M-30 -16L34 0L-30 16L-18 0z" fill="#fff"/><path d="M-18 0L34 0L-30 16z" fill="#cfe0f3"/><path d="M-18 0L-22 12L-8 8z" fill="#9db9d8"/>
  ${calm() ? '<animateTransform attributeName="transform" type="translate" values="752 462" dur="1s" fill="freeze"/>' : `<animateMotion dur="9s" begin="0s" fill="freeze" rotate="auto" calcMode="spline" keyTimes="0;1" keySplines=".4 0 .3 1" path="${ROUTE}"/>`}</g></svg>`);

// Поиск прямо на главной: человек пишет профессию своими словами и попадает на #/find.
function seek() {
  const input = h('input', { id: 'home-find', type: 'search', maxlength: 60, autocomplete: 'off', enterkeyhint: 'search', placeholder: w('seekPh') });
  return h('form', { class: 'seek home-seek', role: 'search', onsubmit: (e) => { e.preventDefault(); location.hash = `#/find/${encodeURIComponent(input.value.trim())}`; } },
    h('label', { for: 'home-find' }, w('seekL')), h('div', {}, input, h('button', { type: 'submit', class: 'btn primary' }, w('seekGo'))),
    h('p', { class: 'home-ask' }, textLink(w('seekAsk'), '#/ai')));
}

const lines = (...parts) => parts.map((x, i) => { const s = h('span', { class: 'mask' }, h('span', {}, x)); s.style.setProperty('--i', i); return [s, ' ']; });

export function viewHome() {
  const { compass, compare } = load();
  const began = Object.keys(compass.answers).length > 0;
  const [label, to] = compass.day ? ['see', '#/compass/result'] : began ? ['more', '#/compass'] : ['start', '#/city'];
  const hint = h('p', { class: 'hint' }, w('hint'));
  const sky = h('div', { class: 'hero-sky' });
  const hero = h('section', { class: 'hero frame' }, sky, flyer(),
    h('div', { class: 'hero-text' }, h('h1', { tabindex: '-1' }, lines(w('h1a'), w('h1b'))), h('p', { class: 'tagline', lang: 'en' }, 'Your future, your direction'),
      h('div', { class: 'row' }, link(w(label), to, 'sun'), h('span', {}, w('time')))),
    hint, h('p', { class: 'credit' }, w('art')));
  const night = h('div', { class: 'night-sky', 'aria-hidden': 'true' });
  // На телефоне озеро поднимаем, чтобы под ним поместился заголовок.
  requestAnimationFrame(() => { tear(sky, { up: (wide) => (wide < 1 ? .22 : 0), onmove: () => hint.classList.add('gone') }); tear(night, { split: true, delay: .2 }); });
  const pair = (a, b, pr) => () => save({ compare: { ...compare, a, b, pr: compare.pr || pr } });
  const way = (id, pic, href, onclick) => h('li', {}, h('a', { href, onclick }, photo(pic), h('h3', {}, w(id)), h('p', {}, w(`${id}T`)), h('span', { class: 'textlink' }, w(`l_${id}`), icon('arrow'))));
  const three = [way('stay', 'p-stay', '#/city'), way('go', 'p-go', '#/compare', pair('karaganda', 'germany', [])), way('back', 'p-back', '#/compare/return')];
  const feats = features();
  reveal(feats.querySelector('.feat-text'), feats.querySelector('.feat-pic'), ...three);
  const top = new IntersectionObserver(([e]) => { if (!hero.isConnected) { top.disconnect(); return; } document.body.classList.toggle('past', !e.isIntersecting); }, { rootMargin: '-80px 0px 0px 0px' });
  top.observe(hero);
  return [hero,
    h('section', { class: 'intro wrap' }, h('p', { class: 'note-hand' }, w('for')), h('p', { class: 'say' }, w('what')), seek(), h('p', { class: 'row' }, textLink(w('here'), '#/city/industries'), textLink(w('know'), '#/careers'), began ? null : textLink(w('quiz'), '#/compass'))),
    strip(), feats,
    h('section', { class: 'three wrap' }, h('div', { class: 'duo' }, h('h2', {}, w('three')), h('p', {}, w('threeT'))), h('ul', {}, three)),
    h('section', { class: 'night frame' }, night, h('div', { class: 'night-text' }, h('h2', {}, lines(w('n1'), w('n2'))),
      h('div', {}, h('p', {}, w('nT'), h('small', {}, w('nS'))), h('div', { class: 'row' }, link(w(label), to, 'white'), textLink(w('ahead'), '#/future')))))];
}
