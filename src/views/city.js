// Раздел 3. Мой город. Пять вкладок: #/city, #/city/industries, #/city/places, #/city/try, #/city/unknown.
import { INDICATORS, OPPORTUNITIES, PLACES } from '../../data/city.js';
import { DIRECTIONS, ORGS, directionById } from '../../data/directions.js';
import { CAREERS } from '../../data/careers.js';
import { optionName } from '../../data/compass.js';
import { taskState, PARTNERS, STAGES } from '../../data/practice.js';
import { focusDir } from '../journey.js';
import { load, save } from '../store.js';
import { h } from '../ui.js';
import { page, lead, button, link, textLink, external, sourceLink, planButton, tag, chips, tabs, icon, nextStep, photo, missing, sticker } from '../parts.js';
import { STORIES } from '../../data/growth.js';
import { growNote, growthBlock, story } from '../grow.js';
import { schoolFinder } from './try.js';
import { t, tx, words, up } from '../i18n.js';

export const W = {
  onIT: { ru: 'Какие профессии за ними стоят и с чего начать', kk: 'Олардың артында қандай мамандықтар тұр және неден бастау керек' },
  onI: { ru: 'Отрасли Балхаша', kk: 'Балқаш салалары' },
  onT: { ru: 'Город понятен. Теперь поставь рядом Караганду, Германию или Корею', kk: 'Қала түсінікті. Енді қасына Қарағанды, Германия немесе Кореяны қой' },
  miss6: { ru: 'Какие предприятия и мастера города готовы принимать школьников', kk: 'Қаланың қай кәсіпорындары мен шеберлері оқушыларды қабылдауға дайын' },
  related: { ru: 'Профессии этого направления', kk: 'Осы бағыттағы мамандықтар' },
  miss5: { ru: 'Когда в 2026–2027 учебном году будут профпробы', kk: '2026–2027 оқу жылында кәсіби сынама қашан болады' },
  miss4: { ru: 'Есть ли сейчас места для новичков на конкретном предприятии', kk: 'Нақты кәсіпорында қазір жаңадан бастаушыларға орын бар ма' },
  unkL: { ru: 'Мы искали и не нашли. Такие вопросы лучше всего задать человеку на месте.', kk: 'Іздедік, таппадық. Мұндай сұрақтарды сол жердегі адамға қойған дұрыс.' },
  unkT: { ru: 'Открытых данных об этом нет', kk: 'Бұл туралы ашық дерек жоқ' },
  tryL: { ru: 'Семь задач из семи отраслей. Решаешь здесь, отправляешь взрослому, которого знаешь, получаешь отзыв.', kk: 'Жеті саладан жеті есеп. Осында шығарып, таныс ересек адамға жібересің, пікір аласың.' },
  tryT: { ru: 'Задача на десять минут', kk: 'Он минуттық есеп' },
  more: { ru: 'Всё об этой отрасли', kk: 'Осы сала туралы бәрі' },
  noStudy: { ru: 'В колледжах города этому не учат. Посмотри другие пути.', kk: 'Қала колледждерінде бұған оқытпайды. Басқа жолдарды қара.' },
  c6: { ru: 'Куда здесь расти', kk: 'Мұнда қалай өсуге болады' },
  growT: { ru: 'Куда здесь расти', kk: 'Мұнда қалай өсуге болады' },
  growL: { ru: 'По опросу JUZ40, 57,4% школьников Казахстана не планируют возвращаться домой после учёбы. Главная причина: мало карьерного роста. Вот как росли люди в Балхаше.', kk: 'JUZ40 сауалнамасында Қазақстан оқушыларының 57,4%-ы оқудан кейін үйге қайтуды жоспарламайды. Басты себеп: мансап өсімі аз. Балқашта адамдар былай өсті.' },
  growGo: { ru: 'Посмотреть свою отрасль', kk: 'Өз салаңды көру' },
  costShare: { ru: 'Знаешь цену? Поделись', kk: 'Бағасын білесің бе? Бөліс' },
  costQ: { ru: 'Цена учёбы и общежитие: {x}', kk: 'Оқу бағасы және жатақхана: {x}' },
  tell: { ru: 'Вы взрослый и выросли в Балхаше? Расскажите свою историю', kk: 'Сіз ересексіз және Балқашта өстіңіз бе? Өз тарихыңызды айтыңыз' },
  c5: { ru: 'Первый шаг', kk: 'Алғашқы қадам' },
  c4: { ru: 'Учёба в городе', kk: 'Қаладағы оқу' },
  c3: { ru: 'Умения', kk: 'Дағдылар' },
  c2: { ru: 'Профессии', kk: 'Мамандықтар' },
  c1: { ru: 'Что известно', kk: 'Не белгілі' },
  indL: { ru: 'Выбери отрасль. Увидишь профессии, что для них нужно уметь, где этому учат в городе, куда можно вырасти и что сделать уже сейчас.', kk: 'Саланы таңда. Мамандықтарды, оларға не істей білу керегін, қалада қайда үйрететінін, қалай өсуге болатынын және қазір не істеуге болатынын көресің.' },
  indT: { ru: 'От отрасли к первому шагу', kk: 'Саладан алғашқы қадамға дейін' },
  km: { ru: 'почти 200 км по прямой', kk: 'тура сызықпен 200 км-ге жуық' },
  tab_unknown: { ru: 'Чего не знаем', kk: 'Нені білмейміз' },
  tab_try: { ru: 'Попробовать', kk: 'Байқап көру' },
  tab_places: { ru: 'Учёба и работа', kk: 'Оқу және жұмыс' },
  tab_industries: { ru: 'Отрасли', kk: 'Салалар' },
  tab_: { ru: 'Обзор', kk: 'Шолу' },
  tabsL: { ru: 'Что показать о городе', kk: 'Қала туралы не көрсету керек' },
  title: { ru: 'Мой город', kk: 'Менің қалам' },
  lead: { ru: 'Что есть в Балхаше, куда здесь можно расти, чего не хватает и что только обещают. У каждой цифры указаны период и источник.', kk: 'Балқашта не бар, мұнда қалай өсуге болады, не жетіспейді және нені тек уәде етеді. Әр санның кезеңі мен дереккөзі көрсетілген.' },
  map: { ru: 'Балхаш и Улькен на одном озере, но это не одно и то же', kk: 'Балқаш пен Үлкен бір көлде, бірақ бұл бір жер емес' },
  mapB: { ru: 'Балхаш', kk: 'Балқаш' }, mapU: { ru: 'Улькен', kk: 'Үлкен' },
  mapBt: { ru: 'Карагандинская область. Твой город, завод и четыре колледжа.', kk: 'Қарағанды облысы. Сенің қалаң, зауыт және төрт колледж.' },
  mapUt: { ru: 'Алматинская область. Рядом планируют атомную станцию. По прямой до Балхаша почти 200 км, по дороге больше.', kk: 'Алматы облысы. Жанында атом станциясы жоспарланған. Балқашқа тура сызықпен 200 км-ге жуық, жолмен көбірек.' },
  mapAlt: { ru: 'Контур озера Балхаш. Город Балхаш отмечен на северном берегу, посёлок Улькен на юго-западном.', kk: 'Балқаш көлінің сұлбасы. Балқаш қаласы солтүстік жағада, Үлкен ауылы оңтүстік-батыс жағада белгіленген.' },
  find: { ru: 'Найди возможность', kk: 'Мүмкіндікті тап' },
  findT: { ru: 'Выбери, что ищешь. Ярлык показывает, насколько мы в этом уверены.', kk: 'Не іздейтініңді таңда. Белгі бұған қаншалықты сенімді екенімізді көрсетеді.' },
  type: { ru: 'Что ищу', kk: 'Не іздеймін' }, dir: { ru: 'Направление', kk: 'Бағыт' }, level: { ru: 'Насколько точно', kk: 'Қаншалықты дәл' },
  all: { ru: 'Всё', kk: 'Бәрі' }, t_study: { ru: 'Учиться', kk: 'Оқу' }, t_work: { ru: 'Работать', kk: 'Жұмыс істеу' }, t_try: { ru: 'Попробовать', kk: 'Байқап көру' }, t_help: { ru: 'Помощь', kk: 'Көмек' }, t_future: { ru: 'Планы', kk: 'Жоспарлар' },
  verified: { ru: 'Есть источник', kk: 'Дереккөзі бар' }, general: { ru: 'Общие сведения', kk: 'Жалпы мәлімет' }, plan: { ru: 'План, ещё не работает', kk: 'Жоспар, әлі іске қосылмаған' },
  idea: { ru: 'Предложение, не подтверждено', kk: 'Ұсыныс, расталмаған' }, own: { ru: 'Учебное задание BAĞDAR', kk: 'BAĞDAR оқу тапсырмасы' },
  anyDir: { ru: 'Любое', kk: 'Кез келген' },
  found: { ru: 'Найдено: {n}', kk: 'Табылды: {n}' },
  noneT: { ru: 'Такого сочетания нет', kk: 'Мұндай үйлесім жоқ' },
  none: { ru: 'Мы не нашли подтверждённого варианта. Это не значит, что его нет в городе: спроси в школе или на Enbek.kz.', kk: 'Расталған нұсқа таппадық. Бұл қалада жоқ деген сөз емес: мектептен немесе Enbek.kz-тен сұра.' },
  reset: { ru: 'Сбросить фильтры', kk: 'Сүзгілерді алып тастау' },
  ask: { ru: 'Спроси', kk: 'Сұра' }, goal: { ru: '{n}: {x}', kk: '{n}: {x}' },
  open: { ru: 'Открыть', kk: 'Ашу' },
  miss1: { ru: 'Кого завод наймёт в 2027 году', kk: 'Зауыт 2027 жылы кімді алады' },
  miss2: { ru: 'Сколько выпускников колледжей нашли работу в городе', kk: 'Колледж түлектерінің қаншасы қалада жұмыс тапты' },
  miss3: { ru: 'Какая в Балхаше средняя зарплата: публикуют только по области', kk: 'Балқашта орташа жалақы қандай: тек облыс бойынша жарияланады' },
  missGoal: { ru: 'Узнать: {x}', kk: 'Білу: {x}' },
  cmp: { ru: 'Сравнить с другими путями', kk: 'Басқа жолдармен салыстыру' },
  colT: { ru: 'Сравнить два колледжа', kk: 'Екі колледжді салыстыру' },
  colL: { ru: 'Четыре колледжа Балхаша рядом: чему учат, были ли профпробы и что пока неизвестно. Об этом попросил школьник на нашем тесте.', kk: 'Балқаштың төрт колледжі қатар: неге оқытады, кәсіби сынама болды ма және әлі не белгісіз. Мұны тестіміздегі оқушы сұрады.' },
  colA: { ru: 'Первый колледж', kk: 'Бірінші колледж' }, colB: { ru: 'Второй колледж', kk: 'Екінші колледж' },
  r_what: { ru: 'Чему учат', kk: 'Неге оқытады' }, r_dirs: { ru: 'Специальности по отраслям BAĞDAR', kk: 'BAĞDAR салалары бойынша мамандықтар' },
  r_trial: { ru: 'Профпробы для школьников', kk: 'Оқушыларға кәсіби сынама' }, r_cost: { ru: 'Цена учёбы и общежитие', kk: 'Оқу бағасы және жатақхана' },
  r_where: { ru: 'Адрес и телефон', kk: 'Мекенжай және телефон' }, r_ask: { ru: 'Что спросить', kk: 'Не сұрау керек' }, r_us: { ru: 'Наша связь с колледжем', kk: 'Колледжбен байланысымыз' },
  trialYes: { ru: 'В графике {y} учебного года: {x}.', kk: '{y} оқу жылының кестесінде: {x}.' },
  trialNo: { ru: 'В графике, который мы нашли, профпроб этого колледжа нет. Спроси в колледже.', kk: 'Біз тапқан кестеде бұл колледждің кәсіби сынамасы жоқ. Колледжден сұра.' },
  costNo: { ru: 'Цену и места в общежитии мы ещё не узнали. Это не значит, что учёба бесплатная.', kk: 'Бағасын және жатақханадағы орынды әлі білмедік. Бұл оқу тегін дегенді білдірмейді.' },
  costGoal: { ru: 'Узнать в колледже: {x}, сколько стоит учёба без гранта и есть ли общежитие', kk: 'Колледжден білу: {x}, грантсыз оқу қанша тұрады және жатақхана бар ма' },
  usNote: { ru: 'Это не партнёрство: так мы честно отмечаем, писали ли колледжу.', kk: 'Бұл серіктестік емес: колледжге жаздық па, соны адал белгілейміз.' },
  sameCol: { ru: 'Выбран один и тот же колледж. Выбери второй, чтобы увидеть разницу.', kk: 'Бір колледж таңдалды. Айырмашылықты көру үшін екіншісін таңда.' },
};
const w = words(W);
const TYPES = ['study', 'work', 'try', 'help', 'future'];
const LEVELS = ['verified', 'general', 'plan', 'idea', 'own'];
const filter = { type: 'all', dir: '', level: 'all' }; // пустое направление: человек его ещё не выбирал

