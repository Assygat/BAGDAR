// Раздел 1. Компас: вступление, вопросы по одному, проверка ответов и результат.
// Адреса: #/compass, #/compass/1…20, #/compass/check, #/compass/result.
// Рядом с вопросом висит бумажное небо. Чем больше ответов, тем шире разрыв и тем больше видно картину.
import { QUESTIONS, SCALE, TYPES, CHAPTERS, PAIRS, VALUES, optionName } from '../../data/compass.js';
import { DIRECTIONS } from '../../data/directions.js';
import { compassResult, firstEmpty, isAnswered, styleNotes, MAX } from '../match.js';
import { h, calm } from '../ui.js';
import { tear } from '../tear.js';
import { title, button, link, textLink, sourceLink, errorLine, planButton, nextStep, reveal, today, icon, rose, sticker } from '../parts.js';
import { tx, words, up, low } from '../i18n.js';
import { load, save } from '../store.js';
import { setFocus } from '../journey.js';

export const W = {
  show: { ru: 'Почему и что проверить', kk: 'Неге және нені тексеру керек' },
  on: { ru: 'Каталог профессий', kk: 'Мамандықтар каталогы' },
  onT: { ru: 'Чем люди заняты каждый день, что трудно и где этому учат', kk: 'Адамдар күн сайын немен айналысады, не қиын және қайда үйретеді' },
  askVal: { ru: 'Спросить в профессии «{j}»: {x}', kk: '«{j}» мамандығында сұрау: {x}' },
  cant4: { ru: 'Что ты обязан(а) выбрать. Решение только твоё.', kk: 'Нені таңдауға міндетті екеніңді. Шешім тек сенікі.' },
  cant3: { ru: 'Каким ты будешь через три года. Интересы меняются, Компас можно пройти снова.', kk: 'Үш жылдан кейін қандай болатыныңды. Қызығушылық өзгереді, Компастан қайта өтуге болады.' },
  cant2: { ru: 'Что ты почувствуешь в реальной мастерской, больнице или классе.', kk: 'Нақты шеберханада, ауруханада не сыныпта не сезетініңді.' },
  cant1: { ru: 'Справишься ли ты с учёбой и работой. Это видно только на практике.', kk: 'Оқу мен жұмысты еңсере алатыныңды. Бұл тек іс жүзінде көрінеді.' },
  cant: { ru: 'Чего этот результат не знает', kk: 'Бұл нәтиже нені білмейді' },
  dStyle: { ru: 'ты выбрал(а) «{x}», а в этой профессии сильнее другое', kk: 'сен «{x}» таңдадың, ал бұл мамандықта басқасы басым' },
  bStyle: { ru: 'совпадает стиль: {x}', kk: 'стилі сай: {x}' },
  youSubj: { ru: 'Интересные предметы', kk: 'Қызық пәндер' },
  youVal: { ru: 'Что важно', kk: 'Не маңызды' },
  youStyle: { ru: 'Как тебе удобно', kk: 'Саған қалай ыңғайлы' },
  youT: { ru: 'Ты отметил(а) это сам(а). Оценки в школе мы не спрашивали: они показывают не всё.', kk: 'Мұны өзің белгіледің. Мектептегі бағаны сұрамадық: ол бәрін көрсете бермейді.' },
  you: { ru: 'Твои сильные стороны', kk: 'Мықты жақтарың' },
  mid: { ru: 'поровну', kk: 'бірдей' },
  pairsT: { ru: 'Двигай к тому, что ближе. Середина значит «поровну».', kk: 'Саған жақынына қарай таңда. Ортасы «бірдей» дегенді білдіреді.' },
  pairsNeed: { ru: 'Выбери вариант в каждой строке. Середина тоже ответ.', kk: 'Әр жолда нұсқа таңда. Ортасы да жауап.' },

  title: { ru: 'Компас', kk: 'Компас' },
  lead: { ru: 'Двадцать вопросов о том, что тебе нравится, что получается и что важно. В конце увидишь направления, которые стоит исследовать, и от трёх до пяти профессий для начала.', kk: 'Не ұнайтыны, не қолыңнан келетіні және не маңызды екені туралы жиырма сұрақ. Соңында зерттеуге тұратын бағыттарды және бастауға болатын үш-бес мамандықты көресің.' },
  time: { ru: 'Около 6 минут', kk: 'Шамамен 6 минут' },
  timeT: { ru: 'Можно прерваться. Ответы останутся на этом телефоне.', kk: 'Тоқтай тұруға болады. Жауаптар осы телефонда қалады.' },
  does: { ru: 'Что покажет', kk: 'Не көрсетеді' },
  doesT: { ru: 'Какие занятия тебе ближе, какие профессии на них похожи, почему и что ещё проверить.', kk: 'Саған қандай іс жақын, қандай мамандықтар соған ұқсайды, неліктен және тағы нені тексеру керек.' },
  not: { ru: 'Чего не покажет', kk: 'Нені көрсетпейді' },
  notT: { ru: 'Это не психологический тест и не проверка способностей. Он не скажет, кем ты обязан(а) стать и где жить.', kk: 'Бұл — психологиялық тест те, қабілет тексеру де емес. Кім болуың және қайда тұруың керегін айтпайды.' },
  start: { ru: 'Начать', kk: 'Бастау' },
  more: { ru: 'Продолжить с вопроса {n}', kk: '{n}-сұрақтан жалғастыру' },
  see: { ru: 'Посмотреть результат', kk: 'Нәтижені көру' },
  again: { ru: 'Начать заново', kk: 'Қайта бастау' },
  sure: { ru: 'Стереть прошлые ответы Компаса?', kk: 'Компастың бұрынғы жауаптарын өшіру керек пе?' },
  step: { ru: 'Вопрос {n} из {all}', kk: '{all} ішінен {n}-сұрақ' },
  scaleQ: { ru: 'Насколько это твоё?', kk: 'Бұл саған қаншалықты жақын?' },
  why: { ru: 'Зачем спрашиваем', kk: 'Неге сұраймыз' },
  upTo: { ru: 'Можно выбрать до {n}', kk: '{n} нұсқаға дейін таңдауға болады' },
  next: { ru: 'Дальше', kk: 'Әрі қарай' },
  prev: { ru: 'Предыдущий вопрос', kk: 'Алдыңғы сұрақ' },
  skip: { ru: 'Ничего из этого', kk: 'Бұлардың ешқайсысы' },
  need: { ru: 'Выбери хотя бы один вариант или нажми «Ничего из этого».', kk: 'Кемінде бір нұсқаны таңда немесе «Бұлардың ешқайсысы» батырмасын бас.' },
  tooMany: { ru: 'Уже выбрано {n}. Сначала сними лишнее.', kk: '{n} таңдалды. Алдымен артығын алып таста.' },
  check: { ru: 'Проверь ответы', kk: 'Жауаптарыңды тексер' },
  checkT: { ru: 'Любой можно поменять. Потом посчитаем результат.', kk: 'Кез келгенін өзгертуге болады. Содан кейін нәтижені есептейміз.' },
  edit: { ru: 'Изменить', kk: 'Өзгерту' },
  nothing: { ru: 'ничего не выбрано', kk: 'ештеңе таңдалмаған' },
  count: { ru: 'Показать результат', kk: 'Нәтижені көрсету' },
  counting: { ru: 'Складываем баллы по 16 профессиям…', kk: '16 мамандық бойынша балл қосып жатырмыз…' },
  resA: { ru: 'Тебе ближе всего: {a} и {b}', kk: 'Саған ең жақыны: {a} және {b}' },
  resFlat: { ru: 'Тебе интересно почти всё поровну', kk: 'Саған бәрі дерлік бірдей қызық' },
  resWeak: { ru: 'Пока ничего не зацепило сильно', kk: 'Әзірге ештеңе қатты қызықтырған жоқ' },
  resT: { ru: 'Так ты ответил(а) сегодня. Через полгода ответы могут быть другими, и это нормально.', kk: 'Бүгінгі жауаптарың осындай. Жарты жылдан кейін басқаша болуы мүмкін, бұл қалыпты.' },
  flatT: { ru: 'Разница между типами маленькая, поэтому список профессий ниже неточный. Лучше реши две разные задачи в «Практике» и сравни ощущения.', kk: 'Түрлер арасындағы айырма аз, сондықтан төмендегі тізім дәл емес. «Тәжірибеде» екі түрлі есеп шығарып, әсеріңді салыстырған дұрыс.' },
  weakT: { ru: 'Так бывает, если занятия из списка просто не встречались в жизни. Начни с одной задачи в «Практике» и вернись сюда.', kk: 'Тізімдегі істер өміріңде кездеспеген болса, осылай болады. «Тәжірибедегі» бір есептен бастап, осында қайта кел.' },
  mine: { ru: 'Твои интересы', kk: 'Қызығушылықтарың' },
  jobs: { ru: 'С чего начать смотреть', kk: 'Неден бастап қарау керек' },
  jobsT: { ru: 'Баллы считает наша формула: насколько твои ответы похожи на описание профессии. Это не научный результат и не вероятность успеха.', kk: 'Балды біздің формула есептейді: жауаптарың мамандық сипаттамасына қаншалықты ұқсайды. Бұл ғылыми нәтиже де, табысқа жету ықтималдығы да емес.' },
  of: { ru: 'из 100', kk: '100-ден' },
  p_interest: { ru: 'интересы', kk: 'қызығушылық' }, p_env: { ru: 'место работы', kk: 'жұмыс орны' },
  p_subjects: { ru: 'предметы', kk: 'пәндер' }, p_skills: { ru: 'умения', kk: 'дағды' },
  because: { ru: 'Почему подходит', kk: 'Неге сай келеді' },
  bType: { ru: 'тебе нравится {x}', kk: 'саған мынау ұнайды: {x}' },
  bSubj: { ru: 'интересны предметы: {x}', kk: 'қызық пәндер: {x}' },
  bSkill: { ru: 'уже получается: {x}', kk: 'қолыңнан келеді: {x}' },
  bEnv: { ru: 'подходит место: {x}', kk: 'орны сай: {x}' },
  bNone: { ru: 'совпадений мало, профессия оказалась ближе остальных', kk: 'сәйкестік аз, бірақ басқаларынан жақынырақ шықты' },
  doubt: { ru: 'Что проверить', kk: 'Нені тексеру керек' },
  dType: { ru: 'в этой работе много такого: {x}. Ты ответил(а), что это не очень твоё', kk: 'бұл жұмыста мынау көп: {x}. Сен бұл маған онша жақын емес деп жауап бердің' },
  dUni: { ru: 'нужен университет, а ты думаешь о колледже', kk: 'университет керек, ал сен колледжді ойлайсың' },
  dAway: { ru: 'учебную программу в Балхаше мы не нашли, а ты представляешь учёбу дома', kk: 'Балқашта оқу бағдарламасын таппадық, ал сен үйде оқуды елестетесің' },
  dHard: { ru: 'трудное в профессии: {x}', kk: 'мамандықтың қиын жағы: {x}' },
  open: { ru: 'Подробнее о профессии', kk: 'Мамандық туралы толығырақ' },
  areas: { ru: 'Проверь на деле', kk: 'Іс жүзінде тексер' },
  areasT: { ru: 'Баллы не заменят пробу. Эти задачи связаны с твоими первыми профессиями.', kk: 'Балл сынаманы алмастырмайды. Бұл есептер алғашқы мамандықтарыңа қатысты.' },

  ask: { ru: 'Вопросы, которые стоит задать', kk: 'Қойған дұрыс сұрақтар' },
  inCity: { ru: 'Что есть в Балхаше', kk: 'Балқашта не бар' },
  askT: { ru: 'Вопросы собраны из твоих ценностей. Найди взрослого с первой профессией из списка и спроси.', kk: 'Сұрақтар сенің құндылықтарыңнан құралды. Тізімдегі бірінші мамандықтағы ересек адамды тауып, сұра.' },

  cmp: { ru: 'Сравнить пути учёбы', kk: 'Оқу жолдарын салыстыру' },
  all: { ru: 'Все 16 профессий с моими баллами', kk: '16 мамандықтың бәрі менің балдарыммен' },
  how: { ru: 'Как мы это посчитали', kk: 'Мұны қалай есептедік' },
  how1: { ru: 'До 60 баллов дают интересы. Каждый тип занятий ты оценил(а) два раза от 0 до 3. У каждой профессии есть шесть чисел из базы O*NET: насколько в ней важен каждый тип. Чем важнее тип, тем сильнее он влияет.', kk: '60 балға дейін қызығушылық береді. Әр іс түрін екі рет 0-ден 3-ке дейін бағаладың. Әр мамандықтың O*NET базасынан алынған алты саны бар: әр түр онда қаншалықты маңызды. Түр маңызды болған сайын әсері күшті.' },
  how2: { ru: 'До 15 баллов дают место работы и предметы, до 10 умения. Эти списки для профессий составили мы сами.', kk: 'Жұмыс орны мен пәндер 15 балға дейін, дағды 10 балға дейін береді. Мамандықтарға арналған бұл тізімдерді өзіміз құрдық.' },
  how3: { ru: 'Стиль работы, ценности, город и срок учёбы баллы не меняют, они дают подсказки. BAĞDAR не занижает профессию за то, что ради неё надо уехать или остаться.', kk: 'Жұмыс стилі, құндылықтар, қала және оқу мерзімі балды өзгертпейді, тек кеңес береді. BAĞDAR кету немесе қалу керек болғаны үшін мамандықтың балын төмендетпейді.' },
  how4: { ru: 'Компас не проходил научную проверку. Относись к нему как к поводу для разговора.', kk: 'Компас ғылыми тексеруден өтпеген. Оны әңгіме бастауға себеп деп қабылда.' },
  goalAsk: { ru: 'Спросить: {x}', kk: 'Сұрау: {x}' },
  goalJob: { ru: 'Узнать больше о профессии: {x}', kk: 'Мамандық туралы көбірек білу: {x}' },

};
const w = words(W);
const ALL = QUESTIONS.length;
const answers = () => load().compass.answers;
const keep = (patch) => save({ compass: { answers: { ...answers(), ...patch }, day: null } });

