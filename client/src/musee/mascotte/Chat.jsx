// Le chat avec Unit-46 : historique (sauvegardé dans le store), messages de la mascotte et du visiteur, saisie.
// Unit-46 écrit quand le jeu réagit (roue, salles…). Il ne répond pas encore aux messages : voir REPONSES_ACTIVES.
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { actions, mascotte, useMusee } from '../store.js';
import { demanderMascotte, REPONSES_ACTIVES } from './mascotteApi.js';
import Robot from './Robot.jsx';

const heure = (d) => new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

export default function Chat({ croupier = false, alerte = 0, onFermer, className }) {
  const chat = useMusee((s) => s.chat);
  const reduire = useMusee((s) => s.reduireEffets);
  const [message, setMessage] = useState('');
  const [attente, setAttente] = useState(false);
  const liste = useRef(null);

  // Toujours voir le dernier message.
  useEffect(() => {
    const el = liste.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduire ? 'auto' : 'smooth' });
  }, [chat.length, reduire]);

  async function envoyer(e) {
    e.preventDefault();
    const texte = message.trim();
    if (!texte || attente) return;
    setMessage('');
    actions.messageVisiteur(texte);
    if (!REPONSES_ACTIVES) return;
    setAttente(true);
    const { texte: reponse } = await demanderMascotte(texte);
    actions.messageMascotte(reponse);
    setAttente(false);
  }

  return (
    <section
      aria-label={`Discussion avec ${mascotte.nom}`}
      className={cn(
        'flex min-h-0 flex-col border border-[#ebe7de]/20 bg-[#0c0c0b]/95 font-mono text-[#ebe7de] shadow-2xl',
        className,
      )}
    >
      <header className="flex shrink-0 items-center gap-3 border-b border-[#ebe7de]/15 px-3 py-2">
        <Robot croupier={croupier} alerte={alerte} parle={attente} anime={!reduire} className="w-9 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="m-0 text-sm">{mascotte.nom}</p>
          <p className="m-0 flex items-center gap-1.5 text-[10px] tracking-[0.14em] uppercase opacity-60">
            <span aria-hidden className="size-1.5 rounded-full bg-[#5fd068]" />
            {croupier ? 'croupier · en ligne' : 'conservateur · en ligne'}
          </p>
        </div>
        {onFermer && (
          <button
            type="button"
            onClick={onFermer}
            className="px-2 py-1 text-[11px] tracking-[0.14em] uppercase opacity-70 hover:opacity-100 focus-visible:outline-1 focus-visible:outline-current"
          >
            Réduire
          </button>
        )}
      </header>

      <ol
        ref={liste}
        className="m-0 flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto p-3 text-[0.8rem] leading-relaxed"
        aria-live="polite"
        aria-relevant="additions"
      >
        {!chat.length && (
          <li className="m-auto list-none text-center text-xs opacity-50">{mascotte.nom} n'a encore rien dit.</li>
        )}
        {chat.map((m, i) => {
          const moi = m.de === 'visiteur';
          return (
            <li
              key={m.date + '-' + i}
              className={cn('flex max-w-[88%] list-none flex-col gap-0.5', moi && 'self-end items-end')}
            >
              <span className="text-[10px] tracking-wider opacity-45">
                {moi ? 'Vous' : mascotte.nom} · {heure(m.date)}
              </span>
              <span
                className={cn(
                  'px-3 py-2',
                  moi ? 'bg-[#ebe7de] text-[#0f0f0e]' : 'border border-[#ebe7de]/15 bg-[#ebe7de]/[0.06]',
                )}
              >
                {m.texte}
              </span>
            </li>
          );
        })}
        {attente && <li className="list-none text-xs opacity-50">{mascotte.nom} écrit…</li>}
      </ol>

      <form onSubmit={envoyer} className="flex shrink-0 border-t border-[#ebe7de]/15 text-[0.8rem]">
        <label htmlFor="chat-unit46" className="sr-only">
          Votre message à {mascotte.nom}
        </label>
        <span className="py-2.5 pl-3 opacity-50" aria-hidden>
          &gt;
        </span>
        <input
          id="chat-unit46"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.stopPropagation()}
          placeholder={`écrire à ${mascotte.nom}`}
          maxLength={1000}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent px-2 py-2.5 outline-none placeholder:text-[#ebe7de]/30"
        />
        <button
          type="submit"
          disabled={attente || !message.trim()}
          className="border-l border-[#ebe7de]/15 px-3 text-[11px] tracking-[0.14em] uppercase hover:bg-[#ebe7de]/10 disabled:opacity-40"
        >
          Envoyer
        </button>
      </form>
      {!REPONSES_ACTIVES && (
        <p className="m-0 shrink-0 border-t border-[#ebe7de]/10 px-3 py-1.5 text-[10px] opacity-45">
          {mascotte.nom} lit vos messages. Il ne répond pas encore.
        </p>
      )}
    </section>
  );
}
