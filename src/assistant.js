// Помощник BAĞDAR: отвечает на вопрос только тем, что лежит в базе сайта, и к каждому факту прикладывает источник.
// Нейросети здесь нет. Это поиск по данным и правила: про колледжи, цены, зарплаты, вакансии, приём, профпробы и другие города.
// Чего в базе нет, помощник так и говорит. Ответ собирается из частей { text, src, scope, href, label }.
import { CAREERS, careerById } from '../data/careers.js';
import { directionById, ORGS, DIRECTIONS } from '../data/directions.js';
import { INDICATORS, OPPORTUNITIES } from '../data/city.js';
import { STORIES } from '../data/growth.js';
import { SCHOOLS, TRIAL_YEAR } from '../data/schools.js';
import { PATHS, SIDES } from '../data/paths.js';
import { SOURCES } from '../data/sources.js';
import { findAll, terms } from './find.js';
import { hasContact } from './ui.js';

export const ASK_MAX = 300;

const T = {
  hello: { ru: 'Я помощник BAĞDAR. Отвечаю только тем, что есть в базе сайта: профессии, колледжи и школы Балхаша, профпробы, сравнение с Карагандой, Германией и Кореей. У каждого факта есть источник. Чего в базе нет, так и скажу.', kk: 'Мен BAĞDAR көмекшісімін. Тек сайт базасындағы мәліметпен жауап беремін: мамандықтар, Балқаштың колледждері мен мектептері, кәсіби сынамалар, Қарағанды, Германия және Кореямен салыстыру. Әр дерекке дереккөз бар. Базада жоғын солай айтамын.' },
  contact: { ru: 'В вопросе похоже на телефон или почту. Убери их: помощнику они не нужны.', kk: 'Сұрақта телефон не пошта сияқты бірдеңе бар. Оларды алып таста: көмекшіге олар керек емес.' },
  empty: { ru: 'Напиши вопрос, например: «Где в Балхаше учат на сварщика?»', kk: 'Сұрақ жаз, мысалы: «Балқашта дәнекерлеушіге қайда оқытады?»' },
  none: { ru: 'В базе BAĞDAR ответа на это нет. Выдумывать не буду. Спроси взрослого, который работает в этой сфере, или посмотри вакансии Балхаша на Enbek.kz.', kk: 'BAĞDAR базасында бұған жауап жоқ. Ойдан шығармаймын. Осы салада істейтін ересектен сұра немесе Enbek.kz-тегі Балқаш бос орындарын қара.' },
  vague: { ru: 'Уточни вопрос: назови профессию, колледж, номер школы или город. Например: «где учат на повара», «профпроба школа 9», «учиться в Караганде».', kk: 'Сұрағыңды нақтыла: мамандықты, колледжді, мектеп нөмірін не қаланы ата. Мысалы: «аспазға қайда оқиды», «кәсіби сынама 9 мектеп», «Қарағандыда оқу».' },
  typo: { ru: 'Похоже, ты имел в виду: {x}.', kk: 'Мүмкін, сен мынаны айтқың келді: {x}.' },
  wageNo: { ru: 'Зарплат новичков по Балхашу в надёжных открытых данных мы не нашли. Есть только средняя по области:', kk: 'Балқаштағы жаңа қызметкерлердің жалақысын сенімді ашық деректен таппадық. Тек облыс бойынша орташасы бар:' },
  scoreNo: { ru: 'Проходных баллов колледжей Балхаша в открытых данных мы не нашли.', kk: 'Балқаш колледждерінің шекті балын ашық деректен таппадық.' },
  admitNo: { ru: 'Правил приёма и сроков подачи документов в базе нет: они меняются каждый год. Узнай в приёмной комиссии колледжа.', kk: 'Қабылдау ережесі мен құжат тапсыру мерзімі базада жоқ: олар жыл сайын өзгереді. Колледждің қабылдау комиссиясынан біл.' },
  costNo: { ru: 'Цен колледжей Балхаша на 2027 год в базе нет. Это не значит, что учёба бесплатная. Спроси в приёмной комиссии.', kk: 'Балқаш колледждерінің 2027 жылғы бағасы базада жоқ. Бұл оқу тегін дегенді білдірмейді. Қабылдау комиссиясынан сұра.' },
  dormNo: { ru: 'Про общежития колледжей Балхаша на 2027 год данных в базе нет. Спроси в колледже.', kk: 'Балқаш колледждерінің 2027 жылғы жатақханасы туралы базада дерек жоқ. Колледжден сұра.' },
  people: { ru: 'Личных телефонов людей (директоров, мастеров, учителей) в базе нет и не будет. Есть только официальные телефоны колледжей:', kk: 'Адамдардың (директор, шебер, мұғалім) жеке телефоны базада жоқ және болмайды. Тек колледждердің ресми телефоны бар:' },
  phones: { ru: 'Телефоны колледжей Балхаша:', kk: 'Балқаш колледждерінің телефондары:' },
  jobs: { ru: 'Вакансии мы к себе не копируем, они быстро устаревают. Живой список Балхаша на Enbek.kz.', kk: 'Бос орындарды өзімізге көшірмейміз, олар тез ескіреді. Балқаштың тірі тізімі Enbek.kz-те.' },
  trialSchool: { ru: '{s}: профпроба в колледже «Казахмыс» была {d} в {time}. Это график {y} учебного года, нового мы не нашли. Дату на этот год спроси у классного руководителя.', kk: '{s}: «Қазақмыс» колледжіндегі кәсіби сынама {d}, сағат {time} болды. Бұл {y} оқу жылының кестесі, жаңасын таппадық. Биылғы күнін сынып жетекшісінен сұра.' },
  trialAsk: { ru: 'Напиши номер своей школы, например «профпроба школа 9», и я покажу прошлогоднюю дату.', kk: 'Мектебіңнің нөмірін жаз, мысалы «кәсіби сынама 9 мектеп», өткен жылғы күнін көрсетемін.' },
  practice: { ru: 'Летних практик и стажировок для школьников в базе нет. Что есть:', kk: 'Мектеп оқушыларына арналған жазғы практика мен тағылымдама базада жоқ. Барлары:' },
  colleges: { ru: 'В базе четыре колледжа Балхаша:', kk: 'Базада Балқаштың төрт колледжі бар:' },
  dirs: { ru: 'Специальности в базе', kk: 'Базадағы мамандықтар' },
  pathPlus: { ru: 'За', kk: 'Пайдасы' }, pathMinus: { ru: 'Против', kk: 'Шектеуі' },
  pathCost: { ru: 'Цена', kk: 'Бағасы' }, pathHelp: { ru: 'Гранты и стипендии', kk: 'Гранттар мен стипендиялар' },
  pathNote: { ru: '«За» и «против» это вывод BAĞDAR из таблицы сравнения, цифры с источниками в «Сравнении путей». Решаешь ты: помощник не уговаривает ни остаться, ни уехать.', kk: '«Пайдасы» мен «шектеуі» BAĞDAR-дың салыстыру кестесінен шығарған қорытындысы, дереккөзі бар сандар «Жолдарды салыстыру» бөлімінде. Шешімді сен қабылдайсың: көмекші қал да, кет те деп үгіттемейді.' },
  pathNo: { ru: '{x} мы не сравнивали, данных в базе нет. Есть Балхаш, Караганда, Германия и Корея.', kk: '{x} салыстырған жоқпыз, базада дерек жоқ. Балқаш, Қарағанды, Германия және Корея бар.' },
  pathAll: { ru: 'В базе четыре пути: колледж в Балхаше, университет в Караганде, учёба в Германии и в Корее. Все сравниваются по 15 одинаковым вопросам. Помощник не уговаривает ни остаться, ни уехать.', kk: 'Базада төрт жол бар: Балқаштағы колледж, Қарағандыдағы университет, Германия мен Кореядағы оқу. Бәрі бірдей 15 сұрақпен салыстырылады. Көмекші қал да, кет те деп үгіттемейді.' },
  residents: { ru: 'Что известно о жителях и переездах:', kk: 'Тұрғындар мен көшу туралы белгілісі:' },
  careerStudy: { ru: 'Где учиться', kk: 'Қайда оқу' }, careerCity: { ru: 'В Балхаше', kk: 'Балқашта' },
  task: { ru: 'Попробовать за 10 минут: задача «{x}»', kk: '10 минутта байқап көр: «{x}» тапсырмасы' },
  story: { ru: 'История роста', kk: 'Өсу тарихы' },
  near: { ru: 'Точно такой профессии в каталоге нет, ближе всего:', kk: 'Каталогта дәл осындай мамандық жоқ, ең жақыны:' },
  goalAsk: { ru: 'Спросить: {x}', kk: 'Сұрау: {x}' },
  goalCall: { ru: 'Позвонить в колледж и узнать: {x}', kk: 'Колледжге қоңырау шалып білу: {x}' },
  goalNone: { ru: 'Спросить взрослого из этой сферы: {x}', kk: 'Осы саладағы ересектен сұрау: {x}' },
  callWhat: { ru: 'цену, общежитие, сроки и правила приёма', kk: 'бағасын, жатақханасын, қабылдау мерзімі мен ережесін' },
  open: { ru: 'Открыть', kk: 'Ашу' }, compare: { ru: 'Сравнение путей', kk: 'Жолдарды салыстыру' }, places: { ru: 'Колледжи и места', kk: 'Колледждер мен орындар' },
};