export function viewCompass(arg) {
  const a = answers();
  const empty = firstEmpty(a);
  if (arg === 'result') return empty < 0 ? viewResult(a) : viewIntro(a, empty);
  if (arg === 'check') return empty < 0 ? viewCheck(a) : viewStep(empty);
  const n = Number(arg);
  if (Number.isInteger(n) && n >= 1 && n <= ALL) return viewStep(empty >= 0 ? Math.min(n - 1, empty) : n - 1); // вперёд не перепрыгнуть
  return viewIntro(a, empty);
}

// Небо одно на все вопросы: при переходе мы не создаём его заново, а раскрываем шире.
let sky = null;
function skyAt(part) {
  const open = .42 + .62 * part;
  if (!sky?.box.isConnected) {
    const box = h('div', { class: 'voyage-sky frame' });
    sky = { box, tear: null };
    requestAnimationFrame(() => { sky.tear ||= tear(box, { open, delay: .1 }); });
  } else requestAnimationFrame(() => sky.tear?.set(open));
  return sky.box;
}
const voyage = (part, ...text) => [h('section', { class: 'voyage' }, h('div', { class: 'voyage-text' }, text), skyAt(part))];

function viewIntro(a, empty) {
  const began = Object.keys(a).length > 0;
  const restart = () => { if (confirm(w('sure'))) { save({ compass: { answers: {}, day: null } }); location.hash = '#/compass/1'; } };
  const go = !began ? link(w('start'), '#/compass/1')
    : empty < 0 ? link(w('see'), '#/compass/result') : link(w('more', { n: empty + 1 }), `#/compass/${empty + 1}`);
  return voyage(began ? (empty < 0 ? 1 : empty / ALL) : 0, title(w('title')), h('p', { class: 'big-p' }, w('lead')),
    h('div', { class: 'row' }, go, began ? button(w('again'), restart, 'secondary') : null),
    h('dl', { class: 'facts3' }, [['time', 'timeT'], ['does', 'doesT'], ['not', 'notT']].map(([k, v]) => h('div', {}, h('dt', {}, w(k)), h('dd', {}, w(v))))),
    method());
}

