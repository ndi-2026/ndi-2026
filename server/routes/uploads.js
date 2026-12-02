// Images envoyées par les utilisateurs.
//   POST /api/uploads   (connecté) formulaire multipart, champ "image"  →  201 { id, url, username, created_at }
//   GET  /api/uploads   le feed : toutes les images, les plus récentes en premier (100 max)
// jpg, png, webp ou gif, 5 Mo max. L'URL renvoyée se met dans un <img src>
// ou s'enregistre en base (ex. colonne image_url text).
import { Router } from 'express';
import multer from 'multer';
import { db } from '../db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { saveImage, TYPES, MAX_SIZE } from '../storage.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE, files: 1 },
});

function lireImage(req, res, next) {
  upload.single('image')(req, res, (err) => {
    if (err?.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'Image trop lourde (5 Mo max).' });
    if (err) return res.status(400).json({ error: `Envoi invalide : ${err.message}` });
    if (!req.file) return res.status(400).json({ error: 'Aucune image reçue (champ "image").' });
    if (!TYPES[req.file.mimetype]) return res.status(400).json({ error: 'Formats acceptés : jpg, png, webp, gif.' });
    next();
  });
}

const FEED = `select i.id, i.url, i.created_at, u.username
  from images i left join users u on u.id = i.user_id`;

router.get('/', async (req, res) => {
  const { rows } = await db.query(`${FEED} order by i.created_at desc, i.id desc limit 100`);
  res.json(rows);
});

router.post('/', requireAuth, lireImage, async (req, res) => {
  const url = await saveImage(req.file.buffer, req.file.mimetype);
  const { rows } = await db.query('insert into images (url, user_id) values ($1, $2) returning id', [url, req.user.id]);
  const { rows: image } = await db.query(`${FEED} where i.id = $1`, [rows[0].id]);
  res.status(201).json(image[0]);
});

export default router;
