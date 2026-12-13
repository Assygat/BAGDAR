// Память телефона. Всё лежит только в браузере ученика, на сервер ничего не уходит.
import { cleanPlan } from './plan.js';

const KEY = 'bagdar.v1', OLD = 'roots.v1'; // OLD — прежнее имя проекта, старые ответы не теряем
// compass — ответы Компаса и дата, plan — цели, compare — последние выбранные пути, vs — профессии для сравнения,
// focus — профессия, которую ученик изучает сейчас, drafts — недописанные ответы, seenCity — открывал ли город.
const EMPTY = { lang: null, school: '', attempts: [], requests: [], compass: { answers: {}, day: null }, plan: [], compare: {}, vs: [], focus: '', drafts: {}, seenCity: false };

let memory = null; // запасной вариант, если браузер запретил localStorage

export function load() {
  if (memory) return memory;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLD));
    memory = { ...EMPTY, ...saved };
    if (!Array.isArray(memory.attempts)) memory.attempts = [];
    if (!Array.isArray(memory.requests)) memory.requests = [];
    memory.plan = cleanPlan(memory.plan);
    if (!memory.compass || typeof memory.compass.answers !== 'object' || !memory.compass.answers) memory.compass = structuredClone(EMPTY.compass);
    for (const key of ['compare', 'drafts']) if (!memory[key] || typeof memory[key] !== 'object') memory[key] = {};
  } catch { memory = structuredClone(EMPTY); }
  return memory;
}

export function save(patch) {
  memory = { ...load(), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(memory)); return true; } catch { return false; }
}

export function wipe() {
  memory = structuredClone(EMPTY);
  try { localStorage.removeItem(KEY); localStorage.removeItem(OLD); } catch { /* нечего удалять */ }
}

export const findAttempt = (code) => load().attempts.find((a) => a.c === code) || null;

export function putAttempt(attempt) {
  return save({ attempts: [attempt, ...load().attempts.filter((a) => a.c !== attempt.c)] });
}

// Отзыв принимаем, только если и код, и секретная метка совпали с нашим ответом.
export function acceptReply(attempt, reply) {
  if (!attempt || attempt.c !== reply.c || attempt.n !== reply.n) return null;
  return { ...attempt, status: 'reviewed', reply: { m: reply.m, w: reply.w, i: reply.i, r: reply.r, h: reply.h || 0 } };
}

// Взрослый подтвердил, что открыл ответ. Уже полученный отзыв этим не затираем.
export function acceptReceipt(attempt, got) {
  if (!attempt || attempt.c !== got.c || attempt.n !== got.n) return null;
  return attempt.status === 'reviewed' ? attempt : { ...attempt, status: 'got', gotHere: got.h };
}