function method() {
  return h('details', { class: 'fold' }, h('summary', {}, w('how')), h('p', {}, w('how1'), ' ', sourceLink('onet')), h('p', {}, w('how2')), h('p', {}, w('how3')), h('p', {}, w('how4')));
}

// Четыре главы сверху: видно, где ты и сколько осталось.
function chapters(index) {
  return h('ol', { class: 'chapters' }, CHAPTERS.map((c) => {
    const list = QUESTIONS.map((q, i) => [q, i]).filter(([q]) => q.ch === c.id);
    const li = h('li', { 'aria-current': QUESTIONS[index]?.ch === c.id ? 'step' : null }, h('i', {}), h('span', {}, tx(c.name)));
    li.style.setProperty('--p', list.filter(([, i]) => i <= index).length / list.length);
    return li;
  }));
}

function viewStep(index) {
  const q = QUESTIONS[index];
  const given = answers()[q.id];
  const error = errorLine('step-error');
  const goNext = () => { location.hash = firstEmpty(answers()) < 0 ? '#/compass/check' : `#/compass/${index + 2}`; };
  const opts = h('div', { class: `opts ${q.kind}`, role: 'group', 'aria-labelledby': 'q' });
  let controls;
  if (q.kind === 'many') {
    const picked = new Set(Array.isArray(given) ? given : []);
    opts.append(...q.options.map(([id, name]) => {
      const b = h('button', { type: 'button', class: 'opt', 'aria-pressed': String(picked.has(id)), onclick: () => {
        error.textContent = '';
        if (picked.has(id)) picked.delete(id);
        else if (picked.size >= q.max) { error.textContent = w('tooMany', { n: q.max }); return; }
        else picked.add(id);
        b.setAttribute('aria-pressed', String(picked.has(id)));
      } }, h('span', {}, tx(name)), icon('check'));
      return b;
    }));
    const done = () => {
      if (!picked.size) { error.textContent = w('need'); return; }
      keep({ [q.id]: [...picked] }); goNext();
    };
    controls = h('div', { class: 'row' }, button(w('next'), done), button(w('skip'), () => { keep({ [q.id]: [] }); goNext(); }, 'secondary'));
  } else if (q.kind === 'pairs') {
    const set = PAIRS.map((_, i) => (Array.isArray(given) ? given[i] : null));
    opts.append(...PAIRS.map((p, i) => {
      const btns = [-1, 0, 1].map((v) => h('button', { type: 'button', 'data-v': v, 'aria-pressed': String(set[i] === v), 'aria-label': v < 0 ? tx(p.a) : v > 0 ? tx(p.b) : `${tx(p.a)} / ${tx(p.b)}: ${w('mid')}`,
        onclick: () => { set[i] = v; error.textContent = ''; btns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.v) === v))); } }));
      return h('div', { class: 'pair-row' }, h('span', {}, tx(p.a)), h('div', {}, btns), h('span', {}, tx(p.b)));
    }));
    controls = h('div', { class: 'row' }, button(w('next'), () => {
      if (set.some((x) => x === null || x === undefined)) { error.textContent = w('pairsNeed'); return; }
      keep({ [q.id]: set }); goNext();
    }));
  } else {
    // Здесь один ответ, поэтому нажатие сразу ведёт дальше. Вернуться можно кнопкой ниже.
    const list = q.kind === 'scale' ? SCALE.map((name, i) => [i, name]) : q.options;
    opts.append(...list.map(([id, name], i) => h('button', { type: 'button', class: 'opt', 'data-n': q.kind === 'scale' ? i : null,
      'aria-pressed': String(given === id), onclick: () => { keep({ [q.id]: id }); goNext(); } }, q.kind === 'scale' ? h('i', { class: `dose d${i}`, 'aria-hidden': 'true' }) : null, h('span', {}, tx(name)), icon('arrow'))));
    controls = isAnswered(q, answers()) ? h('div', { class: 'row' }, button(w('next'), goNext, 'secondary')) : null;
  }
  return voyage(index / ALL, chapters(index),
    h('div', { class: 'ask' }, h('p', { class: 'count' }, h('b', {}, index + 1), ` / ${ALL}`, q.kind === 'scale' ? h('span', {}, w('scaleQ')) : q.kind === 'many' ? h('span', {}, w('upTo', { n: q.max })) : q.kind === 'pairs' ? h('span', {}, w('pairsT')) : null),
      h('h1', { tabindex: '-1', id: 'q', 'aria-label': `${w('step', { n: index + 1, all: ALL })}. ${tx(q.text)}` }, tx(q.text)), opts, error, controls),
    h('div', { class: 'ask-foot' }, h('a', { class: 'textlink', href: index ? `#/compass/${index}` : '#/compass' }, icon('back'), w('prev')),
      h('details', { class: 'why' }, h('summary', {}, w('why')), h('p', {}, tx(q.why)))));
}