// Колледжи по названию в вопросе.
const COLLEGE_WORDS = [[/политех|казахмыс|қазақмыс/, 'PTK'], [/кошкарб|қошқарб|технический колледж|техникалық колледж/, 'BTK'], [/сервис/, 'BKS'], [/медколледж|медицинск\S* колледж|медициналық колледж/, 'MED']];
export const matchCollege = (low) => COLLEGE_WORDS.filter(([re]) => re.test(low)).map(([, key]) => key);

// Пути, которые назвал ученик. Алматы, Астану и другие места мы не сравнивали и честно это говорим.
const PATH_WORDS = [[/караганд|қарағанд/, 'karaganda'], [/герман|немец|неміс/, 'germany'], [/коре/, 'korea']];
const NOT_COMPARED = [[/алмат/, { ru: 'Алматы', kk: 'Алматыны' }], [/астан/, { ru: 'Астану', kk: 'Астананы' }], [/росси|ресей|мгу|москв/, { ru: 'Россию', kk: 'Ресейді' }], [/турци|түркия/, { ru: 'Турцию', kk: 'Түркияны' }], [/сша|америк/, { ru: 'США', kk: 'АҚШ-ты' }]];

// Слова вопроса, которые не описывают профессию или место. Числа тоже убираем: номер школы разобран отдельно.
const ASK_WORDS = /^(уча|учат|учит|учится|учиться|учеба|учебу|учебы|оқиды|оқу|оқыту|оқытады|сколько|когда|почему|зачем|люди|какие|какой|какая|есть|или|ли|мой|моя|можно|нужно|надо|тут|здесь|там|хочу|хочешь|ты|вы|а|у|и|в|на|за|до|еще|ещё|бар|ма|ме|қандай|қашан|неге|если|люблю|нравится|интересно|кем|чем|после|класса|класс|куда|лучше|стоит|цена|назови|дай|точный|точно|сейчас|открыты|мне|тебе|про|о|что|делать|летом|все|всё|бесплатно|платно)$/;
const ASK_STEMS = /^(зарплат|заработ|жалақ|оклад|плат|уезж|уех|переех|переезд|остат|проходн|балл|шекті|колледж|профпроб|сынам|школ|мектеп|ваканс|караганд|қарағанд|герман|немец|коре|алмат|астан|росси|ресей|турци|жител|тұрғын|населен|миграц|лицей|гимназ|шашуба|коныр|практик|стажир|общежит|жатақхана|стипенди|грант|поступ|документ|дедлайн|срок|приём|прием|түсу|құжат|телефон|номер|контакт|директор|политех|казахмыс|қазақмыс|кошкарб|қошқарб|сервис|медколледж|стоимост|ақы|\d)/;
export const searchWords = (low) => low.split(/[^0-9a-zа-яәғқңөұүһі]+/).filter((x) => x && !ASK_WORDS.test(x) && !ASK_STEMS.test(x)).join(' ');

