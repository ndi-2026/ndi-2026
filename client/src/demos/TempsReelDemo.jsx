import { useEffect, useRef, useState } from 'react';
import { SendIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth.jsx';
import { useSocket, useSocketConnecte, useSocketEvent } from '@/hooks/useSocket.js';

// Chat en direct : ouvre cette page dans deux onglets et écris dans l'un.
// Serveur : server/realtime.js (événements chat:historique, chat:message, presence).
export default function TempsReelDemo() {
  const socket = useSocket();
  const connecte = useSocketConnecte();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [enLigne, setEnLigne] = useState(0);
  const [texte, setTexte] = useState('');
  const fil = useRef(null);

  useSocketEvent('chat:historique', setMessages);
  useSocketEvent('chat:message', (m) => setMessages((liste) => [...liste, m]));
  useSocketEvent('presence', setEnLigne);

  // Toujours voir le dernier message
  useEffect(() => {
    fil.current?.scrollTo({ top: fil.current.scrollHeight });
  }, [messages]);

  function envoyer(e) {
    e.preventDefault();
    socket.emit('chat:message', texte, (reponse) => {
      if (reponse?.error) toast.error(reponse.error);
    });
    setTexte('');
  }

  return (
    <div className="grid max-w-lg gap-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Badge variant={connecte ? 'default' : 'outline'}>{connecte ? 'Connecté' : 'Connexion…'}</Badge>
        <span className="text-muted-foreground">
          {enLigne} en ligne · tu écris en tant que <strong>{user?.username ?? 'Anonyme'}</strong>
        </span>
      </div>

      <div
        ref={fil}
        aria-live="polite"
        aria-label="Messages"
        className="grid h-56 content-start gap-2 overflow-y-auto rounded-lg border bg-muted/40 p-3"
      >
        {messages.length === 0 && <p className="m-0 text-sm text-muted-foreground">Aucun message pour l’instant.</p>}
        {messages.map((m) => (
          <div key={m.id} className="rounded-md bg-card px-3 py-2 text-sm shadow-xs">
            <span className="font-medium">{m.auteur}</span>{' '}
            <span className="text-xs text-muted-foreground">
              {new Date(m.envoyeLe).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
            </span>
            <p className="m-0">{m.texte}</p>
          </div>
        ))}
      </div>

      <form onSubmit={envoyer} className="flex gap-2">
        <Input
          aria-label="Ton message"
          placeholder="Écris un message…"
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
          maxLength={500}
        />
        <Button type="submit" disabled={!connecte || !texte.trim()}>
          <SendIcon />
          Envoyer
        </Button>
      </form>
    </div>
  );
}