const styleText = (v) => PAIRS.map((p, i) => (v[i] < 0 ? tx(p.a) : v[i] > 0 ? tx(p.b) : null)).filter(Boolean).map((x, i) => (i ? x.toLowerCase() : x)).join(', ') || w('mid');
const shown = (q, a) => (q.kind === 'scale' ? tx(SCALE[a]) : q.kind === 'pairs' ? styleText(a) : q.kind === 'one' ? tx(optionName(q.id, a)) : a.map((x) => tx(optionName(q.id, x))).join(', ') || w('nothing'));

function viewCheck(a) {
  const status = h('p', { class: 'state', role: 'status' });
  const finish = (e) => {
    e.target.disabled = true;
    status.textContent = w('counting');
    save({ compass: { answers: a, day: today() } });
    if (!load().focus) setFocus(compassResult(a).top[0].career.id); // ведём дальше с первой профессией, сменить можно в любой момент
    setTimeout(() => { location.hash = '#/compass/result'; }, calm() ? 0 : 500);
  };
  return voyage(.97, chapters(ALL), h('div', { class: 'ask' }, title(w('check')), h('p', { class: 'big-p' }, w('checkT')), h('div', { class: 'row' }, button(w('count'), finish), status),
    CHAPTERS.map((c) => h('section', { class: 'answers' }, h('h2', {}, tx(c.name)), h('ol', {}, QUESTIONS.map((q, i) => [q, i]).filter(([q]) => q.ch === c.id).map(([q, i]) => h('li', {}, h('a', { href: `#/compass/${i + 1}`, 'aria-label': `${w('edit')}: ${tx(q.text)}` },
      h('span', {}, tx(q.text)), h('b', {}, shown(q, a[q.id])), icon('arrow')))))))));
}