// Опечатки исправляем только по словарю профессий и городов и только если без исправления ничего не нашлось.
const EXTRA_WORDS = ['программист', 'айтишник', 'медсестра', 'электрик', 'сварщик', 'повар', 'врач', 'учитель', 'дизайнер', 'бухгалтер', 'корея', 'германия', 'караганда', 'колледж', 'профпроба', 'общежитие', 'стипендия', 'зарплата', 'вакансии', 'металлург', 'строитель', 'воспитатель', 'энергетик', 'инженер', 'медколледж', 'политех'];
const VOCAB = [...new Set([...CAREERS.flatMap((c) => [c.name.ru, c.name.kk]), ...EXTRA_WORDS].flatMap((s) => s.toLowerCase().replace(/ё/g, 'е').split(/[^а-яәғқңөұүһіa-z]+/)).filter((x) => x.length >= 4))];
function distance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
export function fixTypos(low) {
  const fixes = [];
  const text = low.replace(/[а-яәғқңөұүһі]{4,}/g, (word) => {
    if (VOCAB.some((v) => v.startsWith(word) || word.startsWith(v))) return word;
    const limit = word.length >= 6 ? 2 : 1;
    let best = null, bestD = limit + 1;
    for (const v of VOCAB) { if (v[0] !== word[0]) continue; const d = distance(word, v); if (d < bestD) { best = v; bestD = d; } }
    if (!best) return word;
    fixes.push(best);
    return best;
  });
  return { text, fixes };
}

