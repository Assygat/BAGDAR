// «Куда здесь расти»: ступени настоящих людей и общие для страны лестницы. Данные в data/growth.js.
import { growthOf } from '../data/growth.js';
import { h } from './ui.js';
import { planButton, sourceLink, tag } from './parts.js';
import { t, tx, words } from './i18n.js';

const L = (ru, kk) => ({ ru, kk });
export const W = {
  no: L('Мы искали, но историй роста в этой отрасли Балхаша не нашли. Спроси человека, который в ней работает: с чего он начинал и кем стал.', 'Іздедік, бірақ Балқаштағы бұл саладан өсу тарихын таппадық. Осы салада істейтін адамнан сұра: неден бастады және кім болды.'),
  goal: L('Спросить у работающего в Балхаше, с чего он начинал и кем стал: {x}', 'Балқашта істейтін адамнан неден бастап, кім болғанын сұрау: {x}'),
  told: L('статья {y} года', '{y} жылғы мақала'), undated: L('дата не указана', 'күні көрсетілмеген'),
  note: L('Это удачные примеры из статей, а не обещание. Обычный путь может быть короче.', 'Бұл — мақалалардағы сәтті мысалдар, уәде емес. Әдеттегі жол қысқарақ болуы мүмкін.'),
};
const w = words(W);

const climb = (steps) => h('ol', { class: 'climb' }, steps.map((x) => h('li', {}, tx(x))));
// Одна история: кто это, ступени, когда рассказано и где прочитать.
export const story = (s) => [h('p', { class: 'tags' }, tag('city', t('scope_city')), ' ', s.year ? w('told', { y: s.year }) : w('undated')), h('h3', {}, tx(s.who)), climb(s.steps), sourceLink(s.src)];
export const growNote = () => h('p', { class: 'muted' }, w('note'));

export function growthBlock(dir, name) {
  const { stories, ladder } = growthOf(dir);
  return [stories.map((s) => h('div', { class: 'grown' }, story(s))),
    ladder ? h('div', { class: 'grown' }, h('p', { class: 'tags' }, tag('country', t('scope_country'))), h('h3', {}, tx(ladder.name)), climb(ladder.steps), sourceLink(ladder.src)) : null,
    stories.length ? growNote() : null,
    stories.length || ladder ? null : h('p', {}, w('no')),
    stories.length ? null : planButton({ key: `grow-${dir}`, term: 'short', text: w('goal', { x: name.toLowerCase() }), link: `#/city/industries/${dir}` })];
}
