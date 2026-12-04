// Le chat avec Unit-46 : historique (sauvegardé dans le store), messages de la mascotte et du visiteur, saisie.
// Unit-46 écrit quand on arrive à une table de jeu et quand on lance (roue, machine à sous, blackjack) ; il répond au visiteur avec le LLM de l'équipe,
// en croupier dans la salle de jeu (prop croupier) et en guide dans le couloir.
// Tout s'affiche au fil des mots (flux.js), réponses du LLM comme répliques écrites.
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { croupierEnerve } from '../regles.js';
import { actions, mascotte, oeuvres, useMusee } from '../store.js';
import { doitStreamer, marquerAffiche, useFlux } from './flux.js';
import { MAX_CARACTERES, repondre, REPONSES_ACTIVES, useStatutMascotte } from './mascotteApi.js';
import Robot from './Robot.jsx';

const heure = (d) => new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

const Curseur = () => (
  <span aria-hidden className="ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 animate-pulse bg-current" />
);

// Trois carrés qui s'allument tour à tour : Unit-46 réfléchit (fixes si « réduire les effets »).
function Points({ reduire }) {
  return (
    <span aria-hidden className="inline-flex items-center gap-1 align-middle">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-1.5 bg-current"
          style={reduire ? { opacity: 0.6 } : { animation: `points-charge 1.2s ${i * 0.2}s steps(1) infinite` }}
        />
      ))}
    </span>
  );
}

// Une réplique écrite qui arrive token par token (une seule fois ; rouverte plus tard, elle s'affiche en entier).
function TexteFlux({ texte, date, reduire, onProgres }) {
  const [streamer] = useState(() => !reduire && doitStreamer(date));
  const [visible, fini] = useFlux(texte, streamer, () => marquerAffiche(date));
  useEffect(() => onProgres?.(), [visible, onProgres]);
  return (
    <>
      {visible}
      {!fini && <Curseur />}
    </>
  );
}

