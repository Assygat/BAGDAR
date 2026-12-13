// Подсчёт Компаса и проверка короткого ответа в задаче. Здесь нет случайности:
// одинаковые ответы всегда дают одинаковый результат.
import { CAREERS } from '../data/careers.js';
import { QUESTIONS, TYPES, PAIRS } from '../data/compass.js';

export const MAX = { interest: 60, env: 15, subjects: 15, skills: 10 };
const PARTS = ['env', 'subjects', 'skills'];

// Шесть чисел от 0 до 1: насколько ученику интересен каждый тип занятий.
export function typeScores(answers) {
  return TYPES.map((_, type) => {
    const given = QUESTIONS.filter((q) => q.type === type && Number.isInteger(answers[q.id])).map((q) => answers[q.id]);
    return given.length ? given.reduce((a, b) => a + b, 0) / (given.length * 3) : 0;
  });
}

// Вес типа для профессии: (балл O*NET − 1)². Квадрат нужен, чтобы главный тип значил больше второстепенных.
export const weights = (career) => career.onet.map((x) => (x - 1) ** 2);

function share(chosen = [], wanted = []) {
  if (!chosen.length) return { part: 0, hits: [] };
  const hits = chosen.filter((x) => wanted.includes(x));
  return { part: hits.length / Math.min(chosen.length, wanted.length), hits };
}

// Баллы одной профессии и объяснение, откуда они взялись.
export function scoreCareer(career, answers) {
  const types = typeScores(answers);
  const w = weights(career);
  const sum = w.reduce((a, b) => a + b, 0);
  const points = { interest: Math.round(MAX.interest * types.reduce((acc, u, i) => acc + u * w[i], 0) / sum) };
  const hits = {};
  for (const key of PARTS) {
    const s = share(answers[key], career[key]);
    points[key] = Math.round(MAX[key] * Math.min(1, s.part));
    hits[key] = s.hits;
  }
  // Два главных типа профессии: совпали они с интересами ученика или нет.
  const main = w.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(([, i]) => i);
  return {
    career, points, hits,
    total: Object.values(points).reduce((a, b) => a + b, 0),
    fits: main.filter((i) => types[i] >= 0.5),
    misses: main.filter((i) => types[i] < 0.5),
  };
}

export const rankCareers = (answers) => CAREERS.map((c) => scoreCareer(c, answers))
  .sort((a, b) => b.total - a.total || a.career.id.localeCompare(b.career.id));

// Итог: три первые профессии и ещё до двух, если они отстают от третьей не больше чем на три балла.
export function compassResult(answers) {
  const types = typeScores(answers);
  const order = types.map((value, i) => ({ i, value })).sort((a, b) => b.value - a.value || a.i - b.i);
  const ranked = rankCareers(answers);
  const top = ranked.filter((r, i) => i < 3 || (i < 5 && ranked[2].total - r.total <= 3));
  return { types, order, ranked, top, flat: order[0].value - order[5].value < 0.2, weak: order[0].value < 0.4 };
}

const valid = (q, a) => {
  if (q.kind === 'scale') return Number.isInteger(a) && a >= 0 && a <= 3;
  if (q.kind === 'pairs') return Array.isArray(a) && a.length === PAIRS.length && a.every((x) => [-1, 0, 1].includes(x));
  const ids = q.options.map(([id]) => id);
  if (q.kind === 'one') return ids.includes(a);
  return Array.isArray(a) && a.length <= q.max && a.every((x) => ids.includes(x));
};
export const isAnswered = (q, answers) => valid(q, answers?.[q.id]);
export const firstEmpty = (answers) => QUESTIONS.findIndex((q) => !isAnswered(q, answers)); // -1, если готово всё

// Совпадает ли рабочий стиль. Берём самый сильный тип O*NET с каждого края пары. Разница меньше единицы ни о чём не говорит.
export function styleNotes(career, style) {
  const out = { fits: [], clashes: [] };
  PAIRS.forEach((p, i) => {
    const want = style?.[i];
    const [left, right] = p.ends.map((ids) => Math.max(...ids.map((x) => career.onet[x])));
    if (!want || Math.abs(right - left) < 1) return;
    out[Math.sign(right - left) === want ? 'fits' : 'clashes'].push(want < 0 ? p.a : p.b);
  });
  return out;
}

// Профессии с похожим набором интересов: чем меньше расстояние, тем ближе.
export function similar(career, n = 3) {
  const far = (c) => Math.hypot(...c.onet.map((x, i) => x - career.onet[i]));
  return CAREERS.filter((c) => c !== career).sort((a, b) => far(a) - far(b)).slice(0, n);
}

// Проверка короткого ответа в задаче.
export function checkQuick(quick, raw) {
  if (raw === null || raw === undefined) return false;
  const text = String(raw).trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(text)) return false;
  if (quick.type === 'choice') return Number(text) === quick.answer;
  return Math.abs(Number(text) - quick.answer) <= quick.tol + 1e-9;
}
