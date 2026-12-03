// Temps réel côté React (Socket.IO). Le serveur est dans server/realtime.js.
//
//   const socket = useSocket();                         // se connecte tant que le composant est affiché
//   const connecte = useSocketConnecte();               // true / false
//   useSocketEvent('presence', (n) => setEnLigne(n));   // écouter un événement
//   socket.emit('chat:message', texte, (reponse) => ...); // envoyer (réponse du serveur facultative)
import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { getToken } from '@/api.js';
import { useAuth } from '@/hooks/useAuth.jsx';

// Une seule connexion pour tout le site, ouverte seulement quand un composant en a besoin.
// Le jeton est relu à chaque connexion : le serveur sait qui parle.
export const socket = io({ autoConnect: false, auth: (cb) => cb({ token: getToken() }) });
let utilisateurs = 0;

export function useSocket() {
  const { user } = useAuth();
  useEffect(() => {
    utilisateurs += 1;
    if (!socket.connected) socket.connect();
    return () => {
      utilisateurs -= 1;
      if (utilisateurs === 0) socket.disconnect();
    };
  }, []);

  // Connexion ou déconnexion du compte : on se reconnecte avec le bon jeton.
  const premier = useRef(true);
  useEffect(() => {
    if (premier.current) {
      premier.current = false;
      return;
    }
    socket.disconnect().connect();
  }, [user?.id]);

  return socket;
}

export function useSocketEvent(evenement, handler) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const ecoute = (...args) => ref.current(...args);
    socket.on(evenement, ecoute);
    return () => socket.off(evenement, ecoute);
  }, [evenement]);
}

export function useSocketConnecte() {
  const [connecte, setConnecte] = useState(socket.connected);
  useSocketEvent('connect', () => setConnecte(true));
  useSocketEvent('disconnect', () => setConnecte(false));
  return connecte;
}
