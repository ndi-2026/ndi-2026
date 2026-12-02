// Applique les migrations de db/migrations et les données de démo de db/seed.sql.
// Utilisé par le serveur au démarrage (base locale) et par scripts/db.mjs.
// `db` doit fournir query(sql, params) et exec(sql) (plusieurs requêtes d'un coup).
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
export const migrationsDir = path.join(root, 'db', 'migrations');
const seedFile = path.join(root, 'db', 'seed.sql');

export function listMigrations() {
  return readdirSync(migrationsDir)
    // 0001_x.sql (anciennes) ou 20261203221530_x.sql (date et heure UTC) : l'ordre
    // alphabétique est l'ordre d'application, les dates passent après 0001/0002.
    .filter((f) => /^\d+_[\w-]+\.sql$/.test(f))
    .sort();
}

async function ensureTable(db) {
  await db.exec(`
    create table if not exists public.schema_migrations (
      name text primary key,
      applied_at timestamptz not null default now()
    );
    alter table public.schema_migrations enable row level security;
  `);
}

export async function appliedMigrations(db) {
  await ensureTable(db);
  const { rows } = await db.query('select name from public.schema_migrations');
  return new Set(rows.map((r) => r.name));
}

// Renvoie la liste des migrations appliquées. Lève une erreur (avec le nom du
// fichier) si l'une échoue : elle est annulée, les précédentes restent.
export async function migrate(db, log = console.log) {
  const done = await appliedMigrations(db);
  const todo = listMigrations().filter((f) => !done.has(f));
  for (const f of todo) {
    const sql = readFileSync(path.join(migrationsDir, f), 'utf8');
    try {
      await db.exec('begin');
      await db.exec(sql);
      await db.query('insert into public.schema_migrations (name) values ($1)', [f]);
      await db.exec('commit');
      log(`Migration OK : ${f}`);
    } catch (err) {
      await db.exec('rollback');
      err.message = `Migration ${f} en échec : ${err.message}`;
      throw err;
    }
  }
  return todo;
}

export async function seed(db) {
  await db.exec(readFileSync(seedFile, 'utf8'));
}
