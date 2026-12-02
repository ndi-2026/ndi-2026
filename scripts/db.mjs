// Commandes de base de données.
//
//   npm run db:new -- scores   crée db/migrations/<date-heure>_scores.sql (vide)
//   npm run db:status          liste les migrations : [x] appliquée, [ ] pas encore
//   npm run db:migrate         applique les migrations manquantes
//   npm run db:seed            insère les données de démo (db/seed.sql)
//   npm run db:reset           efface ta base locale (elle se recrée au prochain npm run dev)
//
// Sans DATABASE_URL : agit sur ta base locale (.local-db/). Arrête npm run dev avant.
// Avec DATABASE_URL : agit sur la base Supabase (réservé au responsable Git).
// db:migrate:deploy est lancé par Railway avant chaque déploiement. Sur tout environnement
// Railway autre que « production » (le site de dev), il ajoute aussi les données de démo
// et les comptes de test. Jamais sur le site du jury.
import { existsSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import pg from 'pg';
import { listMigrations, appliedMigrations, migrate, seed, migrationsDir } from '../server/migrations.js';
import { remoteOptions, openLocal, localDbPath } from '../server/db-connect.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const envPath = path.join(root, '.env');
if (existsSync(envPath)) process.loadEnvFile(envPath);

const [command = 'status', arg] = process.argv.slice(2);
const deploy = process.argv.includes('--deploy');

function newMigration(name) {
  if (!name || !/^[\w-]+$/.test(name)) {
    console.error('Donne un nom sans espace : npm run db:new -- ajout_scores');
    process.exit(1);
  }
  // Date et heure UTC (AAAAMMJJHHMMSS) : deux personnes ne tombent pas sur le même numéro,
  // et l'ordre suit l'heure de création.
  const next = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
  const file = path.join(migrationsDir, `${next}_${name}.sql`);
  writeFileSync(file, `-- ${next} : ${name}\n-- Écrire ici le SQL (create table, alter table...).\n\n`);
  console.log(`Créé : db/migrations/${next}_${name}.sql`);
  console.log('Écris ton SQL dedans, puis relance npm run dev : elle s\'applique toute seule.');
}

async function open() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    if (deploy) {
      console.log('DATABASE_URL non définie : migrations ignorées.');
      process.exit(0);
    }
    console.log('Base locale (.local-db/)');
    const lite = await openLocal();
    return { db: lite, close: () => lite.close() };
  }
  console.log(`Base distante (${new URL(url).hostname})`);
  const client = new pg.Client(remoteOptions(url));
  await client.connect();
  const db = { query: (t, p) => client.query(t, p), exec: (t) => client.query(t) };
  return { db, close: () => client.end() };
}

const actions = {
  async status(db) {
    const done = await appliedMigrations(db);
    for (const f of listMigrations()) console.log(`${done.has(f) ? '[x]' : '[ ]'} ${f}`);
  },
  async migrate(db) {
    const applied = await migrate(db);
    if (applied.length === 0) console.log('Base à jour, rien à appliquer.');
    const env = process.env.RAILWAY_ENVIRONMENT_NAME;
    if (deploy && env && env !== 'production') {
      await seed(db);
      console.log(`Environnement « ${env} » : données de démo et comptes de test ajoutés.`);
    }
  },
  async seed(db) {
    await seed(db);
    console.log('Données de démo insérées (dans les tables vides).');
  },
};

if (command === 'new') {
  newMigration(arg);
} else if (command === 'reset') {
  rmSync(localDbPath, { recursive: true, force: true });
  console.log('Base locale effacée. Elle se recrée (migrations + démo) au prochain npm run dev.');
} else if (actions[command]) {
  const { db, close } = await open();
  try {
    await actions[command](db);
  } catch (err) {
    console.error(err.message);
    console.error('Rien n\'a été modifié pour cette migration. Corrige le fichier puis relance.');
    process.exitCode = 1;
  } finally {
    await close();
  }
} else {
  console.error(`Commande inconnue : ${command} (new, status, migrate, seed, reset)`);
  process.exit(1);
}
