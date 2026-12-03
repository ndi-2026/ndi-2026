// Chat en direct (websockets). Serveur : server/realtime.js ; hooks : @/hooks/useSocket.js.
// Les 30 derniers messages sont gardés en mémoire par le serveur (perdus au redémarrage).
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessagesSquareIcon, SendIcon, UsersIcon } from 'lucide-react';
import { toast } from 'sonner';
import { NumberTicker } from '@/components/magicui/number-ticker';
import { BorderBeam } from '@/components/magicui/border-beam';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { initiales } from '@/components/UserMenu.jsx';
import { useAuth } from '@/hooks/useAuth.jsx';
import { useSocket, useSocketConnecte, useSocketEvent } from '@/hooks/useSocket.js';
import { cn } from '@/lib/utils';

const heure = (iso) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

function Message({ message, moi, suite }) {
  return (
    <div className={cn('flex items-end gap-2 animate-in fade-in slide-in-from-bottom-1', moi && 'flex-row-reverse')}>
      {moi || suite ? (
        <div className="w-8 shrink-0" />
      ) : (
        <Avatar className="size-8">
          <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
            {initiales(message.auteur)}
          </AvatarFallback>
        </Avatar>
      )}
      <div className={cn('grid max-w-[75%] gap-1', moi && 'justify-items-end')}>
        {!suite && (
          <span className="px-1 text-xs text-muted-foreground">
            {moi ? 'Toi' : message.auteur} · {heure(message.envoyeLe)}
          </span>
        )}
        <p
          className={cn(
            'm-0 rounded-2xl px-4 py-2 text-sm break-words whitespace-pre-wrap',
            moi ? 'rounded-br-sm bg-primary text-primary-foreground' : 'rounded-bl-sm bg-muted',
          )}
        >
          {message.texte}
        </p>
      </div>
    </div>
  );
}

export default function Chat() {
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

  useEffect(() => {
    fil.current?.scrollTo({ top: fil.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  function envoyer(e) {
    e.preventDefault();
    if (!texte.trim()) return;
    socket.emit('chat:message', texte, (reponse) => {
      if (reponse?.error) toast.error(reponse.error);
    });
    setTexte('');
  }

  return (
    <section className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:h-[calc(100svh-4rem)] lg:grid-cols-[280px_1fr]">
      {/* Colonne d'infos */}
      <aside className="grid content-start gap-4">
        <div className="grid gap-2">
          <h1 className="m-0 flex items-center gap-2 text-3xl font-bold tracking-tight">
            <MessagesSquareIcon className="size-7 text-primary" aria-hidden />
            Chat
          </h1>
          <p className="m-0 text-muted-foreground">Discute en direct avec tout le monde sur le site.</p>
        </div>
        <Card className="relative gap-2 overflow-hidden py-4">
          <CardHeader className="px-4">
            <CardDescription className="flex items-center gap-2">
              <UsersIcon className="size-4" aria-hidden /> En ligne
            </CardDescription>
            <CardTitle className="text-4xl">
              {enLigne > 0 ? <NumberTicker value={enLigne} startValue={0} /> : 0}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4">
            <Badge variant={connecte ? 'default' : 'outline'}>{connecte ? 'Connecté au direct' : 'Connexion…'}</Badge>
          </CardContent>
          {connecte && <BorderBeam size={60} duration={8} />}
        </Card>
        <Card className="gap-2 py-4 text-sm">
          <CardContent className="grid gap-2 px-4">
            {user ? (
              <p className="m-0">
                Tu écris en tant que <strong>{user.username}</strong>.
              </p>
            ) : (
              <>
                <p className="m-0">
                  Tu écris en tant que <strong>Anonyme</strong>.
                </p>
                <Button size="sm" variant="outline" asChild>
                  <Link to="/connexion">Se connecter pour signer</Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </aside>

      {/* Conversation */}
      <Card className="flex min-h-[70svh] flex-col gap-0 overflow-hidden py-0 lg:min-h-0">
        <div
          ref={fil}
          role="log"
          aria-live="polite"
          aria-label="Messages"
          className="flex flex-1 flex-col gap-3 overflow-y-auto p-4 sm:p-6"
        >
          {messages.length === 0 ? (
            <div className="m-auto grid justify-items-center gap-2 text-center text-muted-foreground">
              <MessagesSquareIcon className="size-10 opacity-40" aria-hidden />
              <p className="m-0 font-medium text-foreground">Aucun message pour l’instant</p>
              <p className="m-0 text-sm">Lance la conversation !</p>
            </div>
          ) : (
            messages.map((m, i) => (
              <Message
                key={m.id}
                message={m}
                moi={m.socketId === socket.id || (user && m.auteur === user.username)}
                suite={i > 0 && messages[i - 1].socketId === m.socketId}
              />
            ))
          )}
        </div>
        <form onSubmit={envoyer} className="flex gap-2 border-t bg-muted/30 p-3 sm:p-4">
          <Input
            aria-label="Ton message"
            placeholder={connecte ? 'Écris un message…' : 'Connexion au direct…'}
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            maxLength={500}
            autoComplete="off"
            className="bg-background"
          />
          <Button type="submit" disabled={!connecte || !texte.trim()}>
            <SendIcon />
            <span className="sr-only sm:not-sr-only">Envoyer</span>
          </Button>
        </form>
      </Card>
    </section>
  );
}
