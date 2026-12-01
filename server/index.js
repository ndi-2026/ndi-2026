// Point d'entrée : lance le serveur.
import './env.js'; // en premier, avant tout ce qui lit process.env
const { app } = await import('./app.js');
const { dbMode } = await import('./db.js');

const port = Number(process.env.PORT) || 3001;

app.listen(port, () => {
  console.log(`API prête sur http://localhost:${port} (base : ${dbMode})`);
  if (dbMode === 'locale') {
    console.log('Base locale dans .local-db/ (npm run db:reset pour la remettre à zéro).');
  }
});
