// Outils de connexion (sans effet au chargement). Utilisés par db.js et scripts/db.mjs.
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { PGlite } from '@electric-sql/pglite';

export const BIGINT = 20; // les id bigint sont rendus comme des nombres JS
const toNumber = (v) => Number(v);

export const localDbPath =
  process.env.LOCAL_DB_PATH || fileURLToPath(new URL('../.local-db', import.meta.url));

// Connexion à la base Supabase (Railway, ou scripts avec DATABASE_URL).
export function remoteOptions(url) {
  // Supabase impose SSL. Son certificat n'est pas dans le magasin de Node :
  // on chiffre la connexion sans vérifier le certificat.
  const parsed = new URL(url);
  parsed.searchParams.delete('sslmode');
  const local = ['localhost', '127.0.0.1'].includes(parsed.hostname);
  return {
    connectionString: parsed.toString(),
    ssl: local ? false : { rejectUnauthorized: false },
    types: { getTypeParser: (oid, format) => (oid === BIGINT ? toNumber : pg.types.getTypeParser(oid, format)) },
  };
}

// Base locale. Imite ce que Supabase fournit déjà (schéma auth) pour que les
// migrations passent pareil qu'en ligne.
export async function openLocal(dataDir = localDbPath) {
  const lite = new PGlite(dataDir, { parsers: { [BIGINT]: toNumber } });
  await lite.exec(`
    create schema if not exists auth;
    create table if not exists auth.users (id uuid primary key, email text);
  `);
  return lite;
}
