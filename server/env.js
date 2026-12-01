// Charge le fichier .env de la racine s'il existe (en local).
// En production (Railway), les variables sont fournies directement.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const envPath = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(envPath)) process.loadEnvFile(envPath);