const names = (qid, ids) => ids.map((x) => tx(optionName(qid, x)).toLowerCase()).join(', ');

function jobRow(r, a, place) {
  const c = r.career;
  const style = styleNotes(c, a.style);
  const good = [];
  if (r.fits.length) good.push(w('bType', { x: r.fits.map((i) => tx(TYPES[i].like)).join('; ') }));
  if (r.hits.subjects.length) good.push(w('bSubj', { x: names('subjects', r.hits.subjects) }));
  if (r.hits.skills.length) good.push(w('bSkill', { x: names('skills', r.hits.skills) }));
  if (r.hits.env.length) good.push(w('bEnv', { x: names('env', r.hits.env) }));
  if (style.fits.length) good.push(w('bStyle', { x: style.fits.map((x) => tx(x).toLowerCase()).join(', ') }));
  if (!good.length) good.push(w('bNone'));
  const doubt = [];
  if (r.misses.length) doubt.push(w('dType', { x: r.misses.map((i) => tx(TYPES[i].like)).join('; ') }));
  for (const x of style.clashes) doubt.push(w('dStyle', { x: tx(x).toLowerCase() }));
  if (a.study === 'college' && c.study.level === 'uni') doubt.push(w('dUni'));
  if (a.place === 'balkhash' && !c.study.here) doubt.push(w('dAway'));
  doubt.push(w('dHard', { x: low(tx(c.hard).replace(/\.$/, '')) }));
  const parts = h('ul', { class: 'parts' }, Object.entries(r.points).map(([k, v]) => {
    const bar = h('i', {}); bar.style.setProperty('--p', v / MAX[k]);
    return h('li', {}, h('span', {}, w(`p_${k}`)), bar, h('b', {}, `${v} / ${MAX[k]}`));
  }));
  return h('li', { class: 'job' },
    h('div', { class: 'job-top' }, sticker(c.id), h('div', {}, h('h3', {}, h('a', { href: `#/careers/${c.id}` }, tx(c.name))), h('p', {}, up(tx(c.short)))),
      h('p', { class: 'score' }, h('b', {}, r.total), h('small', {}, w('of'))),
      h('div', { class: 'job-go' }, link(w('open'), `#/careers/${c.id}`, place === 1 ? 'primary' : 'secondary'), planButton({ key: `job-${c.id}`, term: 'short', text: w('goalJob', { x: tx(c.name) }), link: `#/careers/${c.id}` }))),
    h('details', { open: place === 1 }, h('summary', {}, w('show')), h('div', { class: 'job-why' }, parts,
      h('div', {}, h('h4', {}, w('because')), h('ul', {}, good.map((x) => h('li', {}, up(x))))),
      h('div', {}, h('h4', {}, w('doubt')), h('ul', {}, doubt.map((x) => h('li', {}, up(x))))))));
}

