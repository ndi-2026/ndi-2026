// Vérifie que ton poste est prêt pour la nuit. Lancer : npm run verifier
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

let ok = true;
const check = (label, pass, aide) => {
  console.log(`${pass ? '✅' : '❌'} ${label}${pass ? '' : `\n   → ${aide}`}`);
  if (!pass) ok = false;
};
const run = (cmd) => {
  try { return execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; }
};

const [maj, min] = process.versions.node.split('.').map(Number);
check(`Node ${process.versions.node}`, maj > 22 || (maj === 22 && min >= 12), 'Installer Node 22 LTS ou plus : https://nodejs.org');

const git = run('git --version');
check(git || 'Git', !!git, 'Installer Git : https://git-scm.com/downloads');

const name = run('git config user.name');
const email = run('git config user.email');
check(`Identité Git : ${name || '?'} <${email || '?'}>`, !!name && !!email,
  'git config --global user.name "Prénom Nom" puis git config --global user.email "mail-de-ton-compte-github"');

check('Dépendances installées', existsSync('node_modules/react') && existsSync('node_modules/express'), 'Lancer npm install à la racine du projet');

const remote = run('git remote get-url origin');
check(`Dépôt relié à GitHub (${remote || 'aucun'})`, remote.includes('ndi-2026'), 'Cloner avec : git clone https://github.com/ndi-2026/ndi-2026.git');

const fetchOk = run('git ls-remote --heads origin dev');
check('Accès au dépôt GitHub (branche dev visible)', !!fetchOk,
  "Accepter l'invitation à l'orga ndi-2026 et se connecter (gh auth login, ou le gestionnaire d'identifiants Git)");

if (existsSync('.env')) {
  const env = readFileSync('.env', 'utf8');
  check('.env présent', true);
  check('.env sans clé côté client', !/VITE_.*(SERVICE|SECRET)/i.test(env), 'Ne jamais préfixer une clé secrète par VITE_');
} else {
  console.log('ℹ️  Pas de .env : l\'API tournera en mémoire (normal pour la plupart d\'entre nous).');
}

console.log(ok ? '\nTout est prêt. Lance npm run dev et ouvre http://localhost:5173' : '\nCorrige les ❌ ci-dessus, puis relance npm run verifier.');
process.exitCode = ok ? 0 : 1;
