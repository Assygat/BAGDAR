// Задача, ссылка наставнику, подтверждение, отзыв и список моих проб.
import { DIRECTIONS, ORGS, directionById } from '../../data/directions.js';
import { PASSPORTS, STATES, STAGES, isConfirmed, partnerFor, taskState } from '../../data/practice.js';
import { SCHOOLS } from '../../data/schools.js';
import { h, whatsappUrl, hasContact } from '../ui.js';
import { page, lead, title, button, link, external, copyButton, errorLine, safety, today, appUrl, missing, icon, nextStep, planButton, sourceLink, sticker, tag } from '../parts.js';
import { tear } from '../tear.js';
import { lab } from '../labs.js';
import { t, tx, words, showDate } from '../i18n.js';
import { checkQuick } from '../match.js';
import { replyGoal } from '../suggest.js';
import { pack, readAnswer, readReply, readReceipt, newCode, newNonce, LIMITS, INVITES } from '../codec.js';
import { load, save, findAttempt, putAttempt, acceptReply, acceptReceipt } from '../store.js';

const L = (ru, kk) => ({ ru, kk });
export const W = {
  demo: L('Учебная задача', 'Оқу есебі'),
  pass: L('Паспорт задачи', 'Есеп паспорты'),
  result: L('Что получится', 'Не шығады'), need: L('Что нужно знать', 'Не білу керек'),
  time: L('Сколько времени', 'Қанша уақыт'), timeT: L('5–10 минут', '5–10 минут'),
  author: L('Кто придумал', 'Кім құрастырған'), authorT: L('Команда BAĞDAR. Это учебный пример, а не заказ предприятия', 'BAĞDAR командасы. Бұл — кәсіпорын тапсырысы емес, оқу мысалы'),
  how: L('Как сдать', 'Қалай тапсыру керек'), howT: L('Ссылкой в WhatsApp или другом чате. Вместо имени код', 'WhatsApp-та не басқа чатта сілтемемен. Атыңның орнына код'),
  who: L('Кто проверит', 'Кім тексереді'), whoT: L('Взрослый, которого ты знаешь. Попроси {x}', 'Өзің танитын ересек адам. Мынаған өтін: {x}'),
  org: L('Местная организация', 'Жергілікті ұйым'),
  orgNo: L('Для этого направления мы её пока не нашли.', 'Бұл бағыт бойынша әзірге таппадық.'),
  orgFound: L('{org}. Хотим предложить смотреть ответы школьников. Сейчас: {s}. Партнёрства пока нет.', '{org}. Оқушылар жауабын қарауды ұсынғымыз келеді. Қазір: {s}. Серіктестік әзірге жоқ.'),
  orgYes: L('{org}, {role}. Согласие получено {d}.', '{org}, {role}. Келісім берілген күні: {d}.'),
  track: L('Статус задачи', 'Есеп күйі'),
  t_free: L('Свободна', 'Бос'), t_work: L('В работе', 'Орындалуда'), t_sent: L('Отправлено', 'Жіберілді'), t_got: L('Получено', 'Алынды'), t_reviewed: L('Есть отзыв', 'Пікір бар'),
  trackT: L('«Получено» и «Есть отзыв» появятся, только когда взрослый пришлёт тебе ссылку в ответ. Сам сайт их не ставит.', '«Алынды» мен «Пікір бар» тек ересек адам саған жауап сілтеме жібергенде шығады. Сайт оларды өзі қоймайды.'),
  saved: L('Черновик сохраняется на этом телефоне.', 'Қаралама осы телефонда сақталады.'),
  whoSendT: L('Лучше всего попросить {x}. Отправляй только тому, кого знаешь лично.', 'Ең дұрысы мынаған өтіну: {x}. Тек жеке танитын адамға жібер.'),
  after: L('Что будет дальше', 'Әрі қарай не болады'), afterT: L('Взрослый откроет ссылку и пришлёт тебе другую. Открой её в этом же браузере, и статус изменится.', 'Ересек адам сілтемені ашып, саған басқасын жібереді. Оны осы браузерде аш, сонда күйі өзгереді.'),
  noNet: L('Сейчас нет интернета. Ответ сохранён: скопируй ссылку или вернись сюда позже из раздела «Мои пробы».', 'Қазір интернет жоқ. Жауап сақталды: сілтемені көшір немесе кейін «Менің сынамаларым» бөлімінен қайта кел.'),
  gotAsk: L('Сейчас нет времени на отзыв?', 'Қазір пікірге уақытыңыз жоқ па?'), gotAskT: L('Подтвердите, что ответ дошёл. Ученик будет спокоен, а отзыв напишете позже.', 'Жауап жеткенін растаңыз. Оқушы алаңдамайды, ал пікірді кейін жазасыз.'),
  gotMake: L('Подтвердить получение', 'Алғанымды растау'), gotReady: L('Отправьте эту ссылку ученику в тот же чат.', 'Бұл сілтемені оқушыға сол чатқа жіберіңіз.'),
  gotMsg: L('Получил(а) твой ответ {code} в BAĞDAR, отзыв напишу позже. Отметка здесь:', 'BAĞDAR-дағы {code} жауабыңды алдым, пікірді кейін жазамын. Белгі мұнда:'),
  gotOpen: L('Открыть отметку на этом телефоне', 'Белгіні осы телефонда ашу'),
  gotTitle: L('Твой ответ получили', 'Жауабыңды алды'), gotText: L('Отзыва ещё нет, но ответ дошёл. Если за неделю ничего не придёт, вежливо напомни.', 'Пікір әлі жоқ, бірақ жауап жетті. Бір аптада келмесе, әдеппен есіне сал.'),
  hereTag: L('Проба на одном телефоне', 'Бір телефондағы сынақ'),
  same: L('Этот ответ написан на этом же телефоне. Отзыв отсюда мы пометим как пробный.', 'Бұл жауап осы телефонда жазылған. Осы жерден берілген пікірді сынақ деп белгілейміз.'),
  here: L('Ответили с этого же телефона, поэтому мы не можем подтвердить, что это был другой человек.', 'Жауап осы телефоннан берілді, сондықтан басқа адам екенін растай алмаймыз.'),
  self: L('Должность автор указал сам, BAĞDAR её не проверяет.', 'Лауазымын автор өзі жазған, BAĞDAR оны тексермейді.'),
  toPlan: L('Забери следующий шаг в план', 'Келесі қадамды жоспарға ал'),
};
const w = words(W);