export const findOpportunities = ({ type = 'all', dir = 'all', level = 'all' }) => OPPORTUNITIES.filter((o) =>
  (type === 'all' || o.type === type) && (dir === 'all' || !o.dirs.length || o.dirs.includes(dir)) && (level === 'all' || o.level === level));

// Карта: контур озера, город и посёлок Улькен, между ними расстояние.
function map() {
  const pin = (id, name, kind) => {
    const el = h('i', { class: `spot ${kind}` }, h('b', {}, w(name)));
    el.style.setProperty('--x', PLACES[id].x / 1000); el.style.setProperty('--y', PLACES[id].y / 466);
    return el;
  };
  return h('section', { class: 'atlas' }, h('div', { class: 'chart', role: 'img', 'aria-label': w('mapAlt') }, h('div', { class: 'shape' }), h('i', { class: 'far' }, h('span', {}, w('km'))), pin('balkhash', 'mapB', 'now'), pin('ulken', 'mapU', 'plan')),
    h('div', {}, h('h2', {}, w('map')), h('p', {}, h('b', {}, w('mapB')), ' ', w('mapBt')), h('p', {}, h('b', {}, w('mapU')), ' ', w('mapUt'), ' ', sourceLink('osm'))));
}

function card(o) {
  const dirs = filter.dir === 'all' ? o.dirs : o.dirs.filter((x) => x === filter.dir);
  const org = ORGS[o.contact];
  const name = tx(o.name);
  return h('li', { class: 'place' }, h('div', {}, h('h3', {}, name), tag(o.level, w(o.level))), h('div', {}, h('p', {}, tx(o.text), ' ', sourceLink(o.src)),
    org ? h('p', { class: 'muted' }, icon('pin'), tx(org.address), ', ', h('a', { href: `tel:${org.phone.replace(/[^+\d]/g, '')}` }, org.phone)) : null,
    o.ask ? h('p', {}, h('b', {}, `${w('ask')}: `), tx(o.ask)) : null,
    o.type === 'try' || o.level === 'idea' || !o.dirs.length ? null : h('p', { class: 'muted' }, `${w('related')}: `, CAREERS.filter((c) => dirs.includes(c.dir)).map((c, i) => [i ? ', ' : '', h('a', { href: `#/careers/${c.id}` }, tx(c.name).toLowerCase())]))),
    h('div', { class: 'row' }, o.url ? external(w('open'), o.url, 'btn secondary') : o.href ? link(w('open'), o.href, 'secondary') : null,
      o.ask ? planButton({ key: `city-${o.id}`, term: o.level === 'plan' ? 'long' : 'short', text: w('goal', { n: name, x: tx(o.ask) }), link: '#/city/places' }) : null));
}

