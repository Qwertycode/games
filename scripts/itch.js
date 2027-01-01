// Builds workspace/<game>.zip for itch.io: the same game, without the parts that only work on our own address.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { games } from './stamp.js';

const root = fileURLToPath(new URL('..', import.meta.url));
mkdirSync(`${root}workspace`, { recursive: true });
for (const g of games) {
  const dir = mkdtempSync(`${tmpdir()}/itch-`), zip = `${root}workspace/${g}.zip`;
  cpSync(`${root}public/${g}`, dir, { recursive: true });
  cpSync(`${root}public/shell.js`, `${dir}/shell.js`);
  for (const f of ['sw.js', 'og.png', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png']) rmSync(`${dir}/${f}`);
  const html = readFileSync(`${dir}/index.html`, 'utf8').replace('../shell.js', 'shell.js').replace('<link rel="manifest" href="manifest.webmanifest">', '').replace('<link rel="apple-touch-icon" href="icon-180.png">', '');
  writeFileSync(`${dir}/index.html`, html);
  rmSync(zip, { force: true });
  execFileSync('zip', ['-qr', zip, '.'], { cwd: dir });
  rmSync(dir, { recursive: true });
  console.log(zip);
}
