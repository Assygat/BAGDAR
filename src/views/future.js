// Раздел 5. Будущее: веер сценариев на ночном небе, годы, отрасли, профессии, проверка на прочность, сигналы.
import { SCENARIOS, TOTALS, YEARS, SECTORS, SIGNALS } from '../../data/forecast.js';
import { CAREERS, careerById } from '../../data/careers.js';
import { QUESTIONS, optionName } from '../../data/compass.js';
import { similar } from '../match.js';
import { h, svg } from '../ui.js';
import { lead, sourceLink, tag, planButton, nextStep, photo, slab } from '../parts.js';
import { rangeBar } from './careers.js';
import { tx, words, num, up } from '../i18n.js';
import { load } from '../store.js';

export const W = {
  on: { ru: 'Мой план', kk: 'Жоспарым' },
  onT: { ru: 'Выбери, что делать с этим на этой неделе', kk: 'Осы аптада бұлармен не істейтініңді таңда' },
  cityT: { ru: 'Что уже меняется и чего ждут', kk: 'Қазір не өзгеріп жатыр және не күтіледі' },
  of16: { ru: 'из 16', kk: '16-дан' },
  skillsT: { ru: 'Посчитали по нашему каталогу: в скольких из 16 профессий нужно каждое умение. Это не прогноз рынка.', kk: 'Каталогымыз бойынша санадық: 16 мамандықтың қаншасында әр дағды керек. Бұл нарық болжамы емес.' },
  skills: { ru: 'Умения, которые пригодятся чаще', kk: 'Жиірек керек болатын дағдылар' },
  jobsNo: { ru: 'Нет в прогнозе: {x}. Это не значит, что работы нет.', kk: 'Болжамда жоқ: {x}. Бұл жұмыс жоқ деген сөз емес.' },
  jobsT: { ru: 'Карагандинская область, 2026–2035 годы. Полоска показывает разброс от плохого сценария до хорошего, черта внутри — базовый.', kk: 'Қарағанды облысы, 2026–2035 жылдар. Жолақ нашар сценарийден жақсысына дейінгі аралықты, ішіндегі сызық базалықты көрсетеді.' },
  jobs: { ru: 'По профессиям', kk: 'Мамандықтар бойынша' },
  fanNoteC: { ru: 'По стране опубликованы только итоги за десять лет, поэтому линии прямые и пунктирные.', kk: 'Ел бойынша тек он жылдың қорытындысы жарияланған, сондықтан сызықтар түзу әрі үзік.' },
  fanNote: { ru: 'Сплошная линия построена по годам. Для двух других сценариев опубликован только итог, поэтому там пунктир.', kk: 'Тұтас сызық жылдар бойынша салынған. Қалған екі сценарийдің тек қорытындысы жарияланған, сондықтан олар үзік сызық.' },
  fanAlt: { ru: 'Три сценария: сколько людей понадобится к 2035 году', kk: 'Үш сценарий: 2035 жылға қарай қанша адам керек болады' },
  notCity: { ru: 'Отдельного прогноза по Балхашу нет.', kk: 'Балқашқа бөлек болжам жоқ.' },
  where: { ru: 'Чей это прогноз', kk: 'Бұл кімнің болжамы' },
  lead: { ru: 'Кого будут искать до 2035 года. Это прогноз, а не обещание, поэтому рядом всегда видны плохой и хороший варианты.', kk: '2035 жылға дейін кімді іздейді. Бұл — уәде емес, болжам, сондықтан қасында әрқашан нашар және жақсы нұсқа көрінеді.' },
  title: { ru: 'Будущее', kk: 'Болашақ' },
  kinds: { ru: 'Как читать эту страницу', kk: 'Бұл бетті қалай оқу керек' },
  fact: { ru: 'Подтверждено', kk: 'Расталған' }, factT: { ru: 'уже произошло, есть источник', kk: 'болып қойған, дереккөзі бар' },
  forecast: { ru: 'Прогноз или план', kk: 'Болжам не жоспар' }, forecastT: { ru: 'ожидает ведомство или компания', kk: 'ведомство немесе компания күтеді' },
  reading: { ru: 'Наш вывод', kk: 'Біздің қорытынды' }, readingT: { ru: 'так мы понимаем цифры, можно спорить', kk: 'сандарды осылай түсінеміз, дауласуға болады' },
  scenario: { ru: 'Сценарий', kk: 'Сценарий' }, scenarioT: { ru: 'что будет, если условия изменятся', kk: 'жағдай өзгерсе не болады' },
  scale: { ru: 'Сколько людей понадобится за десять лет', kk: 'Он жылда қанша адам керек болады' },
  region: { ru: 'Карагандинская область', kk: 'Қарағанды облысы' }, country: { ru: 'Весь Казахстан', kk: 'Бүкіл Қазақстан' },
  people: { ru: 'человек', kk: 'адам' },
  diff: { ru: 'на {n}% {way} базового', kk: 'базалықтан {n}% {way}' }, more: { ru: 'больше', kk: 'көп' }, less: { ru: 'меньше', kk: 'аз' },
  replace: { ru: 'Половина мест появится не потому, что экономика растёт. В базовом сценарии {a} человек заменят тех, кто уйдёт на пенсию или сменит работу, а новых мест будет {b}.', kk: 'Орындардың жартысы экономика өскендіктен пайда болмайды. Базалық сценарийде {a} адам зейнетке шыққан не жұмысын ауыстырғандарды алмастырады, ал жаңа орын {b} болады.' },
  yearsT: { ru: 'Карагандинская область, базовый сценарий, человек в год. По годам опубликован только он.', kk: 'Қарағанды облысы, базалық сценарий, жылына адам. Жылдар бойынша тек осы жарияланған.' },
  you: { ru: 'Когда ты закончишь учёбу?', kk: 'Оқуды қашан бітіресің?' },
  youSay: { ru: 'В {y} году области понадобится около {n} человек по всем профессиям вместе.', kk: '{y} жылы облысқа барлық мамандық бойынша шамамен {n} адам керек болады.' },
  sectors: { ru: 'По отраслям', kk: 'Салалар бойынша' },
  sectorsT: { ru: 'Карагандинская область, базовый сценарий, человек за 2026–2035 годы. Нажми на отрасль, чтобы увидеть связанные профессии.', kk: 'Қарағанды облысы, базалық сценарий, 2026–2035 жылдары адам. Байланысты мамандықтарды көру үшін саланы бас.' },
  noCareer: { ru: 'В нашем каталоге пока нет профессий из этой отрасли.', kk: 'Каталогымызда бұл саладан әзірге мамандық жоқ.' },
  test: { ru: 'Проверь профессию на прочность', kk: 'Мамандықтың беріктігін тексер' },
  testT: { ru: 'Что будет со спросом, если экономика области пойдёт хуже?', kk: 'Облыс экономикасы нашарласа, сұраныс қалай өзгереді?' },
  job: { ru: 'Профессия', kk: 'Мамандық' },
  fall: { ru: 'В плохом сценарии мест на {n}% меньше, чем в базовом: {p} вместо {b}.', kk: 'Нашар сценарийде орын базалықтан {n}% аз: {b} орнына {p}.' },
  strong: { ru: 'Спрос держится лучше среднего по области ({m}%).', kk: 'Сұраныс облыс орташасынан ({m}%) жақсы сақталады.' },
  weak: { ru: 'Спрос падает сильнее среднего по области ({m}%). Запасной план пригодится.', kk: 'Сұраныс облыс орташасынан ({m}%) көбірек төмендейді. Қосалқы жоспар керек болады.' },
  noRow: { ru: 'Этой группы нет в сотне самых востребованных профессий области, поэтому проверить по цифрам нельзя.', kk: 'Бұл топ облыстағы ең сұранысқа ие жүз мамандық ішінде жоқ, сондықтан санмен тексеру мүмкін емес.' },
  carry: { ru: 'Умения, которые не пропадут', kk: 'Жоғалмайтын дағдылар' },
  carryT: { ru: '{x}. С ними проще перейти сюда:', kk: '{x}. Солармен мына жаққа ауысу оңайырақ:' },
  plan: { ru: 'Спросить у специалиста, что он делает, когда работы становится меньше ({x})', kk: 'Маманнан жұмыс азайғанда не істейтінін сұрау ({x})' },
  other: { ru: 'Другая область', kk: 'Басқа облыс' }, city: { ru: 'Балхаш', kk: 'Балқаш' },
  noAi: { ru: 'Про искусственный интеллект', kk: 'Жасанды интеллект туралы' },
  noAiT: { ru: 'Прогноз не говорит, какие из этих профессий изменит ИИ, поэтому и мы не придумываем процентов. Лучший способ узнать: спросить работающего человека, что за него уже делает программа.', kk: 'Болжам ЖИ бұл мамандықтардың қайсысын өзгертетінін айтпайды, сондықтан біз де пайыз ойлап таппаймыз. Білудің ең жақсы жолы: жұмыс істеп жүрген адамнан оның орнына бағдарлама нені істейтінін сұрау.' },
  noAiGoal: { ru: 'Спросить работающего взрослого, что за него уже делает программа', kk: 'Жұмыс істейтін ересек адамнан оның орнына бағдарлама нені істейтінін сұрау' },
};
const w = words(W);
const state = { where: 'region', scenario: 'base', year: '2031', job: '' };

