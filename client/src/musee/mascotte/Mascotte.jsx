// Unit-46 dans le couloir (dessin « Nova », Robot.jsx) : mascotte + dernière réplique ; un clic ouvre le chat
// complet (Chat.jsx, avec historique). Elle réagit aux événements du jeu en écrivant dans le chat (répliques de musee.json).
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { actions, getEtat, mascotte, onEvenement, sections, useMusee } from '../store.js';
import Chat from './Chat.jsx';
import { useFlux } from './flux.js';
import { replique } from './mascotteApi.js';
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
  const chat = useMusee((s) => s.chat);
  const [ouvert, setOuvert] = useState(false);
  const derniere = [...chat].reverse().find((m) => m.de === 'unit46')?.texte ?? '';
  const [affiche, fini] = useFlux(derniere, !reduire);

  // La mascotte écrit dans le chat quand le jeu réagit. En entrant dans le couloir, elle accueille le visiteur,
  // sauf si elle vient déjà de lui parler en guide (sinon la bulle reprendrait une réplique de croupier).
  useEffect(() => {
    if (getEtat().chat.findLast((m) => m.de === 'unit46')?.role !== 'guide')
      actions.messageMascotte(replique('nouvelleSection', { periode: sections[getEtat().sectionIndex].periode }));
    const off = [
      onEvenement('section-changee', ({ section }) =>
        actions.messageMascotte(replique('nouvelleSection', { periode: section.periode })),
      ),
    ];
    return () => off.forEach((f) => f());
  }, []);

  const alerte = sectionIndex / (sections.length - 1);

  if (ouvert)
    return (
      <Chat
        alerte={alerte}
        onFermer={() => setOuvert(false)}
        className={cn('h-[min(30rem,calc(100svh-8rem))] w-[min(24rem,calc(100vw-2.5rem))]', className)}
      />
    );

  return (
    <div className={cn('pointer-events-none flex items-end gap-3 text-[#ebe7de]', className)}>
      <button
        type="button"
        onClick={() => setOuvert(true)}
        aria-label={`Ouvrir la discussion avec ${mascotte.nom}`}
        className="pointer-events-auto shrink-0 rounded-md p-1 transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ebe7de]"
        style={
          !reduire
            ? { animation: 'tremble 0.4s steps(2) infinite', animationPlayState: fini ? 'paused' : 'running' }
            : undefined
        }
      >
        <Robot alerte={alerte} parle={!fini} anime={!reduire} className="w-24" />
      </button>

      <button
        type="button"
        onClick={() => setOuvert(true)}
        className="pointer-events-auto grid w-[min(22rem,calc(100vw-10rem))] border border-[#ebe7de]/25 bg-[#0c0c0b]/92 px-3.5 py-3 text-left font-mono text-[0.8rem] leading-relaxed shadow-2xl backdrop-blur-sm hover:border-[#ebe7de]/50"
      >
        <span className="etiquette mb-1.5 flex justify-between text-[#ebe7de]/50">
          <span>{mascotte.nom} › conservateur</span>
          <span aria-hidden>[ chat · {chat.length} ]</span>
        </span>
        <span className="min-h-[2.6em]" aria-hidden>
          {affiche}
          {!fini && <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 bg-current" />}
        </span>
        <span className="sr-only">{derniere}. Ouvrir le chat.</span>
      </button>
    </div>
  );
}
