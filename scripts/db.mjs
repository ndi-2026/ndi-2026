// Migrations et données de démo pour la base Supabase (PostgreSQL).
//
//   npm run db:status          liste les migrations (appliquées ou non)
//   npm run db:migrate         applique les migrations manquantes, dans l'ordre
//   npm run db:seed            insère les données de démo (db/seed.sql)
//   npm run db:new -- scores   crée db/migrations/000X_scores.sql (vide)
//   npm run db:migrate:deploy  idem migrate, lancé par Railway avant chaque déploiement
//                              (ne fait rien si DATABASE_URL n'est pas définie)
//
// Il faut DATABASE_URL dans .env : Supabase > bouton « Connect » > « Session pooler ».
// Cette URL contient le mot de passe de la base : elle reste dans .env, jamais dans le code.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import pg from 'pg';

const root = fileURLToPath(new URL('..', import.meta.url));
const migrationsDir = path.join(root, 'db', 'migrations');
const envPath = path.join(root, '.env');
if (existsSync(envPath)) process.loadEnvFile(envPath);

const [command = 'status', arg] = process.argv.slice(2);
const deploy = process.argv.includes('--deploy');

function listMigrations() {
  return readdirSync(migrationsDir)
    .filter((f) => /^\d{4}_[\w-]+\.sql$/.test(f))
    .sort();
}

function newMigration(name) {
  if (!name || !/^[\w-]+$/.test(name)) {
    console.error('Donne un nom sans espace : npm run db:new -- ajout_scores');
    process.exit(1);
  }
  const last = listMigrations().at(-1);
  const next = String((last ? Number(last.slice(0, 4)) : 0) + 1).padStart(4, '0');
  const file = path.join(migrationsDir, `${next}_${name}.sql`);
  writeFileSync(file, `-- ${next} : ${name}\n-- Écrire ici le SQL (create table, alter table...).\n\n`);
  console.log(`Créé : db/migrations/${next}_${name}.sql`);
}

async function connect() {
  const url = process.env.DATABASE_URL;
  if (!url && deploy) {
    console.log('DATABASE_URL non définie : migrations ignorées.');
    process.exit(0);
  }
  if (!url) {
    console.error('DATABASE_URL manquante dans .env (Supabase > Connect > Session pooler).');
    process.exit(1);
  }
  // Supabase impose SSL. Son certificat n'est pas dans le magasin de Node :
  // on chiffre la connexion sans vérifier le certificat (suffisant pour la nuit).
  const parsed = new URL(url);
  parsed.searchParams.delete('sslmode');
  const local = ['localhost', '127.0.0.1'].includes(parsed.hostname);
  const client = new pg.Client({
    connectionString: parsed.toString(),
    ssl: local ? false : { rejectUnauthorized: false },
  });
  await client.connect();
  await client.query(`
    create table if not exists public.schema_migrations (
      name text primary key,
      applied_at timestamptz not null default now()
    );
    alter table public.schema_migrations enable row level security;
  `);
  return client;
}

async function applied(client) {
  const { rows } = await client.query('select name from public.schema_migrations');
  return new Set(rows.map((r) => r.name));
}

async function status(client) {
  const done = await applied(client);
  for (const f of listMigrations()) console.log(`${done.has(f) ? '[x]' : '[ ]'} ${f}`);
}

async function migrate(client) {
  const done = await applied(client);
  const todo = listMigrations().filter((f) => !done.has(f));
  if (todo.length === 0) return console.log('Base à jour, rien à appliquer.');

  for (const f of todo) {
    const sql = readFileSync(path.join(migrationsDir, f), 'utf8');
    // Chaque migration dans une transaction : tout passe ou rien ne change.
    try {
      await client.query('begin');
      await client.query(sql);
      await client.query('insert into public.schema_migrations (name) values ($1)', [f]);
      await client.query('commit');
      console.log(`OK     ${f}`);
    } catch (err) {
      await client.query('rollback');
      console.error(`ÉCHEC ${f} : ${err.message}`);
      console.error('Rien n\'a été modifié pour cette migration. Corrige le fichier puis relance.');
      process.exitCode = 1;
      return;
    }
  }
}

async function seed(client) {
  const sql = readFileSync(path.join(root, 'db', 'seed.sql'), 'utf8');
  await client.query(sql);
  console.log('Données de démo insérées (si les tables étaient vides).');
}

if (command === 'new') {
  newMigration(arg);
} else if (['status', 'migrate', 'seed'].includes(command)) {
  const client = await connect();
  try {
    await { status, migrate, seed }[command](client);
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
} else {
  console.error(`Commande inconnue : ${command} (status, migrate, seed, new)`);
  process.exit(1);
}