// ---------- статус и паспорт ----------
// Пять шагов задачи. Подпись под полосой объясняет, откуда взялся статус.
export function tracker(state, note) {
  const at = STATES.indexOf(state);
  return h('section', { class: 'track', 'aria-label': w('track') }, h('ol', {}, STATES.map((s, i) => h('li', { class: i < at ? 'done' : i === at ? 'now' : null, 'aria-current': i === at ? 'step' : null },
    h('i', { 'aria-hidden': 'true' }, i < at || (i && i === at) ? icon('check') : null), h('span', {}, w(`t_${s}`))))), note ? h('p', { class: 'muted' }, note) : null);
}

// Что известно о местной организации. Слово «партнёр» появится только после подтверждения.
function orgNote(dir) {
  const p = partnerFor(dir);
  if (!p) return w('orgNo');
  const org = tx(ORGS[p.org].name);
  if (isConfirmed(p)) return w('orgYes', { org, role: tx(p.role), d: showDate(p.date) });
  return [w('orgFound', { org, s: tx(p.stage === 'confirmed' ? STAGES.interested : STAGES[p.stage]) }), ' ', sourceLink(ORGS[p.org].src)];
}

function passport(id) {
  const p = PASSPORTS[id];
  const row = (k, ...body) => h('div', {}, h('dt', {}, w(k)), h('dd', {}, h('p', {}, body)));
  return h('section', { class: 'pass' }, h('h2', {}, w('pass'), tag('demo', w('demo'))), h('dl', { class: 'facts4' },
    row('result', tx(p.result)), row('need', tx(p.need)), row('time', w('timeT')), row('how', w('howT')),
    row('who', w('whoT', { x: tx(p.who) })), row('author', w('authorT'))), h('p', { class: 'muted' }, h('b', {}, w('org'), ': '), orgNote(id)));
}

// ---------- задача ----------
function quickField(quick, draft, keep) {
  if (quick.type === 'choice') {
    return h('fieldset', {}, h('legend', {}, tx(quick.question)), quick.options.map((o, i) => h('label', { class: 'choice' },
      h('input', { type: 'radio', name: 'quick', checked: draft.q === String(i), onchange: () => { draft.q = String(i); keep(); } }),
      h('span', {}, tx(o)))));
  }
  return h('div', {}, h('label', { for: 'quick' }, tx(quick.question)),
    h('input', { id: 'quick', type: 'text', inputmode: 'decimal', maxlength: 12, autocomplete: 'off', value: draft.q,
      oninput: (e) => { draft.q = e.target.value; keep(); } }));
}

