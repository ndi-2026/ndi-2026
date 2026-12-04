// Fabrique les vidéos de la cinématique de fin (portail, ferme) : client/public/musee/fin/<plan>.mp4.
// Le jeu les lit au lieu de calculer les scènes en direct (ça ramait). À relancer après une modif de
// client/src/musee/fin/scenes.js (portail) ou ferme.js.
//
//   npm run dev -w client            (dans un autre terminal, port 5173 par défaut)
//   node scripts/rendre-cinematique.mjs [portail|ferme] [--url http://localhost:5173]
//
// Besoin de Playwright (npx playwright install chromium) et de ffmpeg. Chaque image est figée avec
// window.__finTemps puis capturée, sans les textes (ils restent en HTML par-dessus la vidéo).
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const PLANS = { portail: 10.5, ferme: 14.5 }; // secondes (mêmes durées que Cinematique.jsx)
const IPS = 30;
const args = process.argv.slice(2);
const url = args.includes('--url') ? args[args.indexOf('--url') + 1] : 'http://localhost:5173';
const choisis = args.filter((a) => a in PLANS);
const sortie = new URL('../client/public/musee/fin/', import.meta.url).pathname;
mkdirSync(sortie, { recursive: true });

const navigateur = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
for (const plan of choisis.length ? choisis : Object.keys(PLANS)) {
  const page = await navigateur.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.addInitScript(() => {
    window.__finTemps = 0;
  });
  await page.goto(`${url}/musee?fin=1&direct=1&plan=${plan}`);
  await page.addStyleTag({
    content: '.fin-journal,.fin-trame,.fin-etiquette47,.fin-ouverture,.fin-flash,.fin-glitch,.fin-coupure{display:none!important}',
  });
  const canvas = await page.waitForSelector('.fin-plan__canvas canvas', { timeout: 30000 });
  const dossier = mkdtempSync(join(tmpdir(), `fin-${plan}-`));
  const n = Math.round(PLANS[plan] * IPS);
  for (let i = 0; i < n; i++) {
    // Le portail avance image par image (sa vitesse s'accumule) : on ne saute jamais d'instant.
    await page.evaluate((t) => {
      window.__finTemps = t;
      return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, i / IPS);
    await canvas.screenshot({ path: join(dossier, `${String(i).padStart(4, '0')}.png`) });
    if (i % 30 === 0) console.log(`${plan} : ${i}/${n}`);
  }
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-framerate', String(IPS), '-i', join(dossier, '%04d.png'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    join(sortie, `${plan}.mp4`),
  ]);
  rmSync(dossier, { recursive: true, force: true });
  console.log(`✓ ${plan}.mp4`);
  await page.close();
}
await navigateur.close();
