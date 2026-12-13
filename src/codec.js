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

function randomFrom(alphabet, length) {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

// Код вместо имени: KTR-482. Без I, O, чтобы не путать с цифрами.
export const newCode = () => `${randomFrom('ABDEKLMNRST', 3)}-${randomFrom('0123456789', 3)}`;
// Секретная метка: отзыв примем только от того, кто видел именно эту ссылку.
export const newNonce = () => randomFrom('abcdefghijkmnpqrstuvwxyz23456789', 10);
