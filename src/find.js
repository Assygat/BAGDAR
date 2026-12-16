// Поиск по всему сайту: профессии, учёба в колледжах города, места, задачи, истории роста и школы.
// Ищем на двух языках сразу. Слово сравниваем с началом слов в тексте, без окончания: «сварка» найдёт «сварщик».
// Если в каталоге этого нет, так и говорим. Похожие профессии каталога показываем отдельно и подписываем «близко».
import { CAREERS } from '../data/careers.js';
import { DIRECTIONS } from '../data/directions.js';
import { OPPORTUNITIES } from '../data/city.js';
import { STORIES } from '../data/growth.js';
import { SCHOOLS } from '../data/schools.js';

export const QUERY_MAX = 60;

// Слова, которые есть почти в каждом запросе и ничего не уточняют.
const STOP = new Set(['в', 'во', 'на', 'и', 'или', 'а', 'для', 'как', 'где', 'кем', 'кто', 'что', 'хочу', 'стать', 'быть', 'по', 'с', 'со', 'к', 'о', 'об', 'из', 'у', 'не', 'мне', 'я', 'это',
  'балхаш', 'балхаше', 'балхаша', 'город', 'городе', 'профессия', 'профессию', 'работа', 'работать', 'учиться', 'можно',
  'мен', 'мені', 'және', 'қалай', 'қайда', 'кім', 'болғым', 'келеді', 'болу', 'балқаш', 'балқашта', 'қала', 'қалада', 'мамандық', 'жұмыс', 'оқу']);

// Разговорные слова, которых нет в описаниях. Ведут к ближайшей профессии каталога, на экране это помечено «близко».
export const NEAR = [
  [['врач', 'доктор', 'дәрігер', 'хирург', 'терапевт', 'педиатр', 'стоматолог', 'медик', 'медицин', 'больниц'], 'doctor'],
  [['медсестр', 'медбрат', 'мейірбике', 'мейіргер', 'фельдшер', 'акушер', 'санитар'], 'nurse'],
  [['айти', 'it', 'ит', 'айтишник', 'разработчик', 'кодер', 'веб', 'программ', 'бағдарлам', 'компьютер'], 'programmer'],
  [['электрик', 'электромонтер'], 'electromechanic'],
  [['энергет', 'подстанц', 'энергия'], 'power'],
  [['шахтер', 'горняк', 'металл', 'завод', 'плавил', 'медь', 'мыс'], 'metallurgist'],
  [['сварк', 'сварщ', 'дәнекер'], 'welder'],
  [['строител', 'стройк', 'құрылыс', 'маляр', 'штукатур', 'плиточ', 'ремонт'], 'finisher'],
  [['инженер', 'прораб', 'архитект'], 'civil'],
  [['повар', 'аспаз', 'кулинар', 'кондитер', 'пекар', 'кафе', 'ресторан'], 'cook'],
  [['туризм', 'турист', 'гид', 'экскурс', 'гостиниц', 'отел'], 'guide'],
  [['учител', 'педагог', 'мұғалім', 'преподават'], 'teacher'],
  [['воспитател', 'тәрбиеші', 'балабақша', 'садик', 'няня'], 'kindergarten'],
  [['дизайн', 'художник', 'рисова', 'суретші', 'блогер', 'smm'], 'designer'],
  [['бухгалтер', 'экономист', 'финанс', 'есепші', 'банк'], 'accountant'],
  [['автомат', 'датчик', 'робот', 'кип', 'электроник'], 'automation'],
];

export const norm = (s) => String(s ?? '').toLowerCase().replace(/ё/g, 'е').slice(0, QUERY_MAX);
const split = (s) => String(s).toLowerCase().replace(/ё/g, 'е').split(/[^0-9a-zа-яәғқңөұүһі]+/).filter(Boolean);
// Основа слова: у длинных отрезаем окончание. Короткие слова и числа сравниваем целиком.
const stem = (x) => (/^\d+$/.test(x) ? x : x.length > 6 ? x.slice(0, -2) : x.length > 4 ? x.slice(0, -1) : x);