function explorer() {
  filter.dir ||= focusDir() || 'all';
  const list = h('ul', { class: 'places' });
  const count = h('p', { class: 'state', role: 'status' });
  const bars = h('div', { class: 'cats three-col' });
  const draw = () => {
    const found = findOpportunities(filter);
    count.textContent = w('found', { n: found.length });
    list.replaceChildren(...(found.length ? found.map(card) : [h('li', { class: 'empty' }, h('h3', {}, w('noneT')), h('p', {}, w('none')), button(w('reset'), reset, 'secondary'))]));
  };
  const drawBars = () => {
    const dir = h('select', { id: 'c-dir', onchange: (e) => { filter.dir = e.target.value; draw(); } },
      [['all', w('anyDir')], ...DIRECTIONS.map((d) => [d.id, tx(d.name)])].map(([v, n]) => h('option', { value: v }, n)));
    dir.value = filter.dir;
    bars.replaceChildren(
      h('div', {}, h('p', { class: 'label' }, w('type')), chips(w('type'), [['all', w('all')], ...TYPES.map((x) => [x, w(`t_${x}`)])], filter.type, (v) => { filter.type = v; draw(); })),
      h('div', {}, h('label', { for: 'c-dir' }, w('dir')), dir),
      h('div', {}, h('p', { class: 'label' }, w('level')), chips(w('level'), [['all', w('all')], ...LEVELS.map((x) => [x, w(x)])], filter.level, (v) => { filter.level = v; draw(); })));
  };
  function reset() { Object.assign(filter, { type: 'all', dir: 'all', level: 'all' }); drawBars(); draw(); }
  drawBars(); draw();
  return h('section', { class: 'explore' }, h('div', { class: 'duo' }, h('h2', {}, w('find')), h('p', {}, w('findT'))), bars, count, list);
}