export function answer(raw, lang = 'ru') {
  const pick = (v) => (typeof v === 'string' ? v : v?.[lang] ?? v?.ru ?? '');
  const say = (key, vars = {}) => pick(T[key]).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  const q = String(raw ?? '').slice(0, ASK_MAX);
  const low = q.toLowerCase().replace(/ё/g, 'е');
  // gap: в вопросе есть то, чего в базе нет (цена, общежитие, приём, балл, зарплата по Балхашу). Тогда экран предложит поделиться.
  const done = (kind, parts, goal = null, gap = kind === 'none') => ({ kind, parts, goal, gap, sources: [...new Set(parts.map((p) => p.src).filter((k) => SOURCES[k]))] });

  if (!q.trim()) return done('empty', [{ text: say('empty') }]);
  if (hasContact(q)) return done('contact', [{ text: say('contact') }]);
  if (/кто ты|что ты умеешь|ты кто|сен кімсің|не істей аласың|^\s*(привет|здравствуй|сәлем|салем|hello|hi)(?![а-яa-z])/.test(low)) return done('hello', [{ text: say('hello') }]);

  const first = collect(low, pick, say);
  if (first.parts.length) return done('found', first.parts, first.goal, first.gap);
  const fixed = fixTypos(low);
  if (fixed.fixes.length) {
    const second = collect(fixed.text, pick, say);
    if (second.parts.length) return done('found', [{ text: say('typo', { x: fixed.fixes.map((x) => `«${x}»`).join(', ') }) }, ...second.parts], second.goal, second.gap);
  }
  if (first.vague) return done('vague', [{ text: say('vague') }]);
  const vac = OPPORTUNITIES.find((o) => o.id === 'vacancies');
  const topic = q.trim().replace(/\s+/g, ' ').slice(0, 60);
  return done('none', [{ text: say('none'), href: vac.url, label: pick(vac.name) }], { key: `ai-${topic.toLowerCase()}`, term: 'short', text: say('goalNone', { x: topic }), link: '#/ai' });
}

