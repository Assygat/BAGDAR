// Попробовать руками: семь мастерских, профпробы школы и страница отрасли.
import { directionById } from '../../data/directions.js';
import { CAREERS } from '../../data/careers.js';
import { SCHOOLS } from '../../data/schools.js';
import { PARTNERS, STAGES, isConfirmed } from '../../data/practice.js';
import { ORGS } from '../../data/directions.js';
import { h, calm, whatsappUrl } from '../ui.js';
import { page, lead, button, link, external, sourceLink, copyButton, safety, today, missing, icon, nextStep, sticker, headPic } from '../parts.js';
import { t, tx, up, words, showDate } from '../i18n.js';
import { load, save } from '../store.js';
import { workshops } from './city.js';

const L = (ru, kk) => ({ ru, kk });
export const W = {
  who: L('Кто проверяет ответы', 'Жауаптарды кім тексереді'),
  whoNow: L('Сейчас только взрослые, которых ты знаешь сам: учитель, мастер, родственник с нужной профессией. Ни одна организация Балхаша пока не согласилась проверять ответы.', 'Қазір тек өзің танитын ересектер: мұғалім, шебер, керек мамандықтағы туыс. Балқаштың бірде-бір ұйымы жауаптарды тексеруге әзірге келіскен жоқ.'),
  whoYes: L('Эти организации согласились смотреть ответы. Должность и дата согласия указаны рядом.', 'Бұл ұйымдар жауаптарды қарауға келісті. Лауазымы мен келісім күні қасында көрсетілген.'),
  whom: L('Кому хотим предложить', 'Кімге ұсынғымыз келеді'),
};
const w = words(W);
const ENBEK = 'https://www.enbek.kz/ru/search/vacancy?region_id=3516';

export function viewTry() {
  return page('', [headPic('s-try'), ...lead(t('tryTitle'), t('tryText'))], workshops(), howItWorks(), whoChecks(), schoolFinder(), nextStep(t('nav_plan'), t('mod_plan'), '#/plan', 's-plan'));
}

// Список берём из data/practice.js. Организация считается участником только после подтверждения.
function whoChecks() {
  const sure = PARTNERS.filter(isConfirmed), rest = PARTNERS.filter((p) => !isConfirmed(p));
  const row = (p, note) => h('li', {}, h('span', {}, h('b', {}, tx(ORGS[p.org].name)), h('small', {}, note)));
  return h('section', { class: 'checkers' }, h('div', { class: 'duo' }, h('h2', {}, w('who')), h('p', {}, w(sure.length ? 'whoYes' : 'whoNow'))),
    sure.length ? h('ul', { class: 'lines' }, sure.map((p) => row(p, `${tx(p.role)}, ${showDate(p.date)}`))) : null,
    rest.length ? h('details', { class: 'fold' }, h('summary', {}, w('whom')), h('ul', { class: 'lines' }, rest.map((p) => row(p, tx(p.stage === 'confirmed' ? STAGES.interested : STAGES[p.stage]))))) : null);
}

function howItWorks() {
  return h('section', { class: 'how' }, h('div', {}, h('h2', {}, t('howTitle')), h('ol', { class: 'steps' }, [1, 2, 3].map((n) => h('li', {}, h('span', {}, t(`how${n}`), h('small', {}, t(`how${n}t`))))))),
    h('figure', { class: 'chat' }, h('figcaption', {}, t('example')), h('p', { class: 'me' }, t('exMe')), h('p', { class: 'they' }, t('exThey'))));
}

// Плитки школ: крупно номер, мелко остальное название.
function schoolTile(s, onclick) {
  const name = tx(s.name);
  const number = name.match(/№ ?\d+/)?.[0];
  return h('button', { type: 'button', class: 'school', 'data-school': s.id, 'aria-label': name, 'aria-pressed': String(load().school === s.id), onclick },
    h('b', {}, number || name), number ? h('span', {}, name.replace(number, '').trim()) : null);
}

