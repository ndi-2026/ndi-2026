// Tests de l'API, sur une base locale neuve en mémoire (migrations + démo appliquées).
// Lancer : npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

delete process.env.DATABASE_URL;
process.env.LOCAL_DB_PATH = 'memory://';
const { app } = await import('../app.js');

let server;
let base;

before(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://localhost:${server.address().port}`;
});

after(() => server.close());

test('GET /api/health répond ok', async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok', db: 'locale' });
});

test('GET /api/items renvoie les données de démo', async () => {
  const list = await (await fetch(`${base}/api/items`)).json();
  assert.equal(list.length, 5);
  assert.equal(typeof list[0].id, 'number');
});

test('POST puis GET /api/items', async () => {
  const post = await fetch(`${base}/api/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '  Nouveau  ' }),
  });
  assert.equal(post.status, 201);
  const created = await post.json();
  assert.equal(created.title, 'Nouveau');

  const list = await (await fetch(`${base}/api/items`)).json();
  assert.equal(list[0].title, 'Nouveau');
});

test('POST /api/items refuse un titre vide', async () => {
  const res = await fetch(`${base}/api/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '   ' }),
  });
  assert.equal(res.status, 400);
});

const post = (path, body, token) =>
  fetch(`${base}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify(body),
  });
const get = (path, token) => fetch(`${base}${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });

test('connexion du compte de test admin, par username puis par email', async () => {
  const r1 = await post('/api/auth/login', { identifiant: 'admin', password: 'admin' });
  assert.equal(r1.status, 200);
  const { user, token } = await r1.json();
  assert.equal(user.role, 'admin');
  assert.equal(user.password_hash, undefined);

  const r2 = await post('/api/auth/login', { identifiant: 'ADMIN@ndi.local', password: 'admin' });
  assert.equal(r2.status, 200);

  const users = await get('/api/auth/users', token);
  assert.equal(users.status, 200);
  assert.ok((await users.json()).length >= 2);
});

test('mauvais mot de passe : 401', async () => {
  const r = await post('/api/auth/login', { identifiant: 'user', password: 'nope' });
  assert.equal(r.status, 401);
});

test('inscription, me, route admin refusée, déconnexion', async () => {
  const r = await post('/api/auth/signup', { username: 'Lea', email: 'lea@exemple.fr', password: 'abcd' });
  assert.equal(r.status, 201);
  const { user, token } = await r.json();
  assert.deepEqual([user.username, user.role], ['lea', 'user']);

  const dup = await post('/api/auth/signup', { username: 'autre', email: 'lea@exemple.fr', password: 'abcd' });
  assert.equal(dup.status, 409);

  assert.equal((await get('/api/auth/me', token)).status, 200);
  assert.equal((await get('/api/auth/users', token)).status, 403);

  assert.equal((await post('/api/auth/logout', {}, token)).status, 204);
  assert.equal((await get('/api/auth/me', token)).status, 401);
});

test('inscription refusée sans email', async () => {
  const r = await post('/api/auth/signup', { username: 'sansmail', password: 'abcd' });
  assert.equal(r.status, 400);
});

test('route API inconnue : 404 JSON', async () => {
  const res = await fetch(`${base}/api/nope`);
  assert.equal(res.status, 404);
});
