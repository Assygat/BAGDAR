// Поиск по всему сайту: #/find/запрос. Человек пишет профессию своими словами и видит всё, что о ней известно в Балхаше:
// где учат, где работают, задачу на 10 минут, как росли люди, когда профпроба в школе. Если ничего нет, говорим прямо
// и предлагаем записать вопрос в план. Логика поиска в src/find.js, здесь только экран.
import { careerById } from '../../data/careers.js';
import { directionById } from '../../data/directions.js';
import { OPPORTUNITIES } from '../../data/city.js';
import { STORIES } from '../../data/growth.js';
import { SCHOOLS, TRIAL_YEAR } from '../../data/schools.js';
import { findAll, QUERY_MAX } from '../find.js';
import { h } from '../ui.js';
import { page, lead, headPic, icon, tag, planButton, external, sticker, textLink } from '../parts.js';
import { tx, words, up, showDate } from '../i18n.js';

export const W = {
  title: { ru: 'Найти в Балхаше', kk: 'Балқаштан табу' },
  lead: { ru: 'Напиши профессию или дело своими словами. Покажем, что о нём известно в городе: где учат, где работают, как попробовать и как здесь росли люди.', kk: 'Мамандықты немесе істі өз сөзіңмен жаз. Ол туралы қалада не белгілі екенін көрсетеміз: қайда оқытады, қайда жұмыс істейді, қалай байқап көруге болады және мұнда адамдар қалай өсті.' },
  label: { ru: 'Кем хочешь стать или что любишь делать', kk: 'Кім болғың келеді немесе не істегенді ұнатасың' },
  ph: { ru: 'например, сварщик, медсестра, повар', kk: 'мысалы, дәнекерлеуші, мейіргер, аспаз' },
  try: { ru: 'Попробуй:', kk: 'Байқап көр:' },
  found: { ru: 'Нашли {n}', kk: '{n} табылды' },
  g_careers: { ru: 'Профессии', kk: 'Мамандықтар' },
  g_study: { ru: 'Где учат в Балхаше', kk: 'Балқашта қайда оқытады' },
  g_places: { ru: 'Учёба, работа и пробы в городе', kk: 'Қаладағы оқу, жұмыс және сынама' },
  g_tasks: { ru: 'Попробовать за 10 минут', kk: '10 минутта байқап көру' },
  g_stories: { ru: 'Как здесь росли люди', kk: 'Мұнда адамдар қалай өсті' },
  g_schools: { ru: 'Профпроба в школе', kk: 'Мектептегі кәсіби сынама' },
  near: { ru: 'близко к запросу', kk: 'сұранысқа жақын' },
  here: { ru: 'учат в Балхаше', kk: 'Балқашта оқытады' },
  away: { ru: 'в Балхаше не учат', kk: 'Балқашта оқытпайды' },
  trial: { ru: 'В {y} учебном году профпроба была {d} в {time}. Новую дату узнай в школе.', kk: '{y} оқу жылында кәсіби сынама {d}, сағат {time} болды. Жаңа күнін мектептен біл.' },
  noneT: { ru: 'В нашем каталоге нет «{q}»', kk: 'Біздің каталогта «{q}» жоқ' },
  none: { ru: 'Это не значит, что в Балхаше этого нет. Мы собрали 16 профессий и 7 отраслей с источниками, остальное пока не проверили. Спроси у взрослого, который работает в этом деле, или посмотри вакансии.', kk: 'Бұл Балқашта мұның жоқ екенін білдірмейді. Біз дереккөзі бар 16 мамандық пен 7 саланы жинадық, қалғанын әлі тексермедік. Осы салада істейтін ересек адамнан сұра немесе бос орындарды қара.' },
  moreT: { ru: 'Не нашёл, что искал?', kk: 'Іздегеніңді таппадың ба?' },
  more: { ru: 'Запиши вопрос в план и задай его человеку, который этим занимается в Балхаше.', kk: 'Сұрақты жоспарға жазып ал да, Балқашта осымен айналысатын адамға қой.' },
  ask: { ru: 'Спросить у взрослого из этой сферы: где в Балхаше учат на «{q}» и есть ли здесь такая работа', kk: 'Осы саладағы ересектен сұрау: Балқашта «{q}» бойынша қайда оқытады және мұнда мұндай жұмыс бар ма' },
  jobs: { ru: 'Вакансии Балхаша на Enbek.kz', kk: 'Enbek.kz-тегі Балқаш бос орындары' },
  all: { ru: 'Все 16 профессий', kk: 'Барлық 16 мамандық' },
  empty: { ru: 'Начни писать, результаты появятся сразу. Ищем на русском и казахском.', kk: 'Жаза баста, нәтиже бірден шығады. Орысша да, қазақша да іздейміз.' },
  verified: { ru: 'Есть источник', kk: 'Дереккөзі бар' }, general: { ru: 'Общие сведения', kk: 'Жалпы мәлімет' }, plan: { ru: 'План, ещё не работает', kk: 'Жоспар, әлі іске қосылмаған' },
  idea: { ru: 'Предложение, не подтверждено', kk: 'Ұсыныс, расталмаған' }, own: { ru: 'Учебное задание BAĞDAR', kk: 'BAĞDAR оқу тапсырмасы' },
};
const w = words(W);
const EXAMPLES = [{ ru: 'сварщик', kk: 'дәнекерлеуші' }, { ru: 'медсестра', kk: 'мейіргер' }, { ru: 'повар', kk: 'аспаз' }, { ru: 'электрик', kk: 'электрик' }, { ru: 'юрист', kk: 'заңгер' }];
const VACANCIES = OPPORTUNITIES.find((o) => o.id === 'vacancies')?.url;

