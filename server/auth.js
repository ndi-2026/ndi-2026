// Outils d'authentification : mots de passe (scrypt, inclus dans Node) et sessions en base.
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { db } from './db.js';

const scryptAsync = promisify(scrypt);

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 32);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

export async function checkPassword(password, stored) {
  const [algo, saltHex, hashHex] = String(stored).split('$');
  if (algo !== 'scrypt' || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = await scryptAsync(password, Buffer.from(saltHex, 'hex'), expected.length);
  return timingSafeEqual(expected, actual);
}

// Ce qu'on renvoie au front (jamais le hash du mot de passe).
export const publicUser = ({ id, username, email, role }) => ({ id, username, email, role });

export async function createSession(userId) {
  const token = randomBytes(32).toString('hex');
  await db.query('insert into sessions (token, user_id) values ($1, $2)', [token, userId]);
  return token;
}

export async function userFromToken(token) {
  if (!token) return null;
  const { rows } = await db.query(
    `select u.* from sessions s join users u on u.id = s.user_id
     where s.token = $1 and s.expires_at > now()`,
    [token],
  );
  return rows[0] ? publicUser(rows[0]) : null;
}

export async function deleteSession(token) {
  await db.query('delete from sessions where token = $1', [token]);
}
