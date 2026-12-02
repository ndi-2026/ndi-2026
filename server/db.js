// La base de données, en SQL. Tout le serveur passe par `db.query` :
//
//   const { rows } = await db.query('select * from items where id = $1', [id]);
//
// - Avec DATABASE_URL (Railway : sites dev et prod) : la base Supabase.
// - Sans (sur ton ordi) : une vraie base PostgreSQL locale (PGlite), rangée dans
//   le dossier .local-db/. Les migrations et les données de démo s'appliquent
//   toutes seules au démarrage. `npm run db:reset` pour repartir de zéro.
import pg from 'pg';
import { migrate, seed } from './migrations.js';
import { remoteOptions, openLocal } from './db-connect.js';

async function connect() {
  if (process.env.DATABASE_URL) {
    const pool = new pg.Pool({ ...remoteOptions(process.env.DATABASE_URL), max: 5 });
    return { mode: 'supabase', query: (text, params) => pool.query(text, params), lite: null };
  }
  const lite = await openLocal();
  try {
    await migrate(lite);
    await seed(lite);
  } catch (err) {
    console.error(`\n❌ ${err.message}`);
    console.error('Corrige le fichier SQL puis sauvegarde : le serveur redémarre tout seul.\n');
    process.exit(1);
  }
  return { mode: 'locale', query: (text, params) => lite.query(text, params), lite };
}

const conn = await connect();

export const db = { query: conn.query };
export const dbMode = conn.mode;
export const localDb = conn.lite; // la base PGlite (null en ligne)
