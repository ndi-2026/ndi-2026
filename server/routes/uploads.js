// Envoi d'images (utilisateurs connectés).
//   POST /api/uploads   formulaire multipart, champ "image"  →  201 { url }
// jpg, png, webp ou gif, 5 Mo max. L'URL renvoyée se met dans un <img src>
// ou s'enregistre en base (ex. colonne image_url text).
import { Router } from 'express';
import multer from 'multer';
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

router.post('/', requireAuth, lireImage, async (req, res) => {
  const url = await saveImage(req.file.buffer, req.file.mimetype);
  res.status(201).json({ url });
});

export default router;
