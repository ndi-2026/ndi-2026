// Application Express : l'API sous /api, puis le front compilé (client/dist).
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import healthRouter from './routes/health.js';
import itemsRouter from './routes/items.js';
import authRouter from './routes/auth.js';
import uploadsRouter from './routes/uploads.js';
import mascotteRouter from './routes/mascotte.js';
import { storageMode, localUploadsPath } from './storage.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(__dirname, '../client/dist');

export const app = express();
app.use(express.json());

// Site du jury (environnement Railway « production ») : les comptes et l'envoi d'images n'ont plus d'écran,
// on les coupe pour que personne ne crée de compte ni ne dépose d'images (bucket public) en passant par l'API,
// et l'exemple items y est en lecture seule. Tout reste actif en local et sur le site de dev.
const siteJury = process.env.RAILWAY_ENVIRONMENT_NAME === 'production';

// --- API --------------------------------------------------------------
app.use('/api/health', healthRouter);
if (siteJury) app.post('/api/items', (req, res) => res.status(403).json({ error: 'Exemple en lecture seule ici.' }));
app.use('/api/items', itemsRouter);
if (!siteJury) {
  app.use('/api/auth', authRouter);
  app.use('/api/uploads', uploadsRouter);
}
app.use('/api/mascotte', mascotteRouter);
// Nouvelle ressource : créer routes/xxx.js puis ajouter une ligne ici.

app.use('/api', (req, res) => res.status(404).json({ error: 'Route API inconnue' }));

// --- Images envoyées, en local (en ligne elles sont sur Supabase Storage) ---
if (storageMode === 'locale') {
  app.use(
    '/uploads',
    express.static(localUploadsPath, { setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff') }),
    (req, res) => res.status(404).end(),
  );
}

// --- Front compilé (production) --------------------------------------
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  // Garder les routes React ici ; les autres URL doivent recevoir le vrai document 404.
  const pages = new Set(['/', '/musee', '/a-propos', '/jury', '/histoire-jury', '/equipe', '/exemple', '/composants']);
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    const url = req.path.replace(/\/+$/, '') || '/';
    if (pages.has(url)) return res.sendFile(path.join(clientDist, 'index.html'));
    res.status(404).sendFile(path.join(clientDist, '404.html'));
  });
}

// --- Erreurs ---------------------------------------------------------
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.expose ? err.message : 'Erreur serveur' });
});
