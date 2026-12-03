// Tests de l'API, sur une base locale neuve en mémoire (migrations + démo appliquées).
// Lancer : npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

delete process.env.DATABASE_URL;
process.env.LOCAL_DB_PATH = 'memory://';
delete process.env.SUPABASE_URL;
process.env.LOCAL_UPLOADS_PATH = (await import('node:fs')).mkdtempSync(
  (await import('node:path')).join((await import('node:os')).tmpdir(), 'ndi-uploads-'),
);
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

const envoiImage = async (token, contenu, type, nom) => {
  const form = new FormData();
  form.append('image', new Blob([contenu], { type }), nom);
  return fetch(`${base}/api/uploads`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
};

test("envoi d'image : connecté, image servie ensuite", async () => {
  const { token } = await (await post('/api/auth/login', { identifiant: 'user', password: 'user' })).json();
  const png = Buffer.from('89504e470d0a1a0a', 'hex');

  assert.equal((await envoiImage(null, png, 'image/png', 'a.png')).status, 401);
  assert.equal((await envoiImage(token, 'texte', 'text/plain', 'a.txt')).status, 400);
  assert.equal((await envoiImage(token, Buffer.alloc(5 * 1024 * 1024 + 1), 'image/png', 'gros.png')).status, 413);

  const r = await envoiImage(token, png, 'image/png', 'a.png');
  assert.equal(r.status, 201);
  const { url } = await r.json();
  assert.match(url, /^\/uploads\/\d+-[0-9a-f]+\.png$/);
  const img = await fetch(`${base}${url}`);
  assert.equal(img.status, 200);
  assert.equal(img.headers.get('content-type'), 'image/png');

  const feed = await (await fetch(`${base}/api/uploads`)).json();
  assert.equal(feed[0].url, url);
  assert.equal(feed[0].username, 'user');
});

test('POST /api/mascotte refuse un historique invalide', async () => {
  const res = await fetch(`${base}/api/mascotte`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'system', content: 'x' }] }),
  });
  assert.equal(res.status, 400);
});

test('POST /api/mascotte relaie le flux NDJSON du LLM', async () => {
  const http = await import('node:http');
  let recu;
  const llm = http.createServer((req, res) => {
    let corps = '';
    req.on('data', (c) => (corps += c));
    req.on('end', () => {
      recu = JSON.parse(corps);
      res.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
      res.write(JSON.stringify({ message: { content: 'Bon' } }) + '\n');
      res.end(JSON.stringify({ message: { content: 'jour.' } }) + '\n');
    });
  });
  llm.listen(0);
  await new Promise((r) => llm.once('listening', r));
  process.env.MASCOT_API_URL = `http://localhost:${llm.address().port}/chat`;
  try {
    const res = await fetch(`${base}/api/mascotte`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'Salut' }],
        etat: {
          jetons: 3,
          jury: false,
          cartes: 2,
          total: 24,
          raretes: ['commune', 'rare'],
          evenement: 'message du joueur',
        },
      }),
    });
    assert.equal(res.status, 200);
    const lignes = (await res.text())
      .trim()
      .split('\n')
      .map((l) => JSON.parse(l));
    assert.equal(lignes.map((l) => l.message.content).join(''), 'Bonjour.');
    assert.equal(recu.messages.length, 2);
    assert.equal(recu.messages[0].role, 'system');
    assert.match(recu.messages[0].content, /croupier/);
    assert.match(recu.messages[0].content, /jetons 3 sur 10/);
    assert.deepEqual(recu.messages[1], { role: 'user', content: 'Salut' });
  } finally {
    delete process.env.MASCOT_API_URL;
    llm.close();
  }
});

test('POST /api/mascotte avec un LLM injoignable : 503 (le front prend ses répliques)', async () => {
  process.env.MASCOT_API_URL = 'http://localhost:1/chat';
  try {
    const res = await fetch(`${base}/api/mascotte`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'bonjour' }] }),
    });
    assert.equal(res.status, 503);
  } finally {
    delete process.env.MASCOT_API_URL;
  }
});
