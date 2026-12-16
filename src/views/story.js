// «Расскажите, как вы выросли»: взрослый присылает свою историю роста. Регистрации нет: история уходит ссылкой,
// команда проверяет её (созвон, документ) и только потом добавляет в data/growth.js с пометкой «рассказал сам».
// Три примера ниже выдуманы и подписаны так на экране. В поиск, чат и «Истории роста» они не попадают.
import { pack, readStory, readFact, STORY, FACT } from '../codec.js';
import { h, hasContact, whatsappUrl } from '../ui.js';
import { page, lead, button, link, external, copyButton, textLink, icon, errorLine, appUrl, tag } from '../parts.js';
import { t, tx, words } from '../i18n.js';

const L = (ru, kk) => ({ ru, kk });
export const W = {
  title: L('Расскажите, как вы выросли', 'Қалай өскеніңізді айтып беріңіз'),
  lead: L('Для взрослых, которые учились или работают в Балхаше. Школьнику важно увидеть настоящий путь: с чего человек начинал и кем стал. Регистрация не нужна.', 'Балқашта оқыған немесе жұмыс істейтін ересектерге арналған. Оқушыға нақты жолды көру маңызды: адам неден бастап, кім болды. Тіркелу қажет емес.'),
  how: L('Как это работает', 'Бұл қалай жұмыс істейді'),
  how1: L('Вы пишете путь по шагам, без имени и контактов.', 'Жолыңызды қадам бойынша жазасыз, атыңыз бен байланысыңызсыз.'),
  how2: L('Сайт делает ссылку. Отправьте её знакомому из команды BAĞDAR.', 'Сайт сілтеме жасайды. Оны BAĞDAR командасындағы танысыңызға жіберіңіз.'),
  how3: L('Команда созванивается с вами и проверяет историю. Только после этого она появится в «Историях роста» с пометкой «рассказал сам».', 'Команда сізбен хабарласып, тарихты тексереді. Содан кейін ғана ол «Өсу тарихтарында» «өзі айтып берді» белгісімен шығады.'),
  job: L('Кем вы работаете сейчас', 'Қазір кім болып жұмыс істейсіз'), jobPh: L('например, мастер участка', 'мысалы, учаске шебері'),
  city: L('Где работаете', 'Қай жерде жұмыс істейсіз'), cityPh: L('Балхаш', 'Балқаш'),
  steps: L('Ваш путь по шагам, от первого к последнему', 'Жолыңыз қадам бойынша, біріншісінен соңғысына дейін'),
  stepsHelp: L('Нужно хотя бы два шага. Без названий фирм, если не хотите их называть.', 'Кемінде екі қадам керек. Қаламасаңыз, ұйым атауынсыз.'),
  step: L('Шаг {n}', '{n}-қадам'), stepPh: L('например, колледж в Балхаше, сварочное дело', 'мысалы, Балқаштағы колледж, дәнекерлеу ісі'),
  tip: L('Совет школьнику (необязательно)', 'Оқушыға кеңес (міндетті емес)'),
  adult: L('Мне 18 лет или больше', 'Маған 18 жас немесе одан көп'),
  agree: L('Разрешаю команде BAĞDAR связаться со мной через того, кому я отправлю ссылку, и опубликовать историю без имени и контактов', 'BAĞDAR командасына сілтемені жіберген адам арқылы маған хабарласуға және тарихты атсыз, байланыссыз жариялауға рұқсат беремін'),
  make: L('Сделать ссылку', 'Сілтеме жасау'),
  needJob: L('Напишите, кем вы работаете.', 'Кім болып жұмыс істейтініңізді жазыңыз.'),
  needSteps: L('Напишите хотя бы два шага пути.', 'Жолдың кемінде екі қадамын жазыңыз.'),
  needAdult: L('Истории принимаем только от взрослых 18+.', 'Тарихты тек 18+ ересектерден қабылдаймыз.'),
  needAgree: L('Без согласия мы не сможем опубликовать историю.', 'Келісімсіз тарихты жариялай алмаймыз.'),
  noContact: L('Уберите телефон или почту из текста: команда свяжется через того, кому вы отправите ссылку.', 'Мәтіннен телефонды немесе поштаны алып тастаңыз: команда сілтемені жіберген адам арқылы хабарласады.'),
  ready: L('Ссылка готова', 'Сілтеме дайын'),
  readyT: L('Отправьте её знакомому из команды BAĞDAR. Пока команда не проверила историю, на сайте её никто не увидит.', 'Оны BAĞDAR командасындағы танысыңызға жіберіңіз. Команда тексермейінше, тарихты сайтта ешкім көрмейді.'),
  msg: L('Моя история роста для BAĞDAR:', 'BAĞDAR үшін менің өсу тарихым:'),
  open: L('Посмотреть, как её увидит команда', 'Команда қалай көретінін қарау'),
  inT: L('Присланная история', 'Жіберілген тарих'),
  inL: L('Её ещё никто не проверял. Не публикуйте и не показывайте её школьникам как факт, пока не созвонились с автором.', 'Оны әлі ешкім тексерген жоқ. Авторымен сөйлеспейінше, оны жарияламаңыз және оқушыларға факт ретінде көрсетпеңіз.'),
  unchecked: L('Не проверено', 'Тексерілмеген'),
  teamT: L('Что сделать команде', 'Командаға не істеу керек'),
  team1: L('Созвониться с автором через того, кто прислал ссылку. Спросить, где можно проверить шаги: документ, статья, сайт работодателя.', 'Сілтемені жіберген адам арқылы авторға хабарласу. Қадамдарды қайдан тексеруге болатынын сұрау: құжат, мақала, жұмыс берушінің сайты.'),
  team2: L('Если подтвердилось, добавить в data/growth.js с пометкой «рассказал сам» и датой проверки.', 'Расталса, data/growth.js файлына «өзі айтып берді» белгісімен және тексеру күнімен қосу.'),
  tipWas: L('Совет', 'Кеңес'),
  fakeT: L('Выдуманные примеры', 'Ойдан шығарылған мысалдар'),
  fakeL: L('Этих людей не существует. Мы придумали три истории, чтобы показать, как будет выглядеть настоящая. Настоящие истории роста с источниками есть в разделе «Мой город».', 'Бұл адамдар жоқ. Нағыз тарих қалай көрінетінін көрсету үшін үш тарихты ойдан шығардық. Дереккөзі бар нағыз өсу тарихтары «Менің қалам» бөлімінде.'),
  fake: L('Выдуманный пример', 'Ойдан шығарылған мысал'),
  real: L('Настоящие истории роста', 'Нағыз өсу тарихтары'),
  // «Поделиться данными»
  fTitle: L('Знаешь ответ? Поделись', 'Жауабын білесің бе? Бөліс'),
  fLead: L('Если ты знаешь то, чего нет в базе BAĞDAR, например цену учёбы или есть ли общежитие, напиши. Команда проверит звонком и добавит с пометкой «со слов пользователя». Пока не проверили, другие это не увидят.', 'BAĞDAR базасында жоқ нәрсені білсең, мысалы оқу бағасын немесе жатақхана бар-жоғын, жаз. Команда қоңырау шалып тексереді де, «пайдаланушының сөзі» белгісімен қосады. Тексерілмейінше, оны басқалар көрмейді.'),
  fQ: L('Вопрос', 'Сұрақ'), fQPh: L('например, сколько стоит учёба в колледже «Казахмыс»', 'мысалы, «Қазақмыс» колледжінде оқу қанша тұрады'),
  fA: L('Что ты знаешь', 'Не білесің'),
  fHow: L('Откуда ты это знаешь', 'Мұны қайдан білесің'),
  how_call: L('Позвонил(а) или спросил(а) в самой организации', 'Ұйымның өзіне хабарластым немесе сұрадым'),
  how_site: L('Прочитал(а) на официальном сайте', 'Ресми сайттан оқыдым'),
  how_study: L('Учусь или работаю там', 'Сонда оқимын немесе жұмыс істеймін'),
  how_people: L('Слышал(а) от знакомых', 'Таныстардан естідім'),
  fNeedQ: L('Напиши, о чём вопрос.', 'Сұрақ не туралы екенін жаз.'),
  fNeedA: L('Напиши, что ты знаешь.', 'Не білетініңді жаз.'),
  fNeedHow: L('Выбери, откуда ты это знаешь.', 'Мұны қайдан білетініңді таңда.'),
  fNoContact: L('Убери телефон, почту и имена: они не нужны.', 'Телефонды, поштаны және аттарды алып таста: олар керек емес.'),
  fMake: L('Сделать ссылку для команды', 'Командаға сілтеме жасау'),
  fReadyT: L('Отправь её знакомому из команды BAĞDAR или классному руководителю. Пока команда не проверила, на сайте этого никто не увидит.', 'Оны BAĞDAR командасындағы танысыңа немесе сынып жетекшісіне жібер. Команда тексермейінше, мұны сайтта ешкім көрмейді.'),
  fMsg: L('Данные для BAĞDAR, проверьте, пожалуйста:', 'BAĞDAR үшін дерек, тексеріңізші:'),
  fInT: L('Данные от пользователя', 'Пайдаланушының дерегі'),
  fInL: L('Данные пользователя, могут быть недостоверными. Их ещё никто не проверял.', 'Пайдаланушының дерегі, дұрыс болмауы мүмкін. Оны әлі ешкім тексерген жоқ.'),
  fUser: L('Со слов пользователя, не проверено', 'Пайдаланушының сөзі, тексерілмеген'),
  fTeam1: L('Позвонить в организацию или открыть официальный сайт и сверить ответ.', 'Ұйымға қоңырау шалу немесе ресми сайтты ашып, жауапты салыстыру.'),
  fTeam2: L('Если подтвердилось, добавить в data/ с источником «звонок команды» и датой, пометка «со слов пользователя, проверено командой».', 'Расталса, data/ ішіне «команданың қоңырауы» дереккөзімен және күнімен, «пайдаланушының сөзі, команда тексерді» белгісімен қосу.'),
};
const w = words(W);