function collect(low, pick, say) {
  const parts = [];
  const add = (text, extra = {}) => { if (text) parts.push({ text, ...extra }); };
  const has = (re) => re.test(low);
  const phone = (o) => o.phone.replace(/ /g, ' ').replace(/-/g, '‑'); // телефон не рвём на две строки
  const org = (o) => `${pick(o.name)}, ${pick(o.address)}, ${phone(o)}`;
  const phones = () => Object.values(ORGS).forEach((o) => add(org(o), { src: o.src, scope: 'city' }));
  const addIndicator = (id) => { const x = INDICATORS.find((i) => i.id === id); add(`${pick(x.big)} ${pick(x.unit)} (${pick(x.period)}). ${pick(x.means)}`, { src: x.src, scope: x.scope }); };
  const vac = OPPORTUNITIES.find((o) => o.id === 'vacancies');

  const ask = {
    wage: has(/зарплат|заработ|жалақ|оклад|сколько платят|сколько получа/),
    score: has(/проходн|шекті балл/),
    admit: has(/поступ|документ|дедлайн|срок подачи|приемн|приёмн|түсу|құжат/),
    cost: has(/сколько стоит|стоимост|цена|цену|платн|бесплатн|оқу ақы|ақылы|ақысы|қанша тұрады|бағасы|тегін/),
    dorm: has(/общежит|жатақхана/),
    grant: has(/стипенди|грант/),
    jobs: has(/ваканс|бос орын|устроиться|найти работу|жұмыс тап/),
    practice: has(/практик|стажир|попробовать професс|сынап көр|тәжірибе/),
    people: has(/телефон|номер|контакт|whatsapp|ватсап/) && has(/директор|мастер|учител|начальник|человек|адам|мұғалім/),
    residents: has(/населен|жител|тұрғын|миграц|уезжают|көші|сколько людей/),
  };
  const colleges = matchCollege(low);
  const paths = PATH_WORDS.filter(([re]) => re.test(low)).map(([, id]) => id);
  const r = findAll(searchWords(low));
  // Профессию берём, только если совпало её название или разговорное слово из списка «близко».
  // Совпадение в описании ненадёжно: «практика» нашла бы «врача общей практики».
  const strong = r.careers.filter((c) => c.score - c.found * 10 >= 3);
  const top = Math.max(0, ...strong.map((c) => c.score));
  const careers = ask.people ? [] : (strong.length ? strong.filter((c) => c.score === top).map((c) => careerById(c.id)) : r.near.map(careerById)).filter(Boolean).slice(0, 2);
  const dir = careers[0]?.dir;

  // 1. Личные телефоны не даём.
  if (ask.people && !colleges.length) { add(say('people')); phones(); }

  // 2. Деньги, приём, общежития: этого в базе нет или почти нет. Говорим прямо и даём, где узнать.
  const local = !paths.length;
  if (ask.wage) { add(say('wageNo')); addIndicator('wage'); }
  if (ask.score) add(say('scoreNo'));
  if (ask.admit && !ask.score) add(say('admitNo'));
  if (ask.cost && local) add(say('costNo'));
  if (ask.dorm && local) add(say('dormNo'));
  // Единственное, что известно о цене и общежитии: ответ представителя колледжа «Казахмыс», с пометкой «со слов».
  if ((ask.cost || ask.dorm) && local && (!colleges.length || colleges.includes('PTK'))) add(`${pick(ORGS.PTK.name)}: ${pick(ORGS.PTK.cost)}`, { src: ORGS.PTK.costSrc, scope: 'city' });
  if (ask.grant && local) {
    const help = PATHS.find((p) => p.id === 'balkhash').cells('metal').help;
    if (help) add(pick(help.text), { src: help.src, scope: 'city' });
  }
  if ((ask.score || ask.admit || ask.cost || ask.dorm) && local && !colleges.length && !ask.people) { add(say('phones')); phones(); }
  if (ask.jobs) add(say('jobs'), { src: vac.src, scope: 'city', href: vac.url, label: pick(vac.name) });

  // 3. Колледж назван: карточка с адресом, телефоном и специальностями.
  for (const key of colleges) {
    const o = ORGS[key], opp = OPPORTUNITIES.find((x) => x.contact === key);
    add(`${pick(opp.name)}: ${pick(opp.text)}`, { src: opp.src, scope: 'city', href: '#/city/places', label: say('places') });
    add(org(o), { src: o.src, scope: 'city' });
    const what = DIRECTIONS.flatMap((d) => d.places.filter((p) => p.org === o).map((p) => pick(p.what)));
    if (what.length) add(`${say('dirs')}: ${[...new Set(what)].join('; ')}`, { src: o.src });
  }

  // 4. Профпробы и практика.
  const school = has(/школ|мектеп|№|лицей|гимназ|профпроб|кәсіби сынама|шашуба|коныр|қоңыр/) ? matchSchool(low) : null;
  const trialAsked = has(/профпроб|кәсіби сынама/);
  const trials = OPPORTUNITIES.find((o) => o.id === 'trials'), tasks = OPPORTUNITIES.find((o) => o.id === 'workshops');
  if (school) add(say('trialSchool', { s: pick(school.name), d: school.date.split('-').reverse().join('.'), time: school.time, y: TRIAL_YEAR }), { src: 'ptkTrials', scope: 'city', href: '#/city/try', label: say('open') });
  else if (trialAsked) { add(pick(trials.text), { src: trials.src, scope: 'city', href: '#/city/try', label: say('open') }); add(say('trialAsk')); }
  if (ask.practice) {
    add(say('practice'));
    if (!school && !trialAsked) add(`${pick(trials.name)}: ${pick(trials.text)}`, { src: trials.src, scope: 'city', href: '#/city/try', label: say('open') });
    add(`${pick(tasks.name)}: ${pick(tasks.text)}`, { href: '#/try', label: say('open') });
  }

  // 5. Другие города: доводы из таблицы и цифры с источниками для профессии из вопроса.
  NOT_COMPARED.filter(([re]) => re.test(low)).forEach(([, name]) => add(say('pathNo', { x: pick(name) }), { href: '#/compare', label: say('compare') }));
  if (!paths.length && !colleges.length && has(/уехать|уезжать|переехать|переезд|кетсем|кету|шетел|за границ|другой город|остаться|қалу керек/)) add(say('pathAll'), { href: '#/compare', label: say('compare') });
  const shown = paths.length && has(/балхаш|балқаш|остаться|дома|қалу/) ? ['balkhash', ...paths] : paths;
  for (const id of shown) {
    const p = PATHS.find((x) => x.id === id), s = SIDES[id], cells = p.cells(dir || 'auto');
    add(`${pick(p.name)}. ${say('pathPlus')}: ${s.plus.map(pick).join('; ')}. ${say('pathMinus')}: ${s.minus.map(pick).join('; ')}.`, { href: '#/compare', label: say('compare') });
    if (cells.money && !ask.grant) add(`${say('pathCost')}: ${pick(cells.money.text)}`, { src: cells.money.src, scope: 'country' });
    if (cells.help && !ask.cost) add(`${say('pathHelp')}: ${pick(cells.help.text)}`, { src: cells.help.src, scope: id === 'balkhash' ? 'city' : 'country' });
    if (id === 'balkhash' && !cells.money) add(say('costNo'));
  }
  if (shown.length) add(say('pathNote'));

  // 6. Жители и переезды: у каждой цифры пометка, о чём она, город или область.
  if (ask.residents) { add(say('residents')); ['people', 'migration', 'doctors'].forEach(addIndicator); }

  // 7. Колледжи вообще, без профессии и без названия колледжа.
  if (!careers.length && !colleges.length && !parts.length && has(/колледж|где учиться|қайда оқу/)) {
    add(say('colleges'));
    OPPORTUNITIES.filter((o) => o.type === 'study').forEach((o) => add(`${pick(o.name)}: ${pick(o.text)}`, { src: o.src, scope: 'city', href: '#/city/places', label: say('places') }));
  }

  // 8. Профессии.
  if (!strong.length && careers.length) add(say('near'));
  for (const c of careers) {
    add(`${pick(c.name)}: ${pick(c.short)}.`, { href: `#/careers/${c.id}`, label: say('open') });
    add(`${say('careerStudy')}: ${pick(c.study.text)}`, { src: c.study.src });
    if (c.city?.text) add(`${say('careerCity')}: ${pick(c.city.text)}`, { src: c.city.src, scope: 'city' });
    const d = directionById(c.dir);
    if (d) {
      d.places.filter((p) => p.org.phone).slice(0, 2).forEach((p) => add(`${pick(p.what)}. ${org(p.org)}`, { src: p.org.src, scope: 'city' }));
      add(say('task', { x: pick(d.task.title) }), { href: `#/task/${d.id}`, label: say('open') });
    }
    const st = STORIES.find((s) => s.dir === c.dir);
    if (st) add(`${say('story')}: ${pick(st.who)}. ${st.steps.map(pick).join(' → ')}`, { src: st.src, scope: 'city' });
  }

  // 9. Всё остальное: места, истории и задачи, но только если нашлись все слова вопроса.
  if (!parts.length && r.terms.length) {
    const full = (x) => x.found === r.terms.length;
    r.places.filter(full).slice(0, 3).map((x) => OPPORTUNITIES.find((o) => o.id === x.id)).forEach((o) => add(`${pick(o.name)}: ${pick(o.text)}`, { src: o.src, scope: 'city', href: o.url || o.href || '#/city/places', label: say('open') }));
    r.stories.filter(full).slice(0, 2).map((x) => STORIES.find((s) => s.id === x.id)).forEach((s) => add(`${say('story')}: ${pick(s.who)}. ${s.steps.map(pick).join(' → ')}`, { src: s.src, scope: 'city' }));
    r.tasks.filter(full).slice(0, 1).map((x) => directionById(x.id)).forEach((d) => add(say('task', { x: pick(d.task.title) }), { href: `#/task/${d.id}`, label: say('open') }));
  }
  // Следующий шаг для плана: что спросить, у кого или куда позвонить. Только из базы, без выдуманных сроков.
  let goal = null;
  const opp0 = colleges.length ? OPPORTUNITIES.find((x) => x.contact === colleges[0]) : null;
  if (opp0) goal = { key: `city-${opp0.id}`, term: 'short', text: `${pick(opp0.name)}: ${pick(opp0.ask)}`, link: '#/city/places' };
  else if (careers[0]) goal = { key: `ask-${careers[0].id}`, term: 'short', text: say('goalAsk', { x: pick(careers[0].ask) }), link: `#/careers/${careers[0].id}` };
  else if (school || trialAsked) goal = { key: 'city-trials', term: 'short', text: `${pick(trials.name)}: ${pick(trials.ask)}`, link: '#/city/try' };
  else if (ask.cost || ask.dorm || ask.admit || ask.score) goal = { key: 'ai-college-call', term: 'short', text: say('goalCall', { x: say('callWhat') }), link: '#/city/places' };
  return { parts, goal, gap: Boolean(ask.cost || ask.dorm || ask.admit || ask.score || ask.wage), vague: !terms(searchWords(low)).some((x) => x.length >= 3) };
}