function viewResult(a) {
  const r = compassResult(a);
  const [first, second] = r.order;
  const head = r.weak ? w('resWeak') : r.flat ? w('resFlat') : w('resA', { a: tx(TYPES[first.i].name).toLowerCase(), b: tx(TYPES[second.i].name).toLowerCase() });
  const dirs = [...new Set(r.top.map((x) => x.career.dir).filter(Boolean))].slice(0, 2);
  const best = r.top[0].career;
  const values = VALUES.filter((v) => a.values.includes(v.id));
  const list = (text) => h('p', {}, up(text) || w('nothing'));
  const body = [
    h('section', { class: 'mine' }, rose(r.types, [first.i, second.i]), h('div', {}, h('h2', {}, w('mine')), h('ul', { class: 'types' }, r.order.map(({ i, value }) => {
      const bar = h('i', {}); bar.style.setProperty('--p', value);
      return h('li', {}, h('b', {}, tx(TYPES[i].name)), h('span', {}, `${Math.round(value * 6)} / 6`), bar, h('small', {}, tx(TYPES[i].like)));
    })))),
    h('section', { class: 'you' }, h('div', {}, h('h2', {}, w('you')), h('p', { class: 'muted' }, w('youT'))), h('dl', { class: 'facts4' },
      h('div', {}, h('dt', {}, w('p_skills')), h('dd', {}, list(names('skills', a.skills)))), h('div', {}, h('dt', {}, w('youSubj')), h('dd', {}, list(names('subjects', a.subjects)))),
      h('div', {}, h('dt', {}, w('youStyle')), h('dd', {}, list(styleText(a.style)))), h('div', {}, h('dt', {}, w('youVal')), h('dd', {}, list(names('values', a.values)))))),
    h('section', { class: 'jobs-box' }, h('div', { class: 'duo' }, h('h2', {}, w('jobs')), h('p', {}, w('jobsT'))), h('ol', { class: 'jobs' }, r.top.map((x, i) => jobRow(x, a, i + 1))), textLink(w('all'), '#/careers')),
    h('section', { class: 'halves' },
      h('div', {}, h('h2', {}, w('areas')), h('p', { class: 'muted' }, w('areasT')), h('ul', { class: 'lines' }, dirs.map((id) => { const d = DIRECTIONS.find((x) => x.id === id); return h('li', {}, h('a', { class: 'line-go', href: `#/task/${id}` }, h('span', {}, h('b', {}, tx(d.task.title)), h('small', {}, tx(d.name))), icon('arrow'))); }))),
      h('div', {}, h('h2', {}, w('ask')), h('p', { class: 'muted' }, w('askT')), h('ul', { class: 'lines' }, (values.length ? values.map((v) => [v.id, up(tx(v.ask)), w('askVal', { j: tx(best.name), x: tx(v.ask) })]) : [['main', tx(best.ask), w('goalAsk', { x: tx(best.ask) })]]).map(([id, text, goal]) => h('li', {}, h('span', {}, `${text}${/[?]$/.test(text) ? '' : '?'}`),
        planButton({ key: `val-${best.id}-${id}`, term: 'short', text: goal, link: `#/careers/${best.id}` })))))),
    h('section', { class: 'cant' }, h('h2', {}, w('cant')), h('ul', {}, [1, 2, 3, 4].map((n) => h('li', {}, w(`cant${n}`))))),
    h('section', {}, method(), h('div', { class: 'row gap' }, link(w('inCity'), `#/city/industries/${best.dir || ''}`, 'secondary'), link(w('cmp'), `#/compare/${dirs[0] || 'auto'}`, 'secondary'), textLink(w('edit'), '#/compass/check'))),
    nextStep(w('on'), w('onT'), `#/careers/${best.id}`, 's-careers')];
  reveal(...body.slice(1));
  return [...voyage(1, title(head), h('p', { class: 'big-p' }, r.weak ? w('weakT') : r.flat ? w('flatT') : w('resT')),
    h('div', { class: 'row' }, link(tx(best.name), `#/careers/${best.id}`), link(w('inCity'), `#/city/industries/${best.dir || ''}`, 'secondary'))), h('div', { class: 'wrap body' }, body)];
}
