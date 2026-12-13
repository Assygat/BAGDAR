// Номер версии для работы без интернета: npm run version. Он считается по содержимому файлов сайта,
// поэтому после любой правки браузер скачает весь набор заново и не смешает новый код со старым оформлением.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const code = () => readFileSync(new URL('sw.js', root), 'utf8');

export const files = () => new Function(`${code().slice(code().indexOf('const FILES'), code().indexOf('self.addEventListener'))} return FILES;`)();
export const saved = () => code().match(/const CACHE = 'bagdar-([^']+)'/)[1];
export function version() {
  const sum = createHash('sha256');
  for (const name of files().filter((x) => x !== './')) {
    const body = readFileSync(new URL(name, root));
    // Git на Windows может поменять концы строк, номер от этого меняться не должен.
    sum.update(name).update(/\.(js|css|html|svg|webmanifest)$/.test(name) ? body.toString('utf8').replace(/\r\n/g, '\n') : body);
  }
  return `v${sum.digest('hex').slice(0, 10)}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('sw.js', root), code().replace(/const CACHE = '[^']+'/, `const CACHE = 'bagdar-${version()}'`));
  console.log(`Версия: ${version()}`);
}
