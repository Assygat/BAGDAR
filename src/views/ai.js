// Экран «Спросить BAĞDAR»: мини-чат. Ответы собирает src/assistant.js из базы сайта, у каждого факта карточка источника.
// Вопросы никуда не отправляются и не сохраняются: история живёт, пока открыта страница.
import { SOURCES } from '../../data/sources.js';
import { answer, ASK_MAX } from '../assistant.js';
import { h } from '../ui.js';
import { page, lead, headPic, icon, external, planButton, textLink } from '../parts.js';
import { tx, words, getLang, showDate } from '../i18n.js';

export const W = {
  title: { ru: 'Спросить BAĞDAR', kk: 'BAĞDAR-дан сұрау' },
  lead: { ru: 'Спроси о профессиях, колледжах и профпробах Балхаша, о Караганде, Германии и Корее. Помощник отвечает только из базы сайта и к каждому факту показывает источник. Чего в базе нет, так и скажет.', kk: 'Балқаштың мамандықтары, колледждері мен кәсіби сынамалары, Қарағанды, Германия және Корея туралы сұра. Көмекші тек сайт базасынан жауап береді және әр дерекке дереккөзін көрсетеді. Базада жоғын солай айтады.' },
  mode: { ru: 'Режим: база BAĞDAR', kk: 'Режим: BAĞDAR базасы' },
  modeNote: { ru: 'Нейросети внутри нет: ответ собирается из базы сайта по правилам, поэтому работает и без интернета. Вопрос никуда не уходит, история исчезнет, когда закроешь страницу.', kk: 'Ішінде нейрожелі жоқ: жауап сайт базасынан ережемен құралады, сондықтан интернетсіз де істейді. Сұрақ ешқайда кетпейді, бетті жапқанда тарих өшеді.' },
  label: { ru: 'Твой вопрос', kk: 'Сұрағың' },
  ph: { ru: 'Например: повар', kk: 'Мысалы: аспаз' },
  send: { ru: 'Спросить', kk: 'Сұрау' },
  clear: { ru: 'Очистить', kk: 'Тазалау' },
  quick: { ru: 'Быстрые вопросы', kk: 'Жылдам сұрақтар' },
  you: { ru: 'Ты', kk: 'Сен' }, bot: { ru: 'BAĞDAR', kk: 'BAĞDAR' },
  hello: { ru: 'Привет! Я отвечаю по базе BAĞDAR: профессии, колледжи, школы и профпробы Балхаша, сравнение с Карагандой, Германией и Кореей. Имя и телефон писать не нужно.', kk: 'Сәлем! Мен BAĞDAR базасы бойынша жауап беремін: Балқаштың мамандықтары, колледждері, мектептері мен кәсіби сынамалары, Қарағанды, Германия және Кореямен салыстыру. Аты-жөн мен телефон жазудың қажеті жоқ.' },
  sources: { ru: 'Источники', kk: 'Дереккөздер' },
  next: { ru: 'Следующий шаг:', kk: 'Келесі қадам:' },
  checked: { ru: 'проверено {d}', kk: 'тексерілді {d}' },
  published: { ru: 'опубликовано {d}', kk: 'жарияланды {d}' },
  openSrc: { ru: 'Открыть источник', kk: 'Дереккөзді ашу' },
  share: { ru: 'Знаешь ответ? Поделись, команда проверит', kk: 'Жауабын білесің бе? Бөліс, команда тексереді' },
  city: { ru: 'Балхаш', kk: 'Балқаш' }, region: { ru: 'область', kk: 'облыс' }, country: { ru: 'вся страна', kk: 'бүкіл ел' },
};
const w = words(W);

export const QUICK = [
  { ru: 'Где в Балхаше учат на сварщика?', kk: 'Балқашта дәнекерлеушіге қайда оқытады?' },
  { ru: 'Когда профпроба в школе № 9?', kk: '№ 9 мектепте кәсіби сынама қашан?' },
  { ru: 'Учиться в Караганде: за и против', kk: 'Қарағандыда оқу: пайдасы мен шектеуі' },
  { ru: 'Сколько зарплата у медсестры?', kk: 'Мейірбикенің жалақысы қанша?' },
  { ru: 'Какие колледжи есть в Балхаше?', kk: 'Балқашта қандай колледждер бар?' },
  { ru: 'Хочу стать врачом', kk: 'Дәрігер болғым келеді' },
];