// Только образцы для показа формы. В data/ их нет специально: поиск и чат берут факты только оттуда.
export const EXAMPLES = [
  { job: L('Инженер по машинному обучению, работает удалённо', 'Машиналық оқыту инженері, қашықтан жұмыс істейді'), city: L('Балхаш', 'Балқаш'),
    steps: [L('Колледж в Балхаше, информационные системы', 'Балқаштағы колледж, ақпараттық жүйелер'), L('Грант на бакалавриат в Караганде', 'Қарағандыда бакалавриатқа грант'), L('Аналитик данных', 'Деректер талдаушысы'), L('Инженер по машинному обучению', 'Машиналық оқыту инженері')],
    tip: L('Начни с Python и одного своего проекта. Работать удалённо можно и из Балхаша.', 'Python-нан және бір өз жобаңнан баста. Қашықтан Балқаштан да жұмыс істеуге болады.') },
  { job: L('Мастер сварочного участка', 'Дәнекерлеу учаскесінің шебері'), city: L('Балхаш', 'Балқаш'),
    steps: [L('Колледж в Балхаше, сварочное дело', 'Балқаштағы колледж, дәнекерлеу ісі'), L('Сварщик 3 разряда', '3-разрядты дәнекерлеуші'), L('Сварщик 5 разряда', '5-разрядты дәнекерлеуші'), L('Мастер участка', 'Учаске шебері')],
    tip: L('Разряд растёт быстрее, если просишься на сложные швы.', 'Күрделі жіктерді сұрасаң, разряд тезірек өседі.') },
  { job: L('Старшая медсестра', 'Аға мейіргер'), city: L('Балхаш', 'Балқаш'),
    steps: [L('Медицинский колледж в Балхаше', 'Балқаштағы медициналық колледж'), L('Медсестра в отделении', 'Бөлімшедегі мейіргер'), L('Заочно бакалавриат, сестринское дело', 'Сырттай бакалавриат, мейіргер ісі'), L('Старшая медсестра', 'Аға мейіргер')],
    tip: L('Учиться дальше можно, не бросая работу.', 'Жұмысты тастамай-ақ әрі қарай оқуға болады.') },
];

