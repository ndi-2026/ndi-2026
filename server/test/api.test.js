// Tests de l'API, sur une base locale neuve en mémoire (migrations + démo appliquées).
// Lancer : npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

delete process.env.SUPABASE_URL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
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

test('auth renvoie 503 sans Supabase', async () => {
  const res = await fetch(`${base}/api/auth/me`);
  assert.equal(res.status, 503);
});

test('route API inconnue : 404 JSON', async () => {
  const res = await fetch(`${base}/api/nope`);
  assert.equal(res.status, 404);
});
