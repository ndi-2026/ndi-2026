// Client Supabase, utilisé seulement pour l'authentification (Supabase Auth).
// Les données passent par db.js (SQL). Sans SUPABASE_URL, la connexion est désactivée.
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

const options = { auth: { persistSession: false, autoRefreshToken: false } };

export const supabase = url && key ? createClient(url, key, options) : null;

// Client « jetable » pour les connexions utilisateur : on n'utilise jamais
// le client principal pour se connecter, sinon il perdrait ses droits serveur.
export function newAuthClient() {
  return createClient(url, key, options);
}