export function viewTask(id) {
  const d = directionById(id);
  if (!d) return missing();
  const { task } = d;
  const draft = { q: '', a: '', ...load().drafts[id] }; // недописанный ответ ждёт на этом телефоне
  const status = h('div', {});
  const drawStatus = () => status.replaceChildren(tracker(taskState(load(), id), w('trackT')));
  const keep = () => { save({ drafts: { ...load().drafts, [id]: { q: draft.q, a: draft.a } } }); drawStatus(); };
  const verdict = h('p', { class: 'verdict', role: 'status' });
  const error = errorLine('open-error');
  const check = () => {
    const ok = checkQuick(task.quick, draft.q);
    verdict.className = ok ? 'verdict ok' : 'verdict';
    verdict.textContent = ok ? t('right') : `${t('wrong')} ${tx(task.quick.hint)} ${t('canSkip')}`;
  };
  const counter = h('span', {}, `${draft.a.length} / ${LIMITS.open}`);
  const area = h('textarea', { id: 'answer', rows: 6, maxlength: LIMITS.open, 'aria-describedby': 'open-help open-error', value: draft.a,
    oninput: (e) => { draft.a = e.target.value; counter.textContent = `${draft.a.length} / ${LIMITS.open}`; keep(); } });
  const submit = () => {
    const text = draft.a.trim();
    let problem = '';
    if (text.length < 20) problem = t('openShort');
    else if (hasContact(text)) problem = t('openContact');
    error.textContent = problem;
    if (problem) { area.focus(); return; }
    const attempt = { c: newCode(), n: newNonce(), t: id, q: draft.q.trim(), a: text, status: 'ready', day: today() };
    const drafts = { ...load().drafts }; // ответ готов, черновик больше не нужен
    delete drafts[id];
    putAttempt(attempt);
    save({ drafts });
    location.hash = `#/send/${attempt.c}`;
  };
  drawStatus();
  return page('', [h('a', { class: 'textlink', href: '#/try' }, icon('back'), t('nav_try')), sticker(id, 'big'), lead(tx(task.title), tx(task.story))],
    status,
    h('div', { class: 'bench' }, h('div', {}, lab(id), h('p', { class: 'muted' }, tx(d.name), '. ', tx(task.note) || `${w('authorT')}.`)), h('div', {},
      h('section', { class: 'step' }, h('h2', {}, t('step1')), quickField(task.quick, draft, keep), button(t('check'), check, 'secondary'), verdict),
      h('section', { class: 'step' }, h('h2', {}, t('step2')), h('p', {}, tx(task.open)), h('label', { for: 'answer' }, t('openLabel')), area,
        h('p', { class: 'help', id: 'open-help' }, `${t('openPrivacy')} ${w('saved')} `, counter), error, button(t('ready'), submit)))),
    passport(id));
}

// ---------- отправка, проверка наставником, отзыв ----------
const stateOf = (a) => (a.status === 'ready' ? 'work' : a.status);
const hereNote = (text = w('here')) => h('p', { class: 'here' }, tag('demo', w('hereTag')), ' ', text);
const share = (message, hash, label) => [h('div', { class: 'row' }, external(t('whatsapp'), whatsappUrl(message), 'btn primary')), copyButton(() => message, t('copyLink')),
  h('a', { class: 'textlink', href: hash }, label, icon('arrow'))];

export function viewSend(code) {
  const a = findAttempt(code);
  if (!a) return missing();
  const hash = `#/review/${pack({ v: 1, c: a.c, n: a.n, t: a.t, q: a.q, a: a.a })}`;
  const message = `${t('shareMsg', { dir: tx(directionById(a.t).name) })}\n${appUrl(hash)}`;
  const state = h('div', { role: 'status' });
  const draw = () => {
    const now = findAttempt(code);
    state.replaceChildren(tracker(stateOf(now), `${t(`st_${now.status}`)}.`), now.status === 'got' && now.gotHere ? hereNote() : '');
  };
  const markSent = () => {
    const current = findAttempt(code);
    if (current.status === 'ready') putAttempt({ ...current, status: 'sent' });
    draw();
  };
  draw();
  return page('', lead(t('sendTitle'), w('whoSendT', { x: tx(PASSPORTS[a.t].who) })), state, h('div', { class: 'halves' },
    h('div', { class: 'stack' }, h('div', { class: 'ticket' }, h('p', { class: 'ticket-top' }, t('yourCode'), h('span', {}, tx(directionById(a.t).name))), h('strong', { class: 'code' }, a.c)),
      h('h2', {}, w('after')), h('p', {}, w('afterT')), h('p', { class: 'muted' }, h('b', {}, w('org'), ': '), orgNote(a.t))),
    h('div', { class: 'stack' }, navigator.onLine ? null : h('p', { class: 'verdict' }, w('noNet')), share(message, hash, t('juryView')),
      h('div', { class: 'row' }, button(t('iSent'), markSent, 'secondary')))), safety());
}

