// Unit-46 : robot + bulle façon terminal + chat.
// Réagit aux événements du jeu avec des répliques écrites ; le chat passe par le LLM (mascotteApi.js).
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { actions, mascotte, onEvenement, sections, useMusee } from '../store.js';
import { demanderMascotte, replique } from './mascotteApi.js';
import Robot from './Robot.jsx';

// Texte qui s'écrit lettre par lettre (instantané si « réduire les effets »).
export function useMachineAEcrire(texte, actif = true) {
  const [n, setN] = useState(actif ? 0 : texte.length);
  useEffect(() => {
    if (!actif) {
      setN(texte.length);
      return;
    }
    setN(0);
    const id = setInterval(() => setN((x) => (x >= texte.length ? (clearInterval(id), x) : x + 1)), 22);
    return () => clearInterval(id);
  }, [texte, actif]);
  return [texte.slice(0, n), n >= texte.length];
}

export default function Mascotte({ className }) {
  const reduire = useMusee((s) => s.reduireEffets);
  const sectionIndex = useMusee((s) => s.sectionIndex);
  const [bulle, setBulle] = useState(() => replique('nouvelleSection', { periode: sections[sectionIndex].periode }));
  const [chatOuvert, setChatOuvert] = useState(false);
  const [message, setMessage] = useState('');
  const [attente, setAttente] = useState(false);
  const champ = useRef(null);
  const [affiche, fini] = useMachineAEcrire(bulle, !reduire);

  useEffect(() => {
    if (bulle && bulle !== '…') actions.noterJournal(bulle);
  }, [bulle]);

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

  const alerte = sectionIndex / (sections.length - 1);

  return (
    <div className={cn('pointer-events-none flex items-end gap-3 text-[#ebe7de]', className)}>
      <button
        type="button"
        onClick={() => setChatOuvert((o) => !o)}
        aria-expanded={chatOuvert}
        aria-label={chatOuvert ? `Fermer la discussion avec ${mascotte.nom}` : `Parler à ${mascotte.nom}`}
        className="pointer-events-auto shrink-0 rounded-md p-1 transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ebe7de]"
        style={
          !reduire
            ? { animation: 'tremble 0.4s steps(2) infinite', animationPlayState: fini ? 'paused' : 'running' }
            : undefined
        }
      >
        <Robot alerte={alerte} parle={!fini} anime={!reduire} />
      </button>

      <div className="pointer-events-auto grid w-[min(22rem,calc(100vw-7rem))] gap-1.5">
        <div className="border border-[#ebe7de]/25 bg-[#0c0c0b]/92 px-3.5 py-3 font-mono text-[0.8rem] leading-relaxed shadow-2xl backdrop-blur-sm">
          <p className="etiquette m-0 mb-1.5 flex justify-between text-[#ebe7de]/50">
            <span>{mascotte.nom} › conservateur</span>
            {!chatOuvert && <span aria-hidden>[ parler ]</span>}
          </p>
          <p className="m-0 min-h-[2.6em]" aria-hidden>
            {affiche}
            {!fini && <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 bg-current" />}
          </p>
          <p className="sr-only" aria-live="polite">
            {bulle}
          </p>
        </div>
        {chatOuvert && (
          <form onSubmit={envoyer} className="flex border border-[#ebe7de]/25 bg-[#0c0c0b]/92 font-mono text-[0.8rem]">
            <label htmlFor="chat-mascotte" className="sr-only">
              Votre message à {mascotte.nom}
            </label>
            <span className="py-2 pl-3 text-[#ebe7de]/50" aria-hidden>
              &gt;
            </span>
            <input
              id="chat-mascotte"
              ref={champ}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="posez une question"
              maxLength={1000}
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent px-2 py-2 outline-none placeholder:text-[#ebe7de]/30"
              onKeyDown={(e) => e.key === 'Escape' && (e.stopPropagation(), setChatOuvert(false))}
            />
            <button
              type="submit"
              disabled={attente || !message.trim()}
              className="border-l border-[#ebe7de]/25 px-3 hover:bg-[#ebe7de]/10 disabled:opacity-40"
            >
              envoyer
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
