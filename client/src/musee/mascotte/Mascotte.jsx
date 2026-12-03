// Mascotte : petit robot (placeholder, à remplacer par le modèle 3D ou le sprite) + bulle + chat.
// Réagit aux événements du jeu avec des répliques écrites ; le chat passe par le LLM (mascotteApi.js).
import { useEffect, useRef, useState } from 'react';
import { BotIcon, SendIcon, XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { mascotte, onEvenement, useMusee } from '../store.js';
import { demanderMascotte, replique } from './mascotteApi.js';

export default function Mascotte({ className }) {
  const reduire = useMusee((s) => s.reduireEffets);
  const [bulle, setBulle] = useState(() => replique('accueil'));
  const [chatOuvert, setChatOuvert] = useState(false);
  const [message, setMessage] = useState('');
  const [attente, setAttente] = useState(false);
  const champ = useRef(null);

  useEffect(() => {
    const off = [
      onEvenement('section-changee', ({ section }) =>
        setBulle(replique('nouvelleSection', { periode: section.periode })),
      ),
      onEvenement('tirage', () => setBulle(replique('tirage'))),
      onEvenement('doublon', () => setBulle(replique('doublon'))),
      onEvenement('carte-gagnee', ({ oeuvre }) => {
        if (oeuvre.rarete === 'legendaire') setBulle(replique('legendaire'));
      }),
    ];
    return () => off.forEach((f) => f());
  }, []);

  useEffect(() => {
    if (chatOuvert) champ.current?.focus();
  }, [chatOuvert]);

  async function envoyer(e) {
    e.preventDefault();
    const texte = message.trim();
    if (!texte || attente) return;
    setMessage('');
    setAttente(true);
    setBulle('…');
    const { texte: reponse } = await demanderMascotte(texte);
    setBulle(reponse);
    setAttente(false);
  }

  return (
    <div className={cn('pointer-events-none flex items-end gap-3', className)}>
      <button
        type="button"
        onClick={() => setChatOuvert((o) => !o)}
        aria-expanded={chatOuvert}
        aria-label={chatOuvert ? `Fermer le chat avec ${mascotte.nom}` : `Parler à ${mascotte.nom}`}
        className={cn(
          'pointer-events-auto flex size-14 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-card shadow-lg transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
          !reduire && 'animate-bounce [animation-duration:3s]',
        )}
      >
        <BotIcon className="size-7 text-primary" />
      </button>

      <div className="pointer-events-auto grid max-w-xs gap-2">
        <div
          className="relative rounded-2xl rounded-bl-sm border bg-card px-4 py-3 text-sm shadow-lg"
          aria-live="polite"
        >
          <p className="m-0 mb-1 text-xs font-semibold text-primary">{mascotte.nom}</p>
          <p className="m-0">{bulle}</p>
        </div>
        {chatOuvert && (
          <form onSubmit={envoyer} className="flex gap-2 rounded-xl border bg-card p-2 shadow-lg">
            <label htmlFor="chat-mascotte" className="sr-only">
              Votre message à {mascotte.nom}
            </label>
            <Input
              id="chat-mascotte"
              ref={champ}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Posez une question…"
              maxLength={1000}
              autoComplete="off"
              onKeyDown={(e) => e.key === 'Escape' && (e.stopPropagation(), setChatOuvert(false))}
            />
            <Button type="submit" size="icon" disabled={attente || !message.trim()} aria-label="Envoyer">
              <SendIcon />
            </Button>
            <Button type="button" size="icon" variant="ghost" onClick={() => setChatOuvert(false)} aria-label="Fermer">
              <XIcon />
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