export function schoolFinder() {
  const result = h('div', { class: 'ticket-place', 'aria-live': 'polite' });
  const show = (id) => {
    const s = SCHOOLS.find((x) => x.id === id);
    result.replaceChildren(...(s ? [h('div', { class: 'ticket' },
      h('p', { class: 'ticket-top' }, t('ticket'), h('span', {}, tx(s.name))),
      h('p', { class: 'ticket-date' }, showDate(s.date), h('span', {}, s.time)),
      h('p', {}, t('schoolNow'), ' ', sourceLink('ptkTrials')),
      link(t('schoolAsk'), '#/ask'))] : []));
  };
  const tiles = h('div', { class: 'schools' }, SCHOOLS.map((s) => schoolTile(s, () => {
    save({ school: s.id });
    for (const b of tiles.children) b.setAttribute('aria-pressed', String(b.dataset.school === s.id));
    show(s.id);
    result.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
  })));
  show(load().school);
  return h('section', { class: 'trial' }, h('div', { class: 'duo' }, h('h2', {}, t('schoolTitle')), h('p', {}, t('schoolText'))), tiles, result);
}

export function viewAsk() {
  const s = SCHOOLS.find((x) => x.id === load().school);
  if (!s) return page('', lead(t('askTitle'), t('askText')), schoolFinder());
  const area = h('textarea', { id: 'ask', rows: 9,
    value: t('askMsgSchool', { school: tx(s.name), date: showDate(s.date), time: s.time }) });
  const state = h('p', { class: 'state', role: 'status' });
  const draw = () => {
    const r = load().requests.find((x) => x.school === s.id);
    state.textContent = r ? `${t(`rq_${r.status}`)}, ${showDate(r.day)}` : '';
  };
  const mark = (status) => () => {
    save({ requests: [{ school: s.id, status, day: today() }, ...load().requests.filter((x) => x.school !== s.id)] });
    draw();
  };
  const wa = external(t('whatsapp'), whatsappUrl(area.value), 'btn primary');
  area.addEventListener('input', () => { wa.href = whatsappUrl(area.value); });
  draw();
  return page('', lead(t('askTitle'), t('askText')), h('div', { class: 'form' }, h('div', {}, h('label', { for: 'ask' }, tx(s.name)), area),
    h('div', {}, h('div', { class: 'row' }, wa), copyButton(() => area.value, t('copyMessage')),
      h('div', { class: 'row' }, button(t('askSent'), mark('sent'), 'secondary'), button(t('askGot'), mark('got'), 'secondary')), state)), safety());
}

export function viewDirection(id) {
  const d = directionById(id);
  if (!d) return missing();
  return page('', [h('a', { class: 'textlink', href: `#/city/industries/${id}` }, icon('back'), t('nav_city')), sticker(id, 'big'), lead(tx(d.name), `${up(tx(d.short))}.`,
    h('div', { class: 'row' }, link(t('tryTask'), `#/task/${id}`), link(t('compare'), `#/compare/${id}`, 'secondary')))],
    h('section', {}, h('h2', {}, t('facts')), h('ul', { class: 'figures two' }, d.facts.map((f) => h('li', {}, h('p', { class: 'tags' }, h('b', { class: `scope ${f.scope}` }, t(`scope_${f.scope}`))), f.big ? h('strong', {}, tx(f.big)) : null, h('p', {}, tx(f.text), ' ', sourceLink(f.src)))))),
    h('section', { class: 'cant' }, h('h2', {}, t('limit')), h('p', { class: 'quote' }, tx(d.limit), ' ', sourceLink(d.limitSrc))),
    h('section', {}, h('h2', {}, t('nav_careers')), h('ul', { class: 'index two' }, CAREERS.filter((c) => c.dir === id).map((c) => h('li', {}, sticker(c.id), h('a', { href: `#/careers/${c.id}` }, h('strong', {}, tx(c.name)), h('span', {}, up(tx(c.short)))))))),
    h('div', { class: 'halves' }, h('section', {}, h('h2', {}, t('whereTry')), h('ul', { class: 'lines' }, d.places.map(({ org, what }) => h('li', {}, h('span', {}, h('b', {}, tx(org.name)), h('small', {}, tx(what),
      org.phone ? ['. ', tx(org.address), ', ', h('a', { href: `tel:${org.phone.replace(/[^+\d]/g, '')}` }, org.phone), '. ', sourceLink(org.src)] : null))))),
      d.places.some((p) => p.org.phone) ? h('p', { class: 'muted gap' }, t('publicContact')) : null, external(t('vacancies'), ENBEK, 'textlink')),
    h('section', {}, h('h2', {}, t('trialTitle')), d.inTrials ? [h('p', {}, t('trialText'), ' ', sourceLink('ptkTrials')), link(t('schoolAsk'), '#/ask', 'secondary')] : h('p', {}, t('trialOther')))),
    nextStep(tx(d.task.title), t('taskNote'), `#/task/${id}`, 's-try'));
}
