// Point d'entrée : lance le serveur.
import './env.js'; // en premier, avant tout ce qui lit process.env
const { app } = await import('./app.js');
const { dbMode, localDb } = await import('./db.js');
const { attachRealtime } = await import('./realtime.js');

const port = Number(process.env.PORT) || 3001;

const server = app.listen(port, () => {
  console.log(`API prête sur http://localhost:${port} (base : ${dbMode})`);
  if (dbMode === 'locale') {
    console.log('Base locale dans .local-db/ (npm run db:reset pour la remettre à zéro).');
  }
});
attachRealtime(server, app); // websockets (Socket.IO) sur le même port, voir realtime.js

// En local : ouvre la base aux outils SQL (DBeaver, pgAdmin, TablePlus, extension VS Code...).
// Connexion : postgres://postgres@localhost:5433/postgres (mot de passe : n'importe lequel).
// LOCAL_DB_PORT=off dans .env pour désactiver, ou un autre numéro si 5433 est pris.
const sqlPort = process.env.LOCAL_DB_PORT || '5433';
if (localDb && sqlPort !== 'off') {
  const { PGLiteSocketServer } = await import('@electric-sql/pglite-socket');
  const sqlServer = new PGLiteSocketServer({ db: localDb, host: '127.0.0.1', port: Number(sqlPort), maxConnections: 10 });
  sqlServer
    .start()
    .then(() => console.log(`Outil SQL : postgres://postgres@localhost:${sqlPort}/postgres`))
    .catch((err) => console.warn(`Accès SQL non ouvert (port ${sqlPort} : ${err.code || err.message}).`));
}