// ---------- вкладки ----------
function overview() {
  return [h('section', {}, h('div', { class: 'duo' }, h('h2', {}, w('growT')), h('p', {}, w('growL'), ' ', sourceLink('juz40'))), h('ul', { class: 'figures grow' }, STORIES.filter((s) => s.id !== 'anode').map((s) => h('li', {}, story(s)))), growNote(), h('div', { class: 'row' }, textLink(w('growGo'), '#/city/industries'), textLink(w('tell'), '#/story'))),
  h('section', {}, h('ul', { class: 'figures' }, INDICATORS.map((x) => h('li', {},
    h('p', { class: 'tags' }, tag(x.scope, t(`scope_${x.scope}`)), ' ', tx(x.period)), h('strong', {}, tx(x.big)), h('p', {}, tx(x.unit)),
    h('p', { class: 'muted' }, tx(x.means), ' ', sourceLink(x.src)))))),
  map(), nextStep(w('onI'), w('onIT'), '#/city/industries', 's-city')];
}

// Цепочка: отрасль, профессии, умения, учёба, первый шаг.
function industries(id) {
  const d = directionById(id) || directionById(focusDir()) || DIRECTIONS[0];
  const jobs = CAREERS.filter((c) => c.dir === d.id);
  const skills = [...new Set(jobs.flatMap((c) => c.skills))];
  const study = d.places.filter((p) => p.org.phone);
  const cell = (n, ...body) => h('section', {}, h('h3', {}, w(`c${n}`)), body);
  return [h('section', { class: 'chain-box' }, h('div', { class: 'duo' }, h('h2', {}, w('indT')), h('p', {}, w('indL'))),
    h('div', { class: 'chain' },
      h('nav', { 'aria-label': w('tab_industries') }, DIRECTIONS.map((x) => h('a', { href: `#/city/industries/${x.id}`, 'aria-current': x === d ? 'page' : null }, tx(x.name), icon('arrow')))),
      h('div', { class: 'links' },
        cell(1, d.facts.map((f) => h('p', {}, f.big ? h('strong', {}, tx(f.big)) : null, tx(f.text), ' ', tag(f.scope, t(`scope_${f.scope}`)), ' ', sourceLink(f.src))), h('p', { class: 'muted' }, tx(d.limit), ' ', sourceLink(d.limitSrc))),
        cell(2, h('ul', { class: 'lines' }, jobs.map((c) => h('li', {}, h('a', { class: 'line-go', href: `#/careers/${c.id}` }, h('span', {}, h('b', {}, tx(c.name)), h('small', {}, up(tx(c.short)))), icon('arrow')))))),
        cell(3, h('p', {}, up(skills.map((x) => tx(optionName('skills', x)).toLowerCase()).join(', ')), '.')),
        cell(4, study.length ? h('ul', { class: 'lines' }, study.map((p) => h('li', {}, h('span', {}, h('b', {}, tx(p.org.name)), h('small', {}, tx(p.what), '. ', tx(p.org.address), ' ', sourceLink(p.org.src)))))) : h('p', {}, w('noStudy')), textLink(w('cmp'), `#/compare/${d.id}`)),
        cell(6, growthBlock(d.id, tx(d.name))),
        cell(5, h('p', {}, tx(d.task.title)), h('div', { class: 'row' }, link(t('tryTask'), `#/task/${d.id}`), textLink(w('more'), `#/d/${d.id}`)))))),
  nextStep(w('cmp'), w('onT'), `#/compare/${d.id}`, 's-compare')];
}