export const readQuery = (raw) => { try { return decodeURIComponent(raw || '').slice(0, QUERY_MAX); } catch { return ''; } };
const go = (label, small, href) => h('li', {}, h('a', { class: 'line-go', href }, h('span', {}, h('b', {}, label), small ? h('small', {}, small) : null), icon('arrow')));
const group = (id, items) => (items.length ? h('section', { class: 'found-group' }, h('h2', {}, w(`g_${id}`)), h('ul', { class: 'lines' }, items)) : null);

function careerLine(id, near) {
  const c = careerById(id);
  return h('li', {}, h('a', { class: 'line-go', href: `#/careers/${c.id}` }, sticker(c.id),
    h('span', {}, h('b', {}, tx(c.name)), h('small', {}, up(tx(c.short)), ' · ', w(c.study.here ? 'here' : 'away'), near ? [' · ', w('near')] : null)), icon('arrow')));
}

function results(q) {
  const r = findAll(q);
  const blocks = [
    group('careers', [...r.careers.map((c) => careerLine(c.id, false)), ...r.near.map((id) => careerLine(id, true))]),
    group('study', r.study.map((s) => go(tx(s.place.org.name), [tx(s.place.what), '. ', tx(s.place.org.address)], `#/city/industries/${s.dir}`))),
    group('places', r.places.map((p) => OPPORTUNITIES.find((o) => o.id === p.id)).map((o) => h('li', {}, h('a', { class: 'line-go', href: o.href || '#/city/places' },
      h('span', {}, h('b', {}, tx(o.name)), h('small', {}, tag(o.level, w(o.level)), ' ', tx(o.text))), icon('arrow'))))),
    group('tasks', r.tasks.map((x) => directionById(x.id)).map((d) => go(tx(d.task.title), tx(d.name), `#/task/${d.id}`))),
    group('stories', r.stories.map((s) => STORIES.find((x) => x.id === s.id)).map((s) => go(tx(s.who), s.steps.map(tx).join(' → '), `#/city/industries/${s.dir}`))),
    group('schools', r.schools.map((s) => SCHOOLS.find((x) => x.id === s.id)).map((s) => go(tx(s.name), w('trial', { y: TRIAL_YEAR, d: showDate(s.date), time: s.time }), '#/city/try'))),
  ].filter(Boolean);
  const ask = h('section', { class: 'note' }, h('h2', {}, r.total ? w('moreT') : w('noneT', { q })), h('p', {}, r.total ? w('more') : w('none')),
    h('div', { class: 'row' }, planButton({ key: `find-${r.terms.join('-')}`, term: 'short', text: w('ask', { q }), link: `#/find/${encodeURIComponent(q)}` }),
      VACANCIES ? external(w('jobs'), VACANCIES, 'btn secondary') : null, textLink(w('all'), '#/careers')));
  return { r, blocks: [...blocks, ask] };
}

export function viewFind(raw = '') {
  let q = readQuery(raw);
  const count = h('p', { class: 'state', role: 'status' });
  const out = h('div', { class: 'found' });
  const draw = () => {
    const query = q.trim();
    if (!query) { count.textContent = w('empty'); out.replaceChildren(); return; }
    const { r, blocks } = results(query);
    count.textContent = w('found', { n: r.total });
    out.replaceChildren(...blocks);
  };
  // Адрес меняем без перехода, чтобы поиском можно было поделиться, а курсор не сбивался.
  const keep = () => history.replaceState(null, '', `#/find/${encodeURIComponent(q.trim())}`);
  const input = h('input', { id: 'find-all', type: 'search', maxlength: QUERY_MAX, autocomplete: 'off', enterkeyhint: 'search', placeholder: w('ph'), value: q,
    oninput: (e) => { q = e.target.value; draw(); keep(); } });
  const example = (x) => h('button', { type: 'button', class: 'chip', onclick: () => { q = tx(x); input.value = q; draw(); keep(); } }, tx(x));
  draw();
  return page('', [headPic('s-careers'), ...lead(w('title'), w('lead'))],
    h('section', { class: 'finder' }, h('form', { class: 'seek', role: 'search', onsubmit: (e) => { e.preventDefault(); input.blur(); } },
      h('label', { for: 'find-all' }, w('label')), input),
      h('div', { class: 'chips', role: 'group', 'aria-label': w('try') }, EXAMPLES.map(example))),
    count, out);
}
