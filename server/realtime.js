// Temps réel (websockets) avec Socket.IO, sur le même port que l'API.
// Exemple fourni : un chat et le nombre de personnes connectées (démo sur /composants).
//
// Ajouter un événement :
//   côté serveur, dans io.on('connection') : socket.on('vote', (data, ack) => { ...; io.emit('votes', total); });
//   côté React : const socket = useSocket(); useSocketEvent('votes', setTotal); socket.emit('vote', { choix: 2 });
// io.emit = à tout le monde, socket.emit = à cette personne, socket.broadcast.emit = à tous sauf elle.
// Depuis une route Express : req.app.get('io').emit('items:nouveau', item);
import { randomUUID } from 'node:crypto';
import { Server } from 'socket.io';
import { userFromToken } from './auth.js';

const HISTORIQUE = 30; // derniers messages gardés en mémoire (perdus au redémarrage)

export function attachRealtime(httpServer, app) {
  const io = new Server(httpServer); // même origine que le site : pas de CORS à régler
  const messages = [];
  const enLigne = () => io.of('/').sockets.size;

  // Qui se connecte : même jeton que l'API (facultatif, sinon « Anonyme »).
  io.use(async (socket, next) => {
    socket.data.user = await userFromToken(socket.handshake.auth?.token).catch(() => null);
    next();
  });

  io.on('connection', (socket) => {
    socket.emit('chat:historique', messages);
    io.emit('presence', enLigne());

    socket.on('chat:message', (texte, ack) => {
      const propre = String(texte ?? '')
        .trim()
        .slice(0, 500);
      if (!propre) return ack?.({ error: 'Message vide' });
      const message = {
        id: randomUUID(),
        auteur: socket.data.user?.username ?? 'Anonyme',
        socketId: socket.id, // pour que l'auteur reconnaisse ses messages
        texte: propre,
        envoyeLe: new Date().toISOString(),
      };
      messages.push(message);
      if (messages.length > HISTORIQUE) messages.shift();
      io.emit('chat:message', message);
      ack?.({ ok: true });
    });

    socket.on('disconnect', () => io.emit('presence', enLigne()));
  });

  app?.set('io', io);
  return io;
}
