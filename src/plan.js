// Мой план: список целей на три срока. Функции не меняют старый список, а возвращают новый.
export const TERMS = ['short', 'mid', 'long'];
export const GOAL_MAX = 160;
export const PLAN_MAX = 60;

// key не даёт добавить одну и ту же подсказку дважды. У своих целей ключ случайный.
export function addGoal(plan, { key, term, text, link = '', day }) {
  const clean = String(text || '').trim().slice(0, GOAL_MAX);
  if (!clean || !TERMS.includes(term) || plan.length >= PLAN_MAX || hasGoal(plan, key)) return plan;
  return [...plan, { key, term, text: clean, link, day, done: false }];
}

export const hasGoal = (plan, key) => plan.some((g) => g.key === key);
export const editGoal = (plan, key, text) => {
  const clean = String(text || '').trim().slice(0, GOAL_MAX);
  return clean ? plan.map((g) => (g.key === key ? { ...g, text: clean } : g)) : plan;
};
export const moveGoal = (plan, key, term) => (TERMS.includes(term) ? plan.map((g) => (g.key === key ? { ...g, term } : g)) : plan);
export const toggleGoal = (plan, key) => plan.map((g) => (g.key === key ? { ...g, done: !g.done } : g));
// Поднять или опустить цель внутри своего срока: меняем её местами с соседней.
export function shiftGoal(plan, key, step) {
  const from = plan.findIndex((g) => g.key === key);
  if (from < 0) return plan;
  const same = plan.map((g, i) => [g, i]).filter(([g]) => g.term === plan[from].term).map(([, i]) => i);
  const to = same[same.indexOf(from) + step];
  if (to === undefined) return plan;
  const next = [...plan]; [next[from], next[to]] = [next[to], next[from]];
  return next;
}
export const removeGoal = (plan, key) => plan.filter((g) => g.key !== key);
// Таблица для Excel: точка с запятой и BOM, чтобы русские и казахские буквы открылись без настройки.
// Цель, которая начинается с = + - @, Excel принял бы за формулу, поэтому ставим перед ней апостроф.
export function planCsv(plan, head, termName) {
  const cell = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const safe = (v) => (/^[=+\-@\t\r]/.test(v) ? `'${v}` : v);
  const rows = TERMS.flatMap((term) => plan.filter((g) => g.term === term).map((g) => [termName(term), safe(g.text), g.done ? '✓' : '', g.day || '']));
  return `\uFEFF${[head, ...rows].map((r) => r.map(cell).join(';')).join('\r\n')}`;
}

export const progress = (plan) => ({ done: plan.filter((g) => g.done).length, all: plan.length });

// Из браузера может прийти что угодно, поэтому лишнее отбрасываем.
export const cleanPlan = (raw) => (Array.isArray(raw) ? raw : []).filter((g) => g && typeof g.key === 'string'
  && typeof g.text === 'string' && TERMS.includes(g.term)).slice(0, PLAN_MAX);