export const drop = ([base, , pes]) => Math.round((1 - pes / base) * 100);
const average = drop([TOTALS.region.base, TOTALS.region.opt, TOTALS.region.pes]);
// Куда проще перейти: из шести ближайших по интересам профессий берём те, где больше общих умений.
const shared = (a, b) => a.skills.filter((s) => b.skills.includes(s)).length;
export const neighbours = (c, n = 3) => similar(c, 6).sort((a, b) => shared(b, c) - shared(a, c)).slice(0, n);

const jobLinks = (ids) => h('p', { class: 'joblinks' }, ids.map((id) => h('a', { href: `#/careers/${id}` }, tx(careerById(id).name))));

// Веер: из одной точки выходят три пути. Высота звезды — число людей за десять лет.
function fan() {
  const box = h('div', { class: 'fan' }), words2 = h('div', { class: 'fan-say', 'aria-live': 'polite' }), note = h('small', {});
  const switcher = h('div', { class: 'tabs two', role: 'group', 'aria-label': w('where') });
  const place = slab(switcher);
  const draw = () => {
    const all = TOTALS[state.where], top = all.opt * 1.06;
    const y = (v) => 100 - (v / top) * 92;
    let sum = 0;
    const real = YEARS.map(([, n], i) => { sum += n; return `L${((i + 1) * 8.2).toFixed(2)} ${y(sum).toFixed(2)}`; }).join('');
    const line = (id) => `<path class="${id === state.scenario ? 'ray on' : 'ray'}${id === 'base' && state.where === 'region' ? '' : ' dash'}" d="M0 100${id === 'base' && state.where === 'region' ? real : `L82 ${y(all[id])}`}" vector-effect="non-scaling-stroke"/>`;
    const stars = SCENARIOS.map((x) => {
      const b = h('button', { type: 'button', class: 'star', 'aria-pressed': String(x.id === state.scenario), onclick: () => { state.scenario = x.id; draw(); box.querySelector('[aria-pressed=true]').focus(); } }, h('i', {}), h('span', {}, tx(x.name)), h('b', {}, num(all[x.id])));
      b.style.setProperty('--y', y(all[x.id]) / 100); return b;
    });
    box.replaceChildren(svg(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${['pes', 'opt', 'base'].map(line).join('')}</svg>`), h('span', { class: 'y0' }, '2026'), h('span', { class: 'y1' }, '2035'), ...stars);
    const v = all[state.scenario], pct = Math.round(Math.abs(v / all.base - 1) * 100), name = SCENARIOS.find((x) => x.id === state.scenario);
    words2.replaceChildren(h('p', { class: 'huge-n' }, num(v)), h('p', {}, `${w('people')}. ${up(tx(name.means))}`, state.scenario === 'base' ? '.' : `, ${w('diff', { n: pct, way: w(v > all.base ? 'more' : 'less') })}.`));
    note.textContent = w(state.where === 'region' ? 'fanNote' : 'fanNoteC');
    switcher.style.setProperty('--n', 2);
    switcher.replaceChildren(h('i', { class: 'slab', 'aria-hidden': 'true' }), ...['region', 'country'].map((x) => h('button', { type: 'button', 'aria-pressed': String(x === state.where), onclick: () => { state.where = x; draw(); switcher.querySelector('[aria-pressed=true]').focus(); } }, w(x)))); place();
  };
  draw();
  return h('section', { class: 'sky-chart' }, h('div', { class: 'fan-top' }, h('h2', {}, w('scale'), ' ', tag('scenario', w('scenario'))), switcher), h('div', { class: 'fan-box' }, words2, h('div', { role: 'group', 'aria-label': w('fanAlt') }, box)), h('p', { class: 'fan-note' }, note, ' ', h('small', {}, w('notCity'), ' ', sourceLink('forecastPdf'))));
}

function years() {
  const top = Math.max(...YEARS.map(([, n]) => n));
  const say = h('p', { class: 'say-year', role: 'status' });
  const cols = h('ol', { class: 'years' }, YEARS.map(([y, n]) => {
    const b = h('button', { type: 'button', 'data-y': y, 'aria-label': `${y}: ${num(n)}`, onclick: () => { state.year = String(y); draw(); } }, h('b', {}, num(n)), h('i', {}), h('span', {}, y));
    b.style.setProperty('--p', n / top);
    return h('li', {}, b);
  }));
  const draw = () => {
    for (const b of cols.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.y === state.year));
    say.textContent = w('youSay', { y: state.year, n: num(YEARS.find(([y]) => String(y) === state.year)[1]) });
  };
  draw();
  return h('section', {}, h('div', { class: 'duo' }, h('h2', {}, w('you')), h('p', {}, tag('forecast', w('forecast')), ' ', w('yearsT'), ' ', sourceLink('forecastPdf'))), cols, say,
    h('p', { class: 'muted' }, w('replace', { a: num(TOTALS.region.replace), b: num(TOTALS.region.fresh) })));
}

function sectors() {
  return h('section', {}, h('div', { class: 'duo' }, h('h2', {}, w('sectors')), h('p', {}, tag('forecast', w('forecast')), ' ', w('sectorsT'), ' ', sourceLink('forecastPdf'))),
    h('div', { class: 'sectors' }, SECTORS.map((s) => {
      const bar = h('i', {}); bar.style.setProperty('--p', s.n / SECTORS[0].n);
      return h('details', {}, h('summary', {}, h('span', {}, tx(s.name)), h('b', {}, num(s.n)), bar), s.careers.length ? jobLinks(s.careers) : h('p', {}, w('noCareer')));
    })));
}

// Профессии каталога, для которых в прогнозе есть строка. Все полоски в одном масштабе.
function occupations() {
  const list = CAREERS.filter((c) => c.region).sort((a, b) => b.region.n[0] - a.region.n[0]);
  const top = Math.max(...list.map((c) => c.region.n[1]));
  return h('section', {}, h('div', { class: 'duo' }, h('h2', {}, w('jobs')), h('p', {}, tag('forecast', w('forecast')), ' ', w('jobsT'), ' ', sourceLink('forecastPdf'))),
    h('ul', { class: 'spread' }, list.map((c) => { const bar = rangeBar(c.region.n, top); return h('li', {}, h('a', { href: `#/careers/${c.id}` }, tx(c.name)), bar, h('b', {}, num(c.region.n[0]))); })),
    h('p', { class: 'muted gap' }, w('jobsNo', { x: CAREERS.filter((c) => !c.region).map((c) => tx(c.name).toLowerCase()).join(', ') })));
}

function skillMap() {
  const list = QUESTIONS.find((q) => q.id === 'skills').options.map(([id, name]) => [name, CAREERS.filter((c) => c.skills.includes(id)).length]).sort((a, b) => b[1] - a[1]);
  return h('section', {}, h('div', { class: 'duo' }, h('h2', {}, w('skills')), h('p', {}, tag('reading', w('reading')), ' ', w('skillsT'))),
    h('ul', { class: 'skill-map' }, list.map(([name, n]) => h('li', {}, h('strong', {}, n, h('small', {}, w('of16'))), h('span', {}, tx(name))))));
}

function strength() {
  const out = h('div', { class: 'stress-out', 'aria-live': 'polite' });
  const draw = () => {
    const c = careerById(state.job);
    const skills = c.skills.map((s) => tx(optionName('skills', s)).toLowerCase()).join(', ');
    const d = c.region ? drop(c.region.n) : null;
    out.replaceChildren(h('div', {}, c.region ? [h('p', { class: 'huge-n' }, `−${d}%`), h('p', {}, w('fall', { n: d, p: num(c.region.n[2]), b: num(c.region.n[0]) }), ' ', sourceLink('forecastPdf')),
      h('p', {}, w(d < average ? 'strong' : 'weak', { m: average }))] : h('p', { class: 'quote' }, w('noRow'))),
      h('div', {}, h('h3', {}, w('carry')), h('p', {}, w('carryT', { x: up(skills) })), jobLinks(neighbours(c).map((x) => x.id)),
      planButton({ key: `back-${c.id}`, term: 'mid', text: w('plan', { x: tx(c.name) }), link: `#/careers/${c.id}` })));
  };
  const pick = h('select', { id: 'job', onchange: (e) => { state.job = e.target.value; draw(); } }, CAREERS.map((c) => h('option', { value: c.id }, tx(c.name))));
  pick.value = state.job; draw();
  return h('section', { class: 'stress' }, h('div', { class: 'stress-top' }, h('div', {}, h('h2', {}, w('test')), h('p', {}, tag('scenario', w('scenario')), ' ', w('testT'))), h('div', {}, h('label', { for: 'job' }, w('job')), pick)), out);
}

const KINDS = ['fact', 'forecast', 'reading'];
const signals = () => h('section', {}, h('h2', {}, w('cityT')), h('div', { class: 'signals' }, KINDS.map((k) => h('div', {}, h('p', { class: 'kind' }, tag(k, w(k)), h('small', {}, w(`${k}T`))),
  SIGNALS.filter((s) => s.kind === k).map((s) => h('article', {}, h('small', {}, [s.place ? w(s.place) : null, tx(s.when)].filter(Boolean).join(', ')), h('h3', {}, tx(s.title)), h('p', {}, tx(s.text), ' ', sourceLink(s.src)), jobLinks(s.careers)))))));

// Ярлыки объясняем в начале: без них прогноз легко принять за обещание.
const legend = () => h('section', { class: 'legend' }, h('h2', {}, w('kinds')), h('ul', {}, ['fact', 'forecast', 'scenario', 'reading'].map((k) => h('li', {}, tag(k, w(k)), h('span', {}, w(`${k}T`))))));

export function viewFuture() {
  state.job ||= careerById(load().focus)?.id || 'nurse';
  return [h('section', { class: 'night-top' }, photo('night'), h('div', { class: 'wrap' }, lead(w('title'), w('lead')), fan())),
    h('div', { class: 'wrap body future-body' }, legend(), years(), sectors(), occupations(), strength(), signals(), skillMap(),
      h('section', {}, h('div', { class: 'duo' }, h('h2', {}, w('noAi')), h('div', {}, h('p', {}, w('noAiT')), planButton({ key: 'ai-ask', term: 'short', text: w('noAiGoal'), link: '#/future' })))),
      nextStep(w('on'), w('onT'), '#/plan', 's-plan'))];
}