// Школа по номеру («9», «№ 9», «9 мектеп») или по названию («Шашубай», «Конырат»).
export function matchSchool(low) {
  const n = low.match(/(?:№|школ[а-я]*|мектеп[а-яәіө]*|лицей|гимназ[а-я]*)\s*(?:№\s*)?(\d{1,2})(?!\d)|(?<!\d)(\d{1,2})\s*(?:-?\s*(?:я|ая|ой|й)\s*)?(?:школ|мектеп)/);
  const num = n ? n[1] || n[2] : null;
  if (num) return SCHOOLS.find((s) => new RegExp(`№ ${num}(?!\\d)`).test(s.name.ru)) || null;
  if (/шашуба/.test(low)) return SCHOOLS.find((s) => s.id === 'shash');
  if (/коныр|қоңыр/.test(low)) return SCHOOLS.find((s) => s.id === 's25');
  return null;
}

// Выжимка для языковой модели, если её когда-нибудь подключат: только факты из ответа и их источники.
// Модель должна пересказать их понятнее и не добавлять своих фактов.
export function contextFor(ans) {
  return ans.parts.map((p, i) => {
    const s = SOURCES[p.src];
    return `[${i + 1}] ${p.text}${s ? ` (источник: ${s.title}; проверено ${s.checked}${p.scope ? `; о чём цифра: ${p.scope}` : ''})` : ' (без источника: вывод или совет BAĞDAR)'}`;
  }).join('\n');
}
