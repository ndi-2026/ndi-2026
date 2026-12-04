// Tests de l'API, sur une base locale neuve en mémoire (migrations + démo appliquées).
// Lancer : npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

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

const page404 = new URL('../../client/dist/404.html', import.meta.url);
test(
  'une route inconnue sert la page 404 et les pages React restent accessibles',
  { skip: !existsSync(page404) },
  async () => {
    const visite = await fetch(`${base}/musee?jury=1`);
    assert.equal(visite.status, 200);
    assert.equal((await fetch(`${base}/jury`)).status, 200);
    assert.equal((await fetch(`${base}/histoire-jury`)).status, 200);

    const fichier404 = await fetch(`${base}/404.html`);
    assert.equal(fichier404.status, 200);
    const jeu404 = await fichier404.text();
    // La page est rendue par React (src/page404/) : on vérifie le document et son script.
    assert.match(jeu404, /Secteur introuvable/);
    assert.match(jeu404, /assets\/404-[\w-]+\.js/);

    const inconnue = await fetch(`${base}/salle-qui-nexiste-pas`);
    assert.equal(inconnue.status, 404);
    const html = await inconnue.text();
    assert.match(html, /Secteur introuvable/);
    assert.match(html, /assets\/404-[\w-]+\.js/);
  },
);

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

// Faux serveur du LLM : note ce qu'on lui envoie et répond { reponse }.
async function fauxLLM(reponse = { reponse: ' Faites vos jeux. ' }) {
  const http = await import('node:http');
  const recus = [];
  const llm = http.createServer((req, res) => {
    let corps = '';
    req.on('data', (c) => (corps += c));
    req.on('end', () => {
      recus.push(JSON.parse(corps));
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(reponse));
    });
  });
  llm.listen(0);
  await new Promise((r) => llm.once('listening', r));
  process.env.MASCOT_API_URL = `http://localhost:${llm.address().port}/mascotte`;
  return {
    recus,
    fermer: () => {
      delete process.env.MASCOT_API_URL;
      llm.close();
    },
  };
}

const demanderMascotte = (corps, ip = '198.51.100.1') =>
  fetch(`${base}/api/mascotte`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': ip },
    body: JSON.stringify(corps),
  });

test('POST /api/mascotte refuse une demande invalide', async () => {
  for (const corps of [
    { message: 'Salut', contexte: { role: 'admin' } },
    { message: 'Salut', contexte: { role: 'croupier', evenement: 'autre' } },
    { message: '', contexte: { role: 'guide' } }, // le guide ne parle pas sans message
    { message: 'x'.repeat(501), contexte: { role: 'guide' } },
  ]) {
    assert.equal((await demanderMascotte(corps)).status, 400);
  }
});

test('POST /api/mascotte relaie au LLM un contexte rédigé en français', async () => {
  const llm = await fauxLLM();
  try {
    const res = await demanderMascotte({
      message: '  Salut  ',
      contexte: {
        role: 'croupier',
        evenement: 'chat',
        jetons: 3,
        jury: false,
        obtenues: 2,
        total: 24,
        raretes: ['commune', 'epique'],
      },
    });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { reponse: 'Faites vos jeux.' });
    const { confidences, ...etat } = llm.recus[0].contexte;
    assert.ok(confidences); // jusqu'où Unit-46 se dévoile (server/mascotte/contexte.js)
    assert.deepEqual({ message: llm.recus[0].message, contexte: etat }, {
      message: 'Salut',
      contexte: {
        role: 'croupier',
        evenement: 'chat',
        jetons: '3 sur 10', // pas de modeJury hors mode jury : l'API croirait les jetons illimités
        obtenues: 2,
        total: 24,
        raretes: 'commune, épique',
      },
    });

    // Le croupier parle seul au lancer (énervé : plus de la moitié des cartes) ;
    // le guide reçoit la période, et rien d'autre.
    await demanderMascotte({
      message: '',
      contexte: { role: 'croupier', evenement: 'tour', enerve: true, jury: true, raretes: [] },
    });
    assert.deepEqual(llm.recus[1].contexte, {
      role: 'croupier',
      evenement: 'tour',
      enerve: true,
      modeJury: 'oui',
      jetons: 'illimités',
      raretes: 'aucune (collection complète)',
    });
    await demanderMascotte({ message: 'Et ici ?', contexte: { role: 'guide', periode: '2006-2010', jetons: 4 } });
    const { confidences: _c, ...guide } = llm.recus[2].contexte;
    assert.deepEqual(guide, { role: 'guide', periode: '2006-2010' });
  } finally {
    llm.fermer();
  }
});

test('POST /api/mascotte lit le flux NDJSON de l\'API (Ollama) et renvoie la réponse d\'un bloc', async () => {
  const http = await import('node:http');
  const llm = http.createServer((req, res) => {
    req.resume();
    res.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
    res.write('{"message":{"role":"assistant","content":"Faites "},"done":false}\n');
    res.write('{"message":{"role":"assistant","content":"vos jeux."},"done":false}\n');
    res.end('{"message":{"role":"assistant","content":""},"done":true}\n');
  });
  llm.listen(0);
  await new Promise((r) => llm.once('listening', r));
  process.env.MASCOT_API_URL = `http://localhost:${llm.address().port}/mascotte`;
  try {
    const res = await demanderMascotte({ message: 'Salut', contexte: { role: 'guide' } }, '198.51.100.9');
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { reponse: 'Faites vos jeux.' });
  } finally {
    delete process.env.MASCOT_API_URL;
    llm.close();
  }
});

test('POST /api/mascotte avec un LLM injoignable ou muet : 503 (le front prend ses répliques)', async () => {
  process.env.MASCOT_API_URL = 'http://localhost:1/mascotte';
  try {
    assert.equal((await demanderMascotte({ message: 'bonjour', contexte: { role: 'guide' } })).status, 503);
  } finally {
    delete process.env.MASCOT_API_URL;
  }
  const llm = await fauxLLM({ reponse: '   ' });
  try {
    assert.equal((await demanderMascotte({ message: 'bonjour', contexte: { role: 'guide' } })).status, 503);
  } finally {
    llm.fermer();
  }
});

test('POST /api/mascotte : 30 demandes par minute et par visiteur', async () => {
  const invalide = { message: '', contexte: { role: 'guide' } }; // refusée tout de suite, sans appeler le LLM
  for (let i = 0; i < 30; i++) assert.equal((await demanderMascotte(invalide, '203.0.113.7')).status, 400);
  assert.equal((await demanderMascotte(invalide, '203.0.113.7')).status, 429);
  assert.equal((await demanderMascotte(invalide, '203.0.113.8')).status, 400); // un autre visiteur passe
});

test('site du jury : comptes et images coupés, exemple items en lecture seule', async () => {
  process.env.RAILWAY_ENVIRONMENT_NAME = 'production';
  const { app: appJury } = await import('../app.js?site=jury');
  delete process.env.RAILWAY_ENVIRONMENT_NAME;
  const serveur = appJury.listen(0);
  await new Promise((r) => serveur.once('listening', r));
  const jury = `http://localhost:${serveur.address().port}`;
  try {
    const json = { method: 'POST', headers: { 'Content-Type': 'application/json' } };
    assert.equal((await fetch(`${jury}/api/items`)).status, 200);
    assert.equal((await fetch(`${jury}/api/items`, { ...json, body: '{"title":"spam"}' })).status, 403);
    assert.equal((await fetch(`${jury}/api/auth/signup`, { ...json, body: '{}' })).status, 404);
    assert.equal((await fetch(`${jury}/api/uploads`)).status, 404);
  } finally {
    serveur.close();
  }
});
