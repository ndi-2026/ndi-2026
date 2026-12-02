// Stockage des images envoyées par les utilisateurs.
// - Avec SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY (Railway : sites dev et prod) :
//   bucket public "images" de Supabase Storage. Les fichiers survivent aux déploiements.
// - Sans (sur ton ordi) : dossier .local-uploads/, servi par Express sous /uploads.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const BUCKET = 'images';
export const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
export const MAX_SIZE = 5 * 1024 * 1024; // 5 Mo

export const localUploadsPath =
  process.env.LOCAL_UPLOADS_PATH || fileURLToPath(new URL('../.local-uploads', import.meta.url));

const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, '');
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const storageMode = supabaseUrl && serviceKey ? 'supabase' : 'locale';

// Enregistre l'image et renvoie son URL publique.
export async function saveImage(buffer, mimetype) {
  const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${TYPES[mimetype]}`;

  if (storageMode === 'locale') {
    await fs.mkdir(localUploadsPath, { recursive: true });
    await fs.writeFile(path.join(localUploadsPath, name), buffer);
    return `/uploads/${name}`;
  }

  let res = await envoyer(name, buffer, mimetype);
  if (!res.ok && /bucket not found/i.test(await res.clone().text())) {
    await creerBucket(); // normalement fait par la migration, sinon au premier envoi
    res = await envoyer(name, buffer, mimetype);
  }
  if (!res.ok) throw new Error(`Supabase Storage a refusé l'image (${res.status}) : ${await res.text()}`);
  return `${supabaseUrl}/storage/v1/object/public/${BUCKET}/${name}`;
}

// Ancienne clé service_role (JWT, « eyJ... ») : aussi en Authorization. Nouvelle clé « sb_secret_... » : apikey seul.
const headers = () => ({
  apikey: serviceKey,
  ...(serviceKey.startsWith('eyJ') && { Authorization: `Bearer ${serviceKey}` }),
});

const envoyer = (name, buffer, mimetype) =>
  fetch(`${supabaseUrl}/storage/v1/object/${BUCKET}/${name}`, {
    method: 'POST',
    headers: { ...headers(), 'Content-Type': mimetype },
    body: buffer,
  });

async function creerBucket() {
  const res = await fetch(`${supabaseUrl}/storage/v1/bucket`, {
    method: 'POST',
    headers: { ...headers(), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: BUCKET,
      name: BUCKET,
      public: true,
      file_size_limit: MAX_SIZE,
      allowed_mime_types: Object.keys(TYPES),
    }),
  });
  if (!res.ok && res.status !== 409)
    console.error(`Création du bucket "${BUCKET}" : ${res.status} ${await res.text()}`);
}