export function terms(q) {
  return [...new Set(split(norm(q)).filter((x) => !STOP.has(x)).map(stem))].slice(0, 6);
}

// Слова текста на двух языках. Короткие основы (до 3 букв) и числа должны совпасть целиком, иначе «ит» найдёт что угодно.
const bag = (...texts) => split(texts.flat().filter(Boolean).flatMap((x) => (typeof x === 'string' ? [x] : [x.ru, x.kk])).join(' '));
const hit = (words, term) => words.some((w) => (term.length <= 3 ? w === term : w.startsWith(term)));

// found — сколько слов запроса нашлось; score — то же, но совпадение в названии весит больше.
function score(title, body, ts) {
  let s = 0, found = 0;
  for (const x of ts) {
    const inTitle = hit(title, x), inBody = inTitle || hit(body, x);
    if (inBody) found++;
    s += inTitle ? 3 : inBody ? 1 : 0;
  }
  return { found, score: found ? s + found * 10 : 0 };
}
const item = (base, title, body, ts) => ({ ...base, ...score(title, body, ts) });
const rank = (list) => list.filter((x) => x.found > 0).sort((a, b) => b.score - a.score);
const close = (x, key) => { const k = stem(key); return x.startsWith(k) || (x.length >= 4 && k.startsWith(x)); };
export const nearIds = (ts) => [...new Set(NEAR.filter(([keys]) => ts.some((x) => keys.some((k) => close(x, k)))).map(([, id]) => id))];

export function findAll(q) {
  const ts = terms(q);
  const empty = { terms: ts, careers: [], near: [], study: [], places: [], tasks: [], stories: [], schools: [], total: 0 };
  if (!ts.length) return empty;
  const all = {
    careers: rank(CAREERS.map((c) => item({ id: c.id, dir: c.dir }, bag(c.name), bag(c.short, c.day, c.study.text), ts))),
    study: rank(DIRECTIONS.flatMap((d) => d.places.filter((p) => p.org.phone).map((p, i) => item({ id: `${d.id}-${i}`, dir: d.id, place: p }, bag(p.what), bag(p.org.name, d.name), ts)))),
    places: rank(OPPORTUNITIES.map((o) => item({ id: o.id }, bag(o.name), bag(o.text), ts))),
    tasks: rank(DIRECTIONS.map((d) => item({ id: d.id }, bag(d.name, d.task.title), bag(d.short, d.task.story), ts))),
    stories: rank(STORIES.map((s) => item({ id: s.id, dir: s.dir }, bag(s.who), bag(s.steps), ts))),
    schools: rank(SCHOOLS.map((s) => item({ id: s.id }, bag(s.name), [], ts))),
  };
  // Оставляем то, где нашлось больше всего слов: на «школа 9» нужна школа № 9, а не все школы.
  const best = Math.max(...Object.values(all).flat().map((x) => x.found), 0);
  for (const k of Object.keys(all)) all[k] = all[k].filter((x) => x.found === best);
  const { careers, study, tasks } = all;
  const near = nearIds(ts).filter((id) => !careers.some((c) => c.id === id));
  // Нашлась профессия: показываем учёбу и задачу её отрасли, даже если слова запроса там нет.
  const dirs = new Set([...careers, ...near.map((id) => CAREERS.find((c) => c.id === id))].map((c) => c?.dir).filter(Boolean));
  for (const d of dirs) {
    if (!tasks.some((x) => x.id === d)) tasks.push({ id: d, found: 0, score: 0 });
    DIRECTIONS.find((x) => x.id === d).places.forEach((p, i) => { if (p.org.phone && !study.some((x) => x.id === `${d}-${i}`)) study.push({ id: `${d}-${i}`, dir: d, place: p, found: 0, score: 0 }); });
  }
  const out = { terms: ts, near, ...all };
  out.total = near.length + Object.values(all).reduce((n, x) => n + x.length, 0);
  return out;
}