const climb = (steps) => h('ol', { class: 'climb' }, steps.map((x) => h('li', {}, x)));
const card = (badge, s) => h('li', { class: 'told' }, h('p', { class: 'tags' }, badge),
  h('h3', {}, s.job, s.city ? h('small', {}, ` · ${s.city}`) : null), climb(s.steps), s.tip ? h('p', { class: 'muted' }, h('b', {}, `${w('tipWas')}: `), s.tip) : null);
const share = (message, hash) => [h('div', { class: 'row' }, external(t('whatsapp'), whatsappUrl(message), 'btn primary')),
  copyButton(() => message, t('copyLink')), h('a', { class: 'textlink', href: hash }, w('open'), icon('arrow'))];

function examples() {
  return h('section', { class: 'fakes', 'aria-labelledby': 'fakes-t' }, h('div', { class: 'duo' }, h('h2', { id: 'fakes-t' }, w('fakeT')), h('p', { class: 'fake-note' }, w('fakeL'))),
    h('ul', { class: 'figures told-list' }, EXAMPLES.map((s) => card(tag('fake', w('fake')), { job: tx(s.job), city: tx(s.city), steps: s.steps.map(tx), tip: tx(s.tip) }))),
    textLink(w('real'), '#/city'));
}

function form() {
  const error = errorLine('story-error');
  const out = h('div', { class: 'stack' });
  const field = (id, label, max, ph) => [h('label', { for: id }, label), h('input', { id, type: 'text', maxlength: max, placeholder: ph, autocomplete: 'off' })];
  const steps = Array.from({ length: STORY.maxSteps }, (_, i) => h('input', { id: `step-${i}`, type: 'text', maxlength: STORY.step, autocomplete: 'off',
    'aria-label': w('step', { n: i + 1 }), placeholder: i === 0 ? w('stepPh') : w('step', { n: i + 1 }) }));
  const tip = h('textarea', { id: 'story-tip', rows: 3, maxlength: STORY.tip });
  const box = (id, label) => h('label', { class: 'choice', for: id }, h('input', { id, type: 'checkbox' }), h('span', {}, label));
  const [jobL, job] = field('story-job', w('job'), STORY.job, w('jobPh'));
  const [cityL, city] = field('story-city', w('city'), STORY.city, w('cityPh'));
  const adult = box('story-adult', w('adult')), agree = box('story-agree', w('agree'));
  const make = () => {
    const p = steps.map((x) => x.value.trim()).filter(Boolean);
    const all = [job.value, city.value, tip.value, ...p].join(' ');
    let problem = '';
    if (!job.value.trim()) problem = w('needJob');
    else if (p.length < STORY.minSteps) problem = w('needSteps');
    else if (hasContact(all)) problem = w('noContact');
    else if (!adult.querySelector('input').checked) problem = w('needAdult');
    else if (!agree.querySelector('input').checked) problem = w('needAgree');
    error.textContent = problem;
    if (problem) { out.replaceChildren(); return; }
    const hash = `#/story/${pack({ v: 1, s: 1, a: 1, ok: 1, j: job.value.trim(), g: city.value.trim(), p, t: tip.value.trim() })}`;
    out.replaceChildren(h('h2', { tabindex: '-1' }, w('ready')), h('p', {}, w('readyT')), ...share(`${w('msg')}\n${appUrl(hash)}`, hash));
    out.firstChild.focus();
  };
  return h('div', { class: 'halves' },
    h('div', { class: 'stack' }, h('h2', {}, w('how')), h('ol', { class: 'lines' }, h('li', {}, w('how1')), h('li', {}, w('how2')), h('li', {}, w('how3')))),
    h('div', { class: 'stack' }, h('div', {}, jobL, job), h('div', {}, cityL, city),
      h('fieldset', {}, h('legend', {}, w('steps')), h('p', { class: 'muted' }, w('stepsHelp')), h('div', { class: 'story-steps' }, steps)),
      h('div', {}, h('label', { for: 'story-tip' }, w('tip')), tip), adult, agree, error, h('div', { class: 'row' }, button(w('make'), make)), out));
}