// Вопросы этой вкладки. Ответ считаем заново при каждой отрисовке, чтобы после смены языка он был на новом языке.
const asked = [];

function sourceCard(key, n) {
  const s = SOURCES[key];
  const meta = [s.type, w('checked', { d: showDate(s.checked) }), s.published ? w('published', { d: showDate(s.published) }) : null].filter(Boolean).join(' · ');
  return h('li', { class: 'ai-src' }, h('b', { class: 'ai-n' }, String(n)),
    h('span', {}, h('strong', {}, s.title), h('small', {}, meta), external(w('openSrc'), s.url, 'textlink')));
}

// Там, где база не знает ответа, человек может поделиться своим: команда проверит (src/views/story.js).
const unknown = (a) => a.gap;
function botMessage(a, q = '') {
  const nums = new Map(a.sources.map((k, i) => [k, i + 1]));
  const part = (p) => h('p', { class: p.src ? null : p.href ? 'ai-lead' : 'ai-own' }, p.text,
    p.scope ? [' ', h('b', { class: `scope ${p.scope === 'city' ? 'city' : 'forecast'}` }, w(p.scope))] : null,
    nums.has(p.src) ? [' ', h('sup', { class: 'ai-ref', title: SOURCES[p.src].title }, `[${nums.get(p.src)}]`)] : null,
    p.href ? [' ', p.href.startsWith('#/') ? h('a', { class: 'textlink', href: p.href }, p.label, icon('arrow')) : external(p.label, p.href, 'textlink')] : null);
  return h('li', { class: `ai-msg bot ${a.kind}` }, h('span', { class: 'ai-who' }, w('bot')),
    h('div', { class: 'ai-bubble' }, a.parts.map(part),
      a.goal ? h('div', { class: 'ai-goal' }, h('span', {}, w('next'), ' ', h('b', {}, a.goal.text)), planButton(a.goal)) : null,
      unknown(a) && q ? h('p', { class: 'ai-share' }, textLink(w('share'), `#/share/new/${encodeURIComponent(q)}`)) : null,
      a.sources.length ? h('details', { class: 'ai-srcs' }, h('summary', {}, `${w('sources')} (${a.sources.length})`), h('ol', {}, a.sources.map((k, i) => sourceCard(k, i + 1)))) : null));
}

const userMessage = (q) => h('li', { class: 'ai-msg you' }, h('span', { class: 'ai-who' }, w('you')), h('div', { class: 'ai-bubble' }, h('p', {}, q)));

export function viewAi() {
  const log = h('ol', { class: 'ai-log', 'aria-live': 'polite', 'aria-label': w('title') });
  const draw = (scroll) => {
    log.replaceChildren(h('li', { class: 'ai-msg bot hello' }, h('span', { class: 'ai-who' }, w('bot')), h('div', { class: 'ai-bubble' }, h('p', {}, w('hello')))),
      ...asked.flatMap((q) => [userMessage(q), botMessage(answer(q, getLang()), q)]));
    if (scroll) log.lastElementChild?.previousElementSibling?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  const input = h('input', { id: 'ai-q', type: 'text', maxlength: ASK_MAX, autocomplete: 'off', enterkeyhint: 'send', placeholder: w('ph') });
  const ask = (raw) => {
    const q = String(raw ?? '').trim().slice(0, ASK_MAX);
    if (!q) { input.focus(); return; }
    asked.push(q);
    input.value = '';
    draw(true);
  };
  const quick = (x) => h('button', { type: 'button', class: 'chip', onclick: () => ask(tx(x)) }, tx(x));
  const clear = () => { asked.length = 0; draw(false); input.focus(); };
  draw(false);
  return page('', [headPic('s-try'), ...lead(w('title'), w('lead'))],
    h('section', { class: 'ai-chat' },
      h('div', { class: 'ai-top' }, h('span', { class: 'ai-mode' }, icon('ask'), w('mode')), h('button', { type: 'button', class: 'ai-clear', onclick: clear }, w('clear'))),
      log,
      h('div', { class: 'chips ai-quick', role: 'group', 'aria-label': w('quick') }, QUICK.map(quick)),
      h('form', { class: 'ai-form', onsubmit: (e) => { e.preventDefault(); ask(input.value); } },
        h('label', { for: 'ai-q' }, w('label')), h('div', {}, input, h('button', { type: 'submit', class: 'btn primary' }, w('send'))))),
    h('p', { class: 'muted ai-about' }, w('modeNote')));
}
