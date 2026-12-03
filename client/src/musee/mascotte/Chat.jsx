// Le chat avec Unit-46 : historique (sauvegardé dans le store), messages de la mascotte et du visiteur, saisie.
// Unit-46 écrit quand on arrive et quand on lance la roue ; il répond au visiteur avec le LLM de l'équipe.
// Tout s'affiche au fil des tokens : la réponse du LLM arrive en flux, les répliques écrites sont « streamées » (flux.js).
import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { actions, getEtat, mascotte, useMusee } from '../store.js';
import { doitStreamer, marquerAffiche, useFlux } from './flux.js';
import { discuterMascotte, prechargerMascotte, REPONSES_ACTIVES, useModele } from './mascotteApi.js';
import Robot from './Robot.jsx';

const heure = (d) => new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

const Curseur = () => (
  <span aria-hidden className="ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 animate-pulse bg-current" />
);

// Trois carrés qui s'allument tour à tour : le modèle charge ou réfléchit (fixes si « réduire les effets »).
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

export default function Chat({ croupier = false, alerte = 0, onFermer, className }) {
  const chat = useMusee((s) => s.chat);
  const reduire = useMusee((s) => s.reduireEffets);
  const [message, setMessage] = useState('');
  // Réponse du LLM en train d'arriver : null = rien en cours, '' = on attend le premier token.
  const [direct, setDirect] = useState(null);
  const enCours = direct !== null;
  // Le modèle est chargé au premier affichage du chat ; d'ici là, chargement et saisie bloquée.
  const modele = useModele();
  const charge = modele === 'chargement';
  useEffect(() => {
    prechargerMascotte();
  }, []);
  const annuler = useRef(null);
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
    if (direct) suivre();
  }, [direct, suivre]);
  // Chat fermé pendant une réponse : on coupe la requête (ce qui est déjà arrivé est gardé).
  useEffect(() => () => annuler.current?.abort(), []);

  async function envoyer(e) {
    e.preventDefault();
    const texte = message.trim();
    if (!texte || enCours || charge) return;
    setMessage('');
    actions.messageVisiteur(texte);
    if (!REPONSES_ACTIVES) return;
    setDirect('');
    annuler.current = new AbortController();
    const { texte: reponse, source } = await discuterMascotte(getEtat().chat, {
      onToken: setDirect,
      signal: annuler.current.signal,
    });
    const date = actions.messageMascotte(reponse);
    if (source === 'llm') marquerAffiche(date); // déjà affichée token par token
    setDirect(null);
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
        <Robot croupier={croupier} alerte={alerte} parle={enCours} anime={!reduire} className="w-9 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="m-0 text-sm">{mascotte.nom}</p>
          <p className="m-0 flex items-center gap-1.5 text-[10px] tracking-[0.14em] uppercase opacity-60">
            <span
              aria-hidden
              className={cn(
                'size-1.5 rounded-full',
                charge ? 'bg-[#e0c27a]' : modele === 'indisponible' ? 'bg-[#ebe7de]/40' : 'bg-[#5fd068]',
              )}
            />
            {charge
              ? 'connexion…'
              : enCours
                ? 'écrit…'
                : modele === 'indisponible'
                  ? 'hors ligne'
                  : croupier
                    ? 'croupier · en ligne'
                    : 'conservateur · en ligne'}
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
        {!chat.length && !enCours && !charge && (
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
                  'px-3 py-2 whitespace-pre-line',
                  moi ? 'bg-[#ebe7de] text-[#0f0f0e]' : 'border border-[#ebe7de]/15 bg-[#ebe7de]/[0.06]',
                )}
              >
                {moi ? m.texte : <TexteFlux texte={m.texte} date={m.date} reduire={reduire} onProgres={suivre} />}
              </span>
            </li>
          );
        })}
        {charge && (
          <li className="flex list-none items-center gap-3 border border-dashed border-[#ebe7de]/20 px-3 py-2.5 text-xs opacity-80">
            <Points reduire={reduire} />
            <span>{mascotte.nom} se réveille · chargement du modèle</span>
          </li>
        )}
        {enCours && (
          <li className="flex max-w-[88%] list-none flex-col gap-0.5" aria-busy="true">
            <span className="text-[10px] tracking-wider opacity-45">{mascotte.nom} · maintenant</span>
            <span className="border border-[#ebe7de]/15 bg-[#ebe7de]/[0.06] px-3 py-2 whitespace-pre-line">
              {direct ? (
                <>
                  {direct}
                  <Curseur />
                </>
              ) : (
                <Points reduire={reduire} />
              )}
            </span>
          </li>
        )}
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
          placeholder={charge ? 'chargement du modèle…' : `écrire à ${mascotte.nom}`}
          disabled={charge}
          maxLength={1000}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent px-2 py-2.5 outline-none placeholder:text-[#ebe7de]/30 disabled:cursor-wait"
        />
        <button
          type="submit"
          disabled={enCours || charge || !message.trim()}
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
