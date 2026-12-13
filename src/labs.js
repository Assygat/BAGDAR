// Мастерские: маленькие модели, в которых можно покрутить условия задачи руками.
// Модель помогает понять ситуацию, но не говорит готовый ответ. Все числа учебные.
import { h, svg } from './ui.js';
import { t } from './i18n.js';

const say = () => h('p', { class: 'lab-say', role: 'status' });
const num = (value, digits = 0) => value.toFixed(digits).replace('.', ',');

function slider(id, label, { min, max, step = 1, value }, oninput) {
  const out = h('output', { for: id });
  const input = h('input', { id, type: 'range', min, max, step, oninput: () => { out.textContent = oninput(Number(input.value)); } });
  input.value = value;
  out.textContent = oninput(value);
  return h('div', { class: 'slider' }, h('label', { for: id }, label), out, input);
}

// Электрика: автомат отключает линию, когда ток больше 16 А.
function energy() {
  const things = [{ name: 'lab_heater', w: 2000 }, { name: 'lab_comp', w: 1500 }, { name: 'lab_lamps', w: 200 }];
  const on = [false, false, false];
  let tripped = false;
  const note = say();
  const breaker = svg(`<svg class="breaker" viewBox="0 0 90 130" aria-hidden="true"><rect class="a" x="5" y="5" width="80" height="120" rx="8"/>
    <rect class="c" x="28" y="24" width="34" height="62" rx="5"/><rect class="b lever" x="32" y="28" width="26" height="26" rx="4"/>
    <text x="45" y="113">16 A</text></svg>`);
  const total = h('strong', { class: 'lab-big' });
  const fill = h('i', {});
  const buttons = things.map((x, i) => h('button', { type: 'button', class: 'switch', 'aria-pressed': 'false',
    onclick: () => { if (!tripped) { on[i] = !on[i]; draw(); } } }, h('span', {}, t(x.name)), h('b', {}, `${x.w} ${t('lab_w')}`)));
  const reset = h('button', { type: 'button', class: 'btn solid', onclick: () => { tripped = false; on.fill(false); draw(); } }, t('lab_reset'));
  const root = h('div', { class: 'lab-energy' }, h('div', { class: 'lab-top' }, breaker, h('div', {}, total, h('div', { class: 'load' }, fill))),
    h('div', { class: 'switches' }, buttons), note, reset);
  function draw() {
    const watts = things.reduce((sum, x, i) => sum + (on[i] ? x.w : 0), 0);
    if (watts / 220 > 16) tripped = true;
    total.textContent = `${watts} ${t('lab_w')}`;
    fill.style.setProperty('--p', Math.min(1, watts / 220 / 16));
    buttons.forEach((b, i) => { b.setAttribute('aria-pressed', String(on[i])); b.disabled = tripped; });
    root.classList.toggle('tripped', tripped);
    reset.hidden = !tripped;
    note.textContent = t(tripped ? 'lab_tripped' : watts ? 'lab_holds' : 'lab_energyStart');
  }
  draw();
  return root;
}

// Автоматика: если поменять датчики местами, видно, что показание уходит вместе с датчиком.
function auto() {
  const sensors = [{ id: 'A', v: 22.1 }, { id: 'B', v: 22.3 }, { id: 'C', v: 39.8 }];
  const note = say();
  const row = h('div', { class: 'gauges' });
  const gauge = (s, place) => {
    const angle = -90 + (s.v / 50) * 180;
    const dial = svg(`<svg viewBox="0 0 100 62" aria-hidden="true"><path class="l" d="M8 56a42 42 0 0 1 84 0"/>
      <path class="hand" d="M50 56V20" transform="rotate(${angle} 50 56)"/><circle class="a" cx="50" cy="56" r="5"/></svg>`);
    return h('div', { class: 'gauge' }, dial, h('b', {}, `${num(s.v, 1)} °C`), h('span', {}, `${t('lab_sensor')} ${s.id}`), h('small', {}, `${t('lab_place')} ${place}`));
  };
  const draw = () => row.replaceChildren(...sensors.map((s, i) => gauge(s, i + 1)));
  const swap = h('button', { type: 'button', class: 'btn solid', onclick: () => {
    sensors.unshift(sensors.pop());
    draw();
    note.textContent = t('lab_swapped');
  } }, t('lab_swap'));
  note.textContent = t('lab_autoStart');
  draw();
  return h('div', {}, row, swap, note);
}

// Металл: 1000 т руды, 1% меди. Ползунок меняет долю меди, которую фабрика сумела забрать.
function metal() {
  const bars = Array.from({ length: 10 }, () => h('i', {}));
  const note = say();
  const control = slider('lab-metal', t('lab_recovery'), { min: 50, max: 100, value: 70 }, (v) => {
    bars.forEach((b, i) => b.style.setProperty('--p', Math.max(0, Math.min(1, v / 10 - i))));
    note.textContent = t('lab_metal', { got: num(v / 10, 1), lost: num(10 - v / 10, 1) });
    return `${v}%`;
  });
  return h('div', {}, h('p', { class: 'lab-cap' }, t('lab_metalCap')), h('div', { class: 'bars', 'aria-hidden': 'true' }, bars), control, note);
}