// Команда открыла присланную ссылку: показываем историю с пометкой «не проверено» и что делать дальше.
function received(s) {
  return page('', lead(w('inT'), w('inL')),
    h('ul', { class: 'figures told-list one' }, card(tag('idea', w('unchecked')), { job: s.j, city: s.g, steps: s.p, tip: s.t })),
    h('section', { class: 'note' }, h('h2', {}, w('teamT')), h('ol', { class: 'lines' }, h('li', {}, w('team1')), h('li', {}, w('team2')))));
}

export function viewStory(payload = '') {
  if (payload) {
    const s = readStory(payload);
    return s ? received(s) : page('', lead(t('badLink'), t('badLinkText'), link(t('home'), '#/')));
  }
  return page('', lead(w('title'), w('lead')), form(), examples());
}

// ---------- «Знаешь ответ? Поделись» ----------
// #/share/new/<вопрос> — форма, вопрос можно подставить из чата или сравнения колледжей. #/share/<ссылка> — команда видит присланное.
function shareForm(topic) {
  const error = errorLine('fact-error');
  const out = h('div', { class: 'stack' });
  const q = h('input', { id: 'fact-q', type: 'text', maxlength: FACT.q, placeholder: w('fQPh'), autocomplete: 'off', value: topic.slice(0, FACT.q) });
  const a = h('textarea', { id: 'fact-a', rows: 4, maxlength: FACT.a });
  let how = '';
  const make = () => {
    let problem = '';
    if (!q.value.trim()) problem = w('fNeedQ');
    else if (a.value.trim().length < 2) problem = w('fNeedA');
    else if (!how) problem = w('fNeedHow');
    else if (hasContact(`${q.value} ${a.value}`)) problem = w('fNoContact');
    error.textContent = problem;
    if (problem) { out.replaceChildren(); return; }
    const hash = `#/share/${pack({ v: 1, f: 1, q: q.value.trim(), a: a.value.trim(), h: how })}`;
    out.replaceChildren(h('h2', { tabindex: '-1' }, w('ready')), h('p', {}, w('fReadyT')), ...share(`${w('fMsg')}\n${appUrl(hash)}`, hash));
    out.firstChild.focus();
  };
  return page('', lead(w('fTitle'), w('fLead')), h('div', { class: 'stack share-form' },
    h('div', {}, h('label', { for: 'fact-q' }, w('fQ')), q), h('div', {}, h('label', { for: 'fact-a' }, w('fA')), a),
    h('fieldset', {}, h('legend', {}, w('fHow')), FACT.how.map((x) => h('label', { class: 'choice' },
      h('input', { type: 'radio', name: 'fact-how', onchange: () => { how = x; } }), h('span', {}, w(`how_${x}`))))),
    error, h('div', { class: 'row' }, button(w('fMake'), make)), out));
}

function factReceived(d) {
  return page('', lead(w('fInT'), w('fInL')),
    h('div', { class: 'told-list one' }, h('div', { class: 'told user-fact' }, h('p', { class: 'tags' }, tag('idea', w('fUser'))),
      h('h3', {}, d.q), h('p', {}, d.a), h('p', { class: 'muted' }, h('b', {}, `${w('fHow')}: `), w(`how_${d.h}`)))),
    h('section', { class: 'note' }, h('h2', {}, w('teamT')), h('ol', { class: 'lines' }, h('li', {}, w('fTeam1')), h('li', {}, w('fTeam2')))));
}

export function viewShare(arg = '', topic = '') {
  if (arg === 'new' || arg === '') {
    let q = '';
    try { q = decodeURIComponent(topic); } catch { q = ''; }
    return shareForm(q);
  }
  const d = readFact(arg);
  return d ? factReceived(d) : page('', lead(t('badLink'), t('badLinkText'), link(t('home'), '#/')));
}