function shownQuick(quick, raw) {
  if (raw === '') return t('noQuick');
  const value = quick.type === 'choice' ? tx(quick.options[Number(raw)]) || raw : `${raw} ${quick.unit}`.trim();
  return `${value} (${t(checkQuick(quick, raw) ? 'okMark' : 'notOkMark')})`;
}

export function viewReview(payload) {
  const a = readAnswer(payload);
  if (!a) return viewBadLink();
  const { task } = directionById(a.t);
  const here = findAttempt(a.c)?.n === a.n ? 1 : 0; // ответ написан на этом же телефоне: отзыв честно пометим
  const marks = [0, 0, 0];
  let invite = 'none';
  const error = errorLine('review-error');
  const role = h('input', { id: 'role', type: 'text', maxlength: LIMITS.role, placeholder: t('rolePh') });
  const comment = h('textarea', { id: 'comment', rows: 5, maxlength: LIMITS.comment, 'aria-describedby': 'review-error' });
  const out = h('div', {}), gotOut = h('div', { class: 'stack' });
  const confirmGot = () => {
    const hash = `#/got/${pack({ v: 1, g: 1, c: a.c, n: a.n, h: here })}`;
    gotOut.replaceChildren(h('p', { tabindex: '-1' }, h('b', {}, w('gotReady'))), ...share(`${w('gotMsg', { code: a.c })}\n${appUrl(hash)}`, hash, w('gotOpen')));
    gotOut.firstChild.focus();
  };
  const make = () => {
    const text = comment.value.trim();
    let problem = '';
    if (text.length < 10) problem = t('commentNeed');
    else if (hasContact(`${text} ${role.value}`)) problem = t('commentContact');
    error.textContent = problem;
    if (problem) { comment.focus(); return; }
    const hash = `#/reply/${pack({ v: 1, c: a.c, n: a.n, r: marks, m: text, w: role.value.trim(), i: invite, h: here })}`;
    out.replaceChildren(h('h2', { tabindex: '-1' }, t('replyReady')), ...share(`${t('replyMsg', { code: a.c })}\n${appUrl(hash)}`, hash, t('openReply')));
    out.firstChild.focus();
  };
  return page('', lead(`${t('reviewTitle')} ${a.c}`, t('reviewText')), here ? hereNote(w('same')) : null, h('div', { class: 'bench review' },
    h('div', { class: 'stack' }, h('section', { class: 'sheet-in' }, h('h2', {}, tx(task.title)), h('p', { class: 'muted' }, tx(task.story)),
      h('p', {}, h('b', {}, t('quickWas')), ': ', shownQuick(task.quick, a.q)), h('p', {}, h('b', {}, tx(task.open))), h('blockquote', {}, a.a)),
    h('section', { class: 'got' }, h('h3', {}, w('gotAsk')), h('p', { class: 'muted' }, w('gotAskT')), button(w('gotMake'), confirmGot, 'secondary'), gotOut)),
    h('div', { class: 'stack' }, h('fieldset', {}, h('legend', {}, t('rubric')), marks.map((_, i) => h('label', { class: 'choice' },
      h('input', { type: 'checkbox', onchange: (e) => { marks[i] = e.target.checked ? 1 : 0; } }), h('span', {}, t(`r${i}`))))),
      h('div', {}, h('label', { for: 'comment' }, t('comment')), comment), h('div', {}, h('label', { for: 'role' }, t('role')), role),
      h('fieldset', {}, h('legend', {}, t('invite')), INVITES.map((x) => h('label', { class: 'choice' },
        h('input', { type: 'radio', name: 'invite', checked: x === 'none', onchange: () => { invite = x; } }), h('span', {}, t(`inv_${x}`))))),
      error, h('div', { class: 'row' }, button(t('makeReply'), make)), out)));
}