// Рядом с задачей видно, на каком она шаге. Нетронутую никак не отмечаем.
const state = (dir) => { const s = taskState(load(), dir); return s === 'free' ? null : h('em', { class: `scope ${s}` }, t(`my_${s}`)); };
export const workshops = () => h('ol', { class: 'shops' }, DIRECTIONS.map((d) => h('li', {}, h('a', { href: `#/task/${d.id}` }, sticker(d.id), h('small', {}, tx(d.name)), h('strong', {}, tx(d.task.title), state(d.id)), icon('arrow')))));

const tryOut = () => [h('section', {}, h('div', { class: 'duo' }, h('h2', {}, w('tryT')), h('p', {}, w('tryL'))), workshops()), schoolFinder()];

const unknown = () => [h('section', {}, h('div', { class: 'duo' }, h('h2', {}, w('unkT')), h('p', {}, w('unkL'))),
  h('ul', { class: 'holes' }, [1, 2, 3, 4, 5, 6].map((n) => h('li', {}, h('span', {}, w(`miss${n}`), '?'), planButton({ key: `miss-${n}`, term: 'mid', text: w('missGoal', { x: w(`miss${n}`) }), link: '#/city/unknown' }))))),
  nextStep(w('cmp'), w('onT'), '#/compare', 's-compare')];