// portrait : Unit-46 en grand en tête du chat, présenté comme une pièce du musée (colonne du guide).
// sansRobot : pas de robot en tête (salle de jeu, où Unit-46 se tient déjà derrière les tables).
export default function Chat({
  croupier = false,
  portrait = false,
  sansRobot = false,
  alerte = 0,
  onFermer,
  className,
}) {
  const champ = useId(); // plusieurs chats peuvent être ouverts (colonne du guide + tablette)
  const chat = useMusee((s) => s.chat);
  const reduire = useMusee((s) => s.reduireEffets);
  const [message, setMessage] = useState('');
  // Une réponse est en route (message du visiteur, arrivée à la roue, tour) : « écrit… », saisie en attente.
  const { enLigne, ecrit } = useStatutMascotte();
  const enCours = ecrit > 0;
  // Au-delà de la moitié des cartes, le croupier est à bout (dessin fâché, modèle énervé côté LLM).
  const enerve = useMusee((s) => croupier && croupierEnerve(s.cartes, oeuvres));
  const liste = useRef(null);

  // Le texte qui arrive pousse la liste : on reste collé en bas.
  const suivre = useCallback(() => {
    const el = liste.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);

  useEffect(() => {
    const el = liste.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduire ? 'auto' : 'smooth' });
  }, [chat.length, reduire]);
  useEffect(() => {
    if (enCours) suivre();
  }, [enCours, suivre]);

  function envoyer(e) {
    e.preventDefault();
    const texte = message.trim();
    if (!texte || enCours) return;
    setMessage('');
    actions.messageVisiteur(texte);
    if (REPONSES_ACTIVES) repondre(texte, croupier ? 'croupier' : 'guide');
  }

  return (
    <section
      aria-label={`Discussion avec ${mascotte.nom}`}
      className={cn(
        'flex min-h-0 flex-col border border-[#ebe7de]/20 bg-[#0c0c0b]/95 font-mono text-[#ebe7de] shadow-2xl',
        className,
      )}
    >
      <header
        className={cn(
          'flex shrink-0 border-b border-[#ebe7de]/15',
          portrait ? 'flex-col gap-3 px-5 pt-6 pb-4' : 'items-center gap-3 px-3 py-2',
        )}
      >
        {/* En portrait, le robot se tient sur un socle, comme les œuvres, avec son cartel dessous. */}
        {!sansRobot && (
          <div className={cn('shrink-0', portrait && 'flex justify-center border-b-2 border-[#ebe7de]/50')}>
            <Robot
              cliquable={portrait}
              croupier={croupier}
              enervee={croupier ? enerve : undefined}
              alerte={alerte}
              parle={enCours}
              anime={!reduire}
              className={portrait ? 'w-32 [@media(min-height:820px)]:w-48' : 'w-10'}
            />
          </div>
        )}
        <div className="min-w-0 flex-1">
          {portrait && <p className="etiquette m-0 mb-1 opacity-70">N° 46 · Guide du musée</p>}
          <p className={cn('m-0', portrait ? 'titre-serif text-3xl leading-none' : 'text-sm')}>{mascotte.nom}</p>
          <p
            className={cn(
              'm-0 flex items-center gap-1.5 text-xs tracking-[0.12em] uppercase opacity-75',
              portrait && 'mt-2',
            )}
          >
            <span aria-hidden className={cn('size-1.5 rounded-full', enLigne ? 'bg-[#5fd068]' : 'bg-[#ebe7de]/40')} />
            {enCours
              ? 'écrit…'
              : !enLigne
                ? 'hors ligne'
                : croupier
                  ? enerve
                    ? 'croupier · à cran'
                    : 'croupier · en ligne'
                  : 'conservateur · en ligne'}
          </p>
        </div>
        {onFermer && (
          <button
            type="button"
            onClick={onFermer}
            className="px-2 py-1 text-xs tracking-[0.12em] uppercase opacity-80 hover:opacity-100 focus-visible:outline-1 focus-visible:outline-current"
          >
            Réduire
          </button>
        )}
      </header>

      <ol
        ref={liste}
        className="m-0 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3 text-[0.9rem] leading-relaxed [scrollbar-color:rgb(235_231_222/0.35)_transparent] [scrollbar-width:thin]"
        aria-live="polite"
        aria-relevant="additions"
      >
        {!chat.length && !enCours && (
          <li className="m-auto list-none text-center text-sm opacity-70">{mascotte.nom} n'a encore rien dit.</li>
        )}
        {chat.map((m, i) => {
          const moi = m.de === 'visiteur';
          return (
            <li
              key={m.date + '-' + i}
              className={cn(
                'flex max-w-[88%] list-none flex-col gap-0.5',
                moi && 'self-end items-end',
                !reduire && i >= chat.length - 3 && (moi ? 'anim-message-moi' : 'anim-message'),
              )}
            >
              <span className="text-xs tracking-wide opacity-70">
                {moi ? 'Vous' : mascotte.nom} · {heure(m.date)}
              </span>
              <span
                className={cn(
                  'px-3 py-2 whitespace-pre-line',
                  moi ? 'bg-[#ebe7de] text-[#0f0f0e]' : 'border border-[#ebe7de]/15 bg-[#ebe7de]/[0.06]',
                )}
              >
                {moi ? m.texte : <TexteFlux texte={m.texte} date={m.date} reduire={reduire} onProgres={suivre} />}
              </span>
            </li>
          );
        })}
        {enCours && (
          <li
            className={cn('flex max-w-[88%] list-none flex-col gap-0.5', !reduire && 'anim-message')}
            aria-busy="true"
          >
            <span className="text-xs tracking-wide opacity-70">{mascotte.nom} · maintenant</span>
            <span className="border border-[#ebe7de]/15 bg-[#ebe7de]/[0.06] px-3 py-2">
              <Points reduire={reduire} />
            </span>
          </li>
        )}
      </ol>

      {/* Saisie bien visible : encadrée, plus grande, en clair sur fond sombre, avec un bouton plein. */}
      <form
        onSubmit={envoyer}
        className="m-2 mt-1 flex shrink-0 border-2 border-[#ebe7de]/80 bg-[#ebe7de]/[0.08] text-base shadow-[0_0_14px_rgb(235_231_222/0.12)] transition-colors focus-within:border-[#ebe7de] focus-within:bg-[#ebe7de]/[0.12] focus-within:shadow-[0_0_18px_rgb(235_231_222/0.3)]"
      >
        <label htmlFor={champ} className="sr-only">
          Votre message à {mascotte.nom}
        </label>
        <span className="py-3 pl-3 font-bold" aria-hidden>
          &gt;
        </span>
        <input
          id={champ}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.stopPropagation()}
          placeholder={`Écrivez à ${mascotte.nom}…`}
          maxLength={MAX_CARACTERES}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent px-2 py-3 caret-[#ebe7de] outline-none placeholder:text-[#ebe7de]/75"
        />
        <button
          type="submit"
          disabled={enCours || !message.trim()}
          className="bg-[#ebe7de] px-4 text-xs font-semibold tracking-[0.12em] text-[#151311] uppercase hover:bg-white disabled:bg-[#ebe7de]/40"
        >
          Envoyer
        </button>
      </form>
      {!REPONSES_ACTIVES && (
        <p className="m-0 shrink-0 border-t border-[#ebe7de]/10 px-3 py-1.5 text-xs opacity-70">
          {mascotte.nom} lit vos messages. Il ne répond pas encore.
        </p>
      )}
    </section>
  );
}