function replyBody(a) {
  const { reply } = a;
  return [h('p', {}, h('b', {}, a.c), ' ', tx(directionById(a.t)?.name)),
    h('blockquote', {}, reply.m), reply.w ? h('p', { class: 'muted' }, `${t('from')}: ${reply.w}. ${w('self')}`) : null, reply.h ? hereNote() : null,
    reply.r.some(Boolean) ? h('ul', { class: 'marks' }, reply.r.map((x, i) => x ? h('li', {}, t(`r${i}`)) : null)) : null,
    reply.i === 'none' ? null : h('p', {}, h('b', {}, t('next')), ': ', t(`inv_${reply.i}`))];
}

const foreign = () => page('', lead(t('foreign'), t('foreignText'), link(t('home'), '#/')));

// Взрослый подтвердил, что ответ дошёл.
export function viewGot(payload) {
  const got = readReceipt(payload);
  if (!got) return viewBadLink();
  const updated = acceptReceipt(findAttempt(got.c), got);
  if (!updated) return foreign();
  putAttempt(updated);
  return page('', lead(w('gotTitle'), w('gotText')), tracker(updated.status, `${t(`st_${updated.status}`)}.`), updated.gotHere ? hereNote() : null,
    h('div', { class: 'row' }, link(t('nav_my'), '#/my'), link(t('nextMore'), '#/try', 'secondary')), safety());
}

export function viewReply(payload) {
  const reply = readReply(payload);
  if (!reply) return viewBadLink();
  const updated = acceptReply(findAttempt(reply.c), reply);
  if (!updated) return foreign();
  putAttempt(updated);
  const again = updated.reply.i === 'again', goal = replyGoal(updated), text = tx(goal.text);
  // Отзыв получен: небо раскрыто полностью, как в конце Компаса.
  const sky = h('div', { class: 'voyage-sky frame' });
  requestAnimationFrame(() => tear(sky, { open: 1.1, delay: .1 }));
  return [h('section', { class: 'voyage reply' }, h('div', { class: 'voyage-text' }, title(t('feedbackTitle')), h('div', { class: 'stack' }, replyBody(updated)),
    h('div', { class: 'row' }, again ? link(t('tryTask'), `#/task/${updated.t}`) : link(t('nextMore'), '#/try'), link(t('nav_my'), '#/my', 'secondary'))), sky),
  h('div', { class: 'wrap body after' }, tracker('reviewed'),
    h('section', {}, h('h2', {}, w('toPlan')), h('ul', { class: 'lines gap' }, h('li', {}, h('span', {}, text), planButton({ ...goal, text })))),
    safety(), nextStep(t('nav_plan'), t('mod_plan'), '#/plan', 's-plan'))];
}

function viewBadLink() { return page('', lead(t('badLink'), t('badLinkText'), link(t('home'), '#/'))); }

// Семь задач: у каждой виден её настоящий статус.
function collection(state) {
  return h('ul', { class: 'stamps' }, DIRECTIONS.map((d) => {
    const s = taskState(state, d.id);
    return h('li', { class: s === 'reviewed' ? 'reviewed' : s === 'free' ? 'empty' : 'tried' }, h('a', { href: `#/task/${d.id}` }, sticker(d.id), h('b', {}, tx(d.name)), h('small', {}, t(`my_${s}`))));
  }));
}

export function viewMy() {
  const state = load(), { attempts, requests } = state;
  const none = !attempts.length && !requests.length;
  return page('', lead(t('nav_my'), none ? t('myEmpty') : t('myLocal'), none ? link(t('myStart'), '#/try') : null), collection(state),
    none ? null : h('ul', { class: 'lines tries' }, requests.map((r) => h('li', {}, h('span', {}, h('b', {}, tx(SCHOOLS.find((s) => s.id === r.school)?.name)), h('small', {}, `${t(`rq_${r.status}`)}, ${showDate(r.day)}`)), h('a', { class: 'textlink', href: '#/ask' }, t('open'), icon('arrow')))),
      attempts.map((a) => h('li', {}, h('div', { class: 'stack' }, a.status === 'reviewed' ? replyBody(a) : h('p', {}, h('b', {}, a.c), ' ', tx(directionById(a.t)?.name)), h('small', {}, `${t(`st_${a.status}`)}, ${showDate(a.day)}`),
        a.status === 'got' && a.gotHere ? hereNote() : null),
      a.status === 'reviewed' ? null : h('a', { class: 'textlink', href: `#/send/${a.c}` }, t('open'), icon('arrow'))))),
    nextStep(t('nav_plan'), t('mod_plan'), '#/plan', 's-plan'));
}
