// Собирает docs/ИСТОЧНИКИ.md из data/. Запуск: npm run sources. Руками этот файл не правим.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SOURCES } from '../data/sources.js';
import { INDICATORS, OPPORTUNITIES } from '../data/city.js';
import { LADDERS, STORIES } from '../data/growth.js';
import { DIRECTIONS } from '../data/directions.js';
import { CAREERS } from '../data/careers.js';
import { PATHS, ROWS } from '../data/paths.js';
import { SIGNALS, TOTALS, YEARS } from '../data/forecast.js';

const SCOPE = { city: 'Балхаш', region: 'Карагандинская область', country: 'Казахстан' };
const line = (cells) => `| ${cells.map((x) => String(x).replace(/\|/g, '/')).join(' | ')} |`;
const src = (k) => (k ? `[${k}](${SOURCES[k].url})` : 'наш совет');
const LEVEL = { verified: 'есть источник', general: 'общие сведения', plan: 'план, ещё не работает', idea: 'предложение, не подтверждено', own: 'учебное задание BAĞDAR' };
const text = (c) => (c ? c.text.ru : 'данных нет');

// Сравнение: сначала строки одного направления целиком, потом только отличия остальных.
const full = (p) => ROWS.map((r) => { const c = p.cells('auto')[r.id]; return line([p.name.ru, r.name.ru, text(c), c ? src(c.src) : '—']); });
const differ = (d) => PATHS.flatMap((p) => ROWS.flatMap((r) => {
  const c = p.cells(d.id)[r.id];
  return text(c) === text(p.cells('auto')[r.id]) ? [] : [line([d.name.ru, p.name.ru, r.name.ru, text(c), c ? src(c.src) : '—'])];
}));

// Эти страницы цитируем только в README и презентации, на сайте их нет.
const DOCS = [
  ['Психометрический тест, подбор профессий, образовательная траектория, кабинет школьного психолога', 'описание сервиса EduNavigator', 'https://testcenter.kz/?page_id=34573&lang=ru', 'Национальный центр тестирования, EduNavigator'],
  ['730 профессий, фильтр по региону и зарплате', 'описание сервиса «Мансап компасы», 18.08.2026', 'https://www.gov.kz/org/enbek/press/news/details/1275834?lang=ru', 'Министерство труда'],
  ['Тесты, видео о профессиях, консультации для 6–11 классов', 'описание сервиса ProfiWay', 'https://profiway.kz/site/index?_lang=ru', 'ProfiWay'],
];

export const report = () => ['# Реестр источников', '', 'Здесь собрано всё, что BAĞDAR утверждает о городе, прогнозе и учёбе, и откуда это взято. Файл создаёт команда `npm run sources` из папки `data/`, руками его не правят. Правила отбора: [ДАННЫЕ.md](ДАННЫЕ.md).', '',
  '«Наш совет» и «наш вывод» значат, что это мнение команды, а не факт из источника. «Данных нет»: искали и не нашли.', '',
  '## Источники', '', '| Ключ | Что это | Тип | Опубликовано | Проверено |', '|---|---|---|---|---|',
  ...Object.entries(SOURCES).map(([k, s]) => line([k, `[${s.title}](${s.url})`, s.type, s.published || 'не указано', s.checked])),
  '', '## Показатели города', '', '| Значение | Что измеряет | Где | Период | Источник |', '|---|---|---|---|---|',
  ...INDICATORS.map((x) => line([x.big.ru, x.unit.ru, SCOPE[x.scope], x.period.ru, src(x.src)])),
  '', '## Прогноз потребности в кадрах, 2026–2035', '', '| Значение | Что измеряет | Где | Источник |', '|---|---|---|---|',
  ...['region', 'country'].flatMap((w) => [['base', 'базовый'], ['opt', 'оптимистичный'], ['pes', 'пессимистичный']].map(([id, n]) => line([TOTALS[w][id], `человек за десять лет, ${n} сценарий`, SCOPE[w], src('forecastPdf')]))),
  ...YEARS.map(([y, n]) => line([n, `человек в ${y} году, базовый сценарий`, SCOPE.region, src('forecastPdf')])),
  ...CAREERS.filter((c) => c.region).map((c) => line([c.region.n.join(' / '), `человек за десять лет, базовый / оптимистичный / пессимистичный. Группа «${c.region.group.ru}», профессия в BAĞDAR: ${c.name.ru}`, SCOPE.region, src('forecastPdf')])),
  '', '## Факты направлений', '', '| Направление | Факт | Где | Источник |', '|---|---|---|---|',
  ...DIRECTIONS.flatMap((d) => d.facts.map((f) => line([d.name.ru, f.text.ru, SCOPE[f.scope], src(f.src)]))),
  '', '## Куда расти', '', 'Истории взяты из статей и отзывов, где рассказывают об удачных примерах. Средний путь они не показывают.', '', '| О ком или о чём | Ступени | Где | Источник |', '|---|---|---|---|',
  ...STORIES.map((s) => line([s.who.ru, s.steps.map((x) => x.ru).join(' → '), SCOPE.city, src(s.src)])),
  ...Object.values(LADDERS).map((s) => line([s.name.ru, s.steps.map((x) => x.ru).join(' → '), SCOPE.country, src(s.src)])),
  '', '## Возможности города', '', '| Возможность | Уверенность | Источник |', '|---|---|---|',
  ...OPPORTUNITIES.map((o) => line([o.name.ru, LEVEL[o.level], o.src ? src(o.src) : 'раздел BAĞDAR'])),
  '', '## Сигналы о будущем', '', '| Когда | Что | Вид | Источник |', '|---|---|---|---|',
  ...SIGNALS.map((s) => line([s.when.ru, s.text.ru, { fact: 'факт', forecast: 'прогноз или план', reading: 'наш вывод' }[s.kind], s.src ? src(s.src) : 'вывод команды'])),
  '', '## Сравнение путей, направление «Автоматика и электроника»', '', '| Путь | Строка | Что написано | Источник |', '|---|---|---|---|',
  ...PATHS.flatMap(full),
  '', '## Сравнение путей, остальные направления', '', 'Показаны только ответы, которые отличаются от таблицы выше.', '', '| Направление | Путь | Строка | Что написано | Источник |', '|---|---|---|---|---|',
  ...DIRECTIONS.filter((d) => d.id !== 'auto').flatMap(differ),
  '', '## Используем только в документах', '', 'Проверено 13.12.2026.', '', '| Что утверждаем | Уточнение | Источник |', '|---|---|---|',
  ...DOCS.map(([what, note, url, name]) => line([what, note, `[${name}](${url})`]))].join('\n') + '\n';

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('../docs/ИСТОЧНИКИ.md', import.meta.url), report());
  console.log('docs/ИСТОЧНИКИ.md готов');
}
