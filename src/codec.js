// Ответ ученика и отзыв наставника живут внутри ссылки, после знака #.
// Браузер не отправляет эту часть адреса на сервер, поэтому мы ничего не храним.
import { directionById } from '../data/directions.js';

export const LIMITS = { open: 600, quick: 40, comment: 500, role: 60 };
export const INVITES = ['none', 'talk', 'visit', 'again'];
const CODE = /^[A-Z]{3}-\d{3}$/;
const NONCE = /^[a-z0-9]{10}$/;

export function pack(object) {
  const bytes = new TextEncoder().encode(JSON.stringify(object));
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function unpack(text) {
  const binary = atob(String(text).replace(/-/g, '+').replace(/_/g, '/'));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
}

const isText = (v, max) => typeof v === 'string' && v.length <= max;

// Ссылку мог изменить кто угодно, поэтому проверяем каждое поле. Не подошло — возвращаем null.
export function readAnswer(text) {
  try {
    const d = unpack(text);
    const ok = d.v === 1 && CODE.test(d.c) && NONCE.test(d.n) && directionById(d.t)
      && isText(d.q, LIMITS.quick) && isText(d.a, LIMITS.open) && d.a.trim() !== '';
    return ok ? { v: 1, c: d.c, n: d.n, t: d.t, q: d.q, a: d.a } : null;
  } catch { return null; }
}

export function readReply(text) {
  try {
    const d = unpack(text);
    const ok = d.v === 1 && CODE.test(d.c) && NONCE.test(d.n) && isText(d.m, LIMITS.comment)
      && d.m.trim() !== '' && isText(d.w, LIMITS.role) && INVITES.includes(d.i)
      && Array.isArray(d.r) && d.r.length === 3 && d.r.every((x) => x === 0 || x === 1);
    return ok ? { v: 1, c: d.c, n: d.n, m: d.m, w: d.w, i: d.i, r: d.r, h: d.h === 1 ? 1 : 0 } : null;
  } catch { return null; }
}

// Короткое подтверждение «я получил ответ». h: 1 значит, что его сделали на телефоне самого ученика.
export function readReceipt(text) {
  try {
    const d = unpack(text);
    return d.v === 1 && d.g === 1 && CODE.test(d.c) && NONCE.test(d.n) ? { v: 1, g: 1, c: d.c, n: d.n, h: d.h === 1 ? 1 : 0 } : null;
  } catch { return null; }
}

// История роста от взрослого: профессия, город, 2–5 шагов пути, совет. Пока команда её не проверила, это просто текст в ссылке.
export const STORY = { job: 80, city: 40, step: 80, tip: 300, minSteps: 2, maxSteps: 5 };
export function readStory(text) {
  try {
    const d = unpack(text);
    const steps = Array.isArray(d.p) ? d.p : [];
    const ok = d.v === 1 && d.s === 1 && d.a === 1 && d.ok === 1
      && isText(d.j, STORY.job) && d.j.trim() !== '' && isText(d.g, STORY.city) && isText(d.t, STORY.tip)
      && steps.length >= STORY.minSteps && steps.length <= STORY.maxSteps && steps.every((x) => isText(x, STORY.step) && x.trim() !== '');
    return ok ? { v: 1, s: 1, a: 1, ok: 1, j: d.j, g: d.g, p: steps, t: d.t } : null;
  } catch { return null; }
}

// Сведения от пользователя там, где сайт пишет «данных нет»: вопрос, ответ, откуда человек это знает.
// Другим их не показываем, пока команда не проверила: на сайте они появятся с пометкой «со слов пользователя».
export const FACT = { q: 160, a: 300, how: ['call', 'site', 'study', 'people'] };
export function readFact(text) {
  try {
    const d = unpack(text);
    const ok = d.v === 1 && d.f === 1 && isText(d.q, FACT.q) && d.q.trim() !== '' && isText(d.a, FACT.a) && d.a.trim().length >= 2 && FACT.how.includes(d.h);
    return ok ? { v: 1, f: 1, q: d.q, a: d.a, h: d.h } : null;
  } catch { return null; }
}

function randomFrom(alphabet, length) {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

// Код вместо имени: KTR-482. Без I, O, чтобы не путать с цифрами.
export const newCode = () => `${randomFrom('ABDEKLMNRST', 3)}-${randomFrom('0123456789', 3)}`;
// Секретная метка: отзыв примем только от того, кто видел именно эту ссылку.
export const newNonce = () => randomFrom('abcdefghijkmnpqrstuvwxyz23456789', 10);