// Медицина: расставь людей по очереди. Верный порядок не подсказываем.
function med() {
  const people = ['lab_man', 'lab_child', 'lab_student'];
  const order = [];
  const note = say();
  const cards = people.map((key, i) => h('button', { type: 'button', class: 'person', onclick: () => {
    const at = order.indexOf(i);
    if (at >= 0) order.splice(at, 1); else order.push(i);
    draw();
  } }));
  function draw() {
    cards.forEach((card, i) => {
      const place = order.indexOf(i);
      card.setAttribute('aria-pressed', String(place >= 0));
      card.replaceChildren(h('b', {}, place < 0 ? '?' : place + 1), h('span', {}, t(people[i])),
        h('small', {}, place < 0 ? t('lab_tap') : place === 0 ? t('lab_now') : t('lab_wait', { n: place * 10 })));
    });
    note.textContent = t(order.length === 3 ? 'lab_medDone' : 'lab_medStart');
  }
  draw();
  return h('div', {}, h('div', { class: 'people' }, cards), note);
}

// Стройка: заклей окна и дверь, чтобы не красить их. Площадь пересчитывается.
function build() {
  const holes = [{ id: 'w1', s: 3 }, { id: 'w2', s: 3 }, { id: 'w3', s: 3 }, { id: 'd', s: 1.8 }];
  const taped = new Set();
  const area = h('strong', { class: 'lab-big' });
  const note = say();
  const parts = holes.map((x, i) => h('button', { type: 'button', class: x.id === 'd' ? 'hole door' : 'hole', 'aria-pressed': 'false',
    'aria-label': x.id === 'd' ? t('lab_door') : `${t('lab_window')} ${i + 1}`, onclick: (e) => {
      if (taped.has(x.id)) taped.delete(x.id); else taped.add(x.id);
      e.currentTarget.setAttribute('aria-pressed', String(taped.has(x.id)));
      draw();
    } }));
  const wall = h('div', { class: 'wall' }, parts);
  function draw() {
    const minus = holes.reduce((sum, x) => sum + (taped.has(x.id) ? x.s : 0), 0);
    area.textContent = `${num(84 - minus, 1)} м²`;
    note.textContent = t(taped.size === 4 ? 'lab_buildDone' : 'lab_buildStart');
  }
  draw();
  return h('div', {}, wall, h('p', { class: 'lab-cap' }, t('lab_area')), area, note);
}

// Сервис: солнце идёт по небу, жара меняется по часам.
function service() {
  const sky = svg(`<svg class="sky" viewBox="0 0 320 150" aria-hidden="true"><circle class="b sun" cx="0" cy="0" r="17"/>
    <path class="a" d="M0 112q40-10 80 0t80 0 80 0 80 0v38H0z"/><path class="l" d="M60 128V92M36 96q24-22 48 0z"/></svg>`);
  const note = say();
  const control = slider('lab-day', t('lab_hour'), { min: 8, max: 20, value: 10 }, (v) => {
    const part = (v - 8) / 12;
    sky.querySelector('.sun').setAttribute('transform', `translate(${20 + part * 280} ${104 - Math.sin(part * Math.PI) * 78})`);
    const heat = Math.round(34 - Math.abs(v - 14) * 1.7);
    note.textContent = t('lab_heat', { c: heat });
    return `${v}:00`;
  });
  return h('div', {}, sky, control, note);
}

// Педагогика: две одинаковые лепёшки, которые можно разрезать на разное число частей.
function slices(parts) {
  const point = (i) => { const a = (i / parts) * 2 * Math.PI; return `${(50 + 44 * Math.sin(a)).toFixed(1)} ${(50 - 44 * Math.cos(a)).toFixed(1)}`; };
  const cuts = Array.from({ length: parts }, (_, i) => `M50 50L${point(i)}`).join('');
  return svg(`<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="a" cx="50" cy="50" r="44"/>
    <path class="b" d="M50 50V6A44 44 0 0 1 ${point(1)}z"/><path class="cut" d="${cuts}"/></svg>`);
}

function teach() {
  const bread = (id, label, value) => {
    const box = h('div', { class: 'bread' });
    const control = slider(id, label, { min: 2, max: 8, value }, (v) => { box.replaceChildren(slices(v)); return `1/${v}`; });
    return h('div', {}, box, control);
  };
  return h('div', {}, h('div', { class: 'breads' }, bread('lab-b1', t('lab_parts'), 3), bread('lab-b2', t('lab_parts'), 4)), h('p', { class: 'lab-say' }, t('lab_teach')));
}

const LABS = { auto, energy, metal, med, build, service, teach };

export function lab(id) {
  return h('section', { class: 'lab', 'aria-label': t('lab_title') }, h('p', { class: 'lab-title' }, t('lab_title')), LABS[id]());
}
