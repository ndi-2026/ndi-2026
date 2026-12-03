// Tests du temps réel (Socket.IO) : deux clients, un message, la présence, l'auteur connecté.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { io as connecter } from 'socket.io-client';

delete process.env.DATABASE_URL;
process.env.LOCAL_DB_PATH = 'memory://';
const { app } = await import('../app.js');
const { attachRealtime } = await import('../realtime.js');

let server;
let base;
const clients = [];
const client = (auth = {}) => {
  const c = connecter(base, { auth, transports: ['websocket'] });
  clients.push(c);
  return c;
};
const attendre = (c, evenement) => new Promise((r) => c.once(evenement, r));

before(async () => {
  server = app.listen(0);
  attachRealtime(server, app);
  await new Promise((r) => server.once('listening', r));
  base = `http://localhost:${server.address().port}`;
});

after(() => {
  clients.forEach((c) => c.disconnect());
  app.get('io').close();
  server.close();
});

test('un message envoyé arrive chez les autres, signé Anonyme sans connexion', async () => {
  const a = client();
  const b = client();
  await Promise.all([attendre(a, 'connect'), attendre(b, 'connect')]);
  const recu = attendre(b, 'chat:message');
  const reponse = await a.emitWithAck('chat:message', '  Salut !  ');
  assert.deepEqual(reponse, { ok: true });
  const message = await recu;
  assert.equal(message.texte, 'Salut !');
  assert.equal(message.auteur, 'Anonyme');
});

test('message vide refusé, présence et historique envoyés', async () => {
  const c = client();
  const historique = attendre(c, 'chat:historique');
  const presence = attendre(c, 'presence');
  assert.ok((await historique).some((m) => m.texte === 'Salut !'));
  assert.ok((await presence) >= 1);
  assert.deepEqual(await c.emitWithAck('chat:message', '   '), { error: 'Message vide' });
});

test('avec le jeton de connexion, le message est signé du nom', async () => {
  const res = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifiant: 'user', password: 'user' }),
  });
  const { token } = await res.json();
  const c = client({ token });
  await attendre(c, 'connect');
  const recu = attendre(c, 'chat:message');
  await c.emitWithAck('chat:message', 'Bonjour');
  assert.equal((await recu).auteur, 'user');
});
