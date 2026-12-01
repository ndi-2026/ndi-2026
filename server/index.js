// Point d'entrée : lance le serveur.
import './env.js'; // en premier, avant tout ce qui lit process.env
import { app } from './app.js';
import { dbMode } from './db.js';

const port = Number(process.env.PORT) || 3001;

app.listen(port, () => {
  console.log(`API prête sur http://localhost:${port} (base : ${dbMode})`);
  if (dbMode === 'memoire') {
    console.log('Supabase non configuré : données en mémoire, perdues au redémarrage. Voir .env.example');
  }
});