// Сравнение колледжей. Только то, что есть в данных; чего не знаем, пишем прямо.
const COLLEGES = Object.keys(ORGS);
const pickedCols = ['PTK', 'BTK'];
export function collegeFacts(key) {
  const org = ORGS[key], opp = OPPORTUNITIES.find((o) => o.contact === key);
  const dirs = DIRECTIONS.filter((d) => d.places.some((p) => p.org === org));
  const trials = dirs.filter((d) => d.inTrials && key === 'PTK'); // график профпроб в данных только у колледжа «Казахмыс»
  const partner = PARTNERS.find((p) => p.org === key);
  return { org, opp, dirs: dirs.map((d) => ({ d, what: d.places.find((p) => p.org === org).what })), trials, stage: partner ? STAGES[partner.stage] : null };
}
function colleges() {
  const table = h('div', { class: 'col-table' });
  const note = h('p', { class: 'state', role: 'status' });
  const cell = (cls, ...body) => h('div', { class: `cell ${cls}` }, body);
  const draw = () => {
    const both = pickedCols.map(collegeFacts);
    note.textContent = pickedCols[0] === pickedCols[1] ? w('sameCol') : '';
    const row = (id, fn) => h('section', { class: 'cmp' }, h('h3', {}, w(`r_${id}`)), both.map(fn));
    table.replaceChildren(h('div', { class: 'cmp cmp-head' }, h('span', {}), both.map((x) => h('strong', {}, tx(x.org.name)))),
      row('what', (x) => cell('ok', h('p', {}, tx(x.opp.text)), h('small', {}, sourceLink(x.opp.src)))),
      row('dirs', (x) => cell('ok', h('ul', {}, x.dirs.map(({ d, what }) => h('li', {}, h('a', { href: `#/city/industries/${d.id}` }, tx(d.name)), ': ', tx(what)))), h('small', {}, sourceLink(x.org.src)))),
      row('trial', (x) => (x.trials.length ? cell('ok', h('p', {}, w('trialYes', { y: '2025–2026', x: x.trials.map((d) => tx(d.name).toLowerCase()).join(', ') })), h('small', {}, sourceLink('ptkTrials')))
        : cell('no', h('p', {}, w('trialNo'))))),
      row('cost', (x) => cell(x.org.cost ? 'tip' : 'no', x.org.cost ? [h('p', {}, tx(x.org.cost)), h('small', {}, sourceLink(x.org.costSrc))] : h('p', {}, w('costNo')), planButton({ key: `col-cost-${x.opp.id}`, term: 'short', text: w('costGoal', { x: tx(x.org.name) }), link: '#/city/places' }),
        h('p', { class: 'cell-share' }, textLink(w('costShare'), `#/share/new/${encodeURIComponent(w('costQ', { x: tx(x.org.name) }))}`)))),
      row('where', (x) => cell('ok', h('p', {}, tx(x.org.address), ', ', h('a', { href: `tel:${x.org.phone.replace(/[^+\d]/g, '')}` }, x.org.phone)), h('small', {}, sourceLink(x.org.src)))),
      row('ask', (x) => cell('tip', h('p', {}, tx(x.opp.ask)), planButton({ key: `city-${x.opp.id}`, term: 'short', text: w('goal', { n: tx(x.opp.name), x: tx(x.opp.ask) }), link: '#/city/places' }))),
      row('us', (x) => cell(x.stage ? 'tip' : 'no', h('p', {}, x.stage ? up(tx(x.stage)) : '—'))), h('p', { class: 'muted' }, w('usNote')));
  };
  const pick = (i, id, label) => {
    const sel = h('select', { id, onchange: (e) => { pickedCols[i] = e.target.value; draw(); } }, COLLEGES.map((k) => h('option', { value: k }, tx(ORGS[k].name))));
    sel.value = pickedCols[i];
    return h('div', {}, h('label', { for: id }, label), sel);
  };
  draw();
  return h('section', { class: 'colleges' }, h('div', { class: 'duo' }, h('h2', {}, w('colT')), h('p', {}, w('colL'))),
    h('div', { class: 'cats col-pick' }, pick(0, 'col-a', w('colA')), pick(1, 'col-b', w('colB'))), note, table);
}

const TABS = { '': overview, industries, places: () => [explorer(), colleges(), nextStep(w('cmp'), w('onT'), '#/compare', 's-compare')], try: tryOut, unknown };
export function viewCity(tab = '', id) {
  if (!Object.hasOwn(TABS, tab)) return missing();
  if (!load().seenCity) save({ seenCity: true });
  const href = (x) => (x ? `#/city/${x}` : '#/city');
  return [h('section', { class: 'city-top' }, photo('c-lake'), h('div', { class: 'wrap' }, lead(w('title'), w('lead')))),
    h('div', { class: 'wrap body city' }, tabs(w('tabsL'), Object.keys(TABS).map((x) => [href(x), w(`tab_${x}`)]), href(tab), 'five'), TABS[tab](id))];
}
