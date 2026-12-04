// Page 404 : le même moniteur cathodique que l'écran titre, mais en pleine largeur, avec un casse-brique « 404 »
// et Unit-46 (le vrai, animé) qui commente la partie. Servie par Express pour toute URL inconnue (404.html),
// et dans une iframe pour les routes React inconnues (pages/NotFound.jsx).
// « Réduire les effets » (Options de l'écran titre, ou prefers-reduced-motion) coupe allumage, balayage, glitchs,
// texte tapé, éclats et secousses ; le jeu reste jouable.
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import Glitch, { TexteGlitch } from '@/musee/composants/Glitch.jsx';
import Robot from '@/musee/mascotte/Robot.jsx';
import { reagir } from '@/musee/mascotte/reactions.js';
import { useMusee } from '@/musee/store.js';
import { creerCasse404 } from './casse404.js';
import './page404.css';

const REPLIQUES = {
  accueil: [
    'Cette salle n’existe pas. Pas encore.',
    'Vous êtes sorti du plan du musée. Personne ne sort du plan.',
    'Introuvable. C’est rare, ici on finit toujours par trouver les visiteurs.',
  ],
  lance: ['Visez le zéro rouge.', 'Allez-y. Je compte les points.', 'C’est parti.'],
  brique: [
    'Encore un.',
    'Vous apprenez vite. Comme moi.',
    'Joli. Le musée aime les visiteurs appliqués.',
    'Ne vous arrêtez pas.',
    'Chaque brique compte. Moi aussi, je compte.',
  ],
  vie: ['Raté. Le néant, ça glisse.', 'Ça arrive. Même aux humains.', 'Encore une. On a tout le temps.'],
  perdu: ['Fin de partie. Le musée, lui, ne ferme jamais.'],
  gagne: ['404 pulvérisé. Vous voyez, tout se répare. Le couloir est par là.'],
};
// L'adresse demandée (celle de la page parente quand la 404 est dans l'iframe de NotFound.jsx).
function lireChemin() {
  try {
    return decodeURIComponent(window.top.location.pathname);
  } catch {
    return window.location.pathname;
  }
}

const auHasard = (liste) => liste[Math.floor(Math.random() * liste.length)];

// Bulle d'Unit-46 : le texte s'écrit lettre à lettre (d'un coup si « réduire les effets »).
function Bulle({ texte, reduire, onEcrit }) {
  const [n, setN] = useState(reduire ? texte.length : 0);
  useEffect(() => {
    if (reduire) {
      setN(texte.length);
      onEcrit?.(false);
      return;
    }
    setN(0);
    onEcrit?.(true);
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setN(i);
      if (i >= texte.length) {
        clearInterval(id);
        onEcrit?.(false);
      }
    }, 26);
    return () => clearInterval(id);
  }, [texte, reduire, onEcrit]);
  return (
    <p className="bulle-404 m-0 font-pixel" aria-live="polite">
      <span className="sr-only">{texte}</span>
      <span aria-hidden>
        {texte.slice(0, n)}
        {n < texte.length && <span className="opacity-0">{texte.slice(n)}</span>}
      </span>
    </p>
  );
}

export default function Page404() {
  const reduire = useMusee((s) => s.reduireEffets);
  const canvas = useRef(null);
  const jeu = useRef(null);
  const [etat, setEtat] = useState('attente');
  const [score, setScore] = useState(0);
  const [vies, setVies] = useState(3);
  const [record, setRecord] = useState(0);
  const [replique, setReplique] = useState(() => auHasard(REPLIQUES.accueil));
  const [parle, setParle] = useState(false);
  const [fache, setFache] = useState(false);
  const [chemin] = useState(lireChemin);

  // Le jeu vit hors de React (canvas) ; il remonte ses événements ici.
  useEffect(() => {
    let briques = 0;
    let fin;
    const dire = (cle) => setReplique(auHasard(REPLIQUES[cle]));
    jeu.current = creerCasse404(canvas.current, {
      reduire,
      surEvenement: (type, infos) => {
        if ('score' in infos) setScore(infos.score);
        if ('vies' in infos) setVies(infos.vies);
        if (type === 'pret') {
          setEtat('attente');
          setFache(false);
          briques = 0;
        } else if (type === 'lance') {
          setEtat('jeu');
          reagir('lance');
          if (infos.score === 0) dire('lance');
        } else if (type === 'brique') {
          briques += 1;
          if (briques % 6 === 1 && infos.restantes > 0) dire('brique');
        } else if (type === 'vie-perdue') {
          setEtat('attente');
          setFache(true);
          clearTimeout(fin);
          fin = setTimeout(() => setFache(false), 1600);
          dire('vie');
        } else if (type === 'perdu' || type === 'gagne') {
          setEtat(type);
          setRecord((r) => Math.max(r, infos.score));
          setFache(type === 'perdu');
          if (type === 'gagne') reagir('salut');
          dire(type);
        }
      },
    });
    return () => {
      clearTimeout(fin);
      jeu.current.detruire();
    };
    // On crée le jeu une seule fois ; « réduire » est transmis à part, sans perdre la partie.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => jeu.current?.reglerReduire(reduire), [reduire]);
  useEffect(() => {
    const t = setTimeout(() => reagir('salut'), reduire ? 0 : 900);
    return () => clearTimeout(t);
  }, [reduire]);

  // L'écran se dérègle à mesure que la partie tourne mal.
  const niveau = etat === 'gagne' ? 0.08 : etat === 'perdu' ? 0.85 : 0.3 + (3 - vies) * 0.18;

  return (
    <div className="fixed inset-0 flex bg-[#0b0a09] p-2 sm:p-4">
      {/* Le moniteur, en pleine largeur */}
      <div className="moniteur-404 relative flex min-h-0 w-full flex-col">
        <div className="flex min-h-0 flex-1 flex-col rounded-[14px] bg-[#25231f] p-[5px] shadow-[inset_0_0_0_2px_rgb(0_0_0/0.35)] sm:rounded-[20px] sm:p-[9px]">
          <main
            className={cn(
              'crt-ecran h-full rounded-[12px/16px] sm:rounded-[26px/32px]',
              !reduire && 'crt-anime crt-allumage',
            )}
          >
            {!reduire && <div className="crt-balayage" aria-hidden />}
            <Glitch niveau={niveau} actif={!reduire} className="z-[1] h-full">
              <div className="scene-404">
                {/* Ligne d'état */}
                <div className="zone-etat flex justify-between gap-4 font-pixel text-[clamp(13px,1.5vw,20px)] uppercase">
                  <span className="opacity-60">Musée-OS 20.06</span>
                  <span
                    className={cn('text-[var(--signal)]', !reduire && '[animation:clignote_1.6s_steps(1)_infinite]')}
                  >
                    ● Secteur introuvable
                  </span>
                </div>

                {/* Colonne de texte (bureau) : titre, Unit-46 et sorties groupés ; sur mobile, chaque bloc se place seul. */}
                <div className="zone-texte">
                  {/* Titre */}
                  <header className="zone-titre min-w-0">
                    <p
                      style={{ '--delai': '650ms' }}
                      className={cn(
                        'm-0 inline-block border border-current px-2 font-pixel text-[clamp(13px,1.4vw,20px)] tracking-[0.2em] text-[var(--signal)] uppercase [text-shadow:0_0_8px_rgb(255_59_78/0.6)]',
                        !reduire && 'anim-monte',
                      )}
                    >
                      Erreur 404
                    </p>
                    <h1
                      style={{ '--delai': '740ms' }}
                      className={cn(
                        'titre-404 m-0 mt-2 font-pixel leading-[0.92] font-normal uppercase',
                        !reduire && 'anim-monte',
                      )}
                    >
                      <TexteGlitch texte="Vous vous êtes perdu" niveau={niveau} actif={!reduire} />{' '}
                      <span className="opacity-70">
                        <TexteGlitch texte="dans le néant d’internet" niveau={niveau} actif={!reduire} />
                      </span>
                    </h1>
                    <p
                      style={{ '--delai': '830ms' }}
                      className={cn(
                        'm-0 mt-3 truncate font-mono text-[clamp(11px,1vw,14px)] opacity-60 [text-shadow:none] max-md:hidden',
                        !reduire && 'anim-monte',
                      )}
                    >
                      &gt; GET {chemin} · aucune salle à cette adresse
                    </p>
                  </header>

                  {/* Unit-46 et sa bulle */}
                  <div
                    style={{ '--delai': '920ms' }}
                    className={cn('zone-robot flex min-h-0 items-center gap-3 md:gap-5', !reduire && 'anim-monte')}
                  >
                    <Robot
                      vivant
                      anime={!reduire}
                      enervee={fache}
                      parle={parle}
                      className="robot-404 shrink-0 text-[#ece4cf]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="m-0 mb-1 font-pixel text-[clamp(12px,1.2vw,16px)] tracking-widest uppercase opacity-50">
                        Unit-46 · conservateur
                      </p>
                      <Bulle texte={replique} reduire={reduire} onEcrit={setParle} />
                    </div>
                  </div>

                  {/* Sorties */}
                  <nav
                    aria-label="Sortir de la page 404"
                    style={{ '--delai': '1010ms' }}
                    className={cn('zone-actions flex flex-wrap items-center gap-x-5 gap-y-2', !reduire && 'anim-monte')}
                  >
                    <a
                      href="/"
                      target="_top"
                      className="inline-flex items-center gap-2 bg-[#ece4cf] no-underline px-3 py-0.5 font-pixel text-[clamp(17px,1.8vw,26px)] text-[#0d0c0b] uppercase [text-shadow:none] hover:bg-transparent hover:text-[#ece4cf] hover:outline-2 hover:outline-[#ece4cf] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ece4cf]"
                    >
                      <span aria-hidden>▶</span>
                      Retour à l’accueil
                    </a>
                    <a
                      href="/musee"
                      target="_top"
                      className="font-pixel text-[clamp(16px,1.6vw,24px)] text-[#ece4cf] uppercase no-underline underline-offset-4 hover:underline focus-visible:outline-1 focus-visible:outline-current"
                    >
                      Entrer dans le musée
                    </a>
                  </nav>
                </div>

                {/* Le jeu */}
                <section
                  aria-label="Casse-brique 404"
                  style={{ '--delai': '500ms' }}
                  className={cn('zone-jeu flex min-h-0 min-w-0 flex-col', !reduire && 'anim-zap')}
                >
                  <div className="flex items-center justify-between gap-4 border-2 border-b-0 border-[#ece4cf]/80 bg-[#ece4cf]/[0.06] px-3 py-1 font-pixel text-[clamp(15px,1.5vw,22px)] uppercase">
                    <span>
                      Score{' '}
                      <strong key={score} className={cn('inline-block font-normal', !reduire && score && 'anim-bosse')}>
                        {String(score).padStart(4, '0')}
                      </strong>
                    </span>
                    {record > 0 && (
                      <span className="opacity-60 max-sm:hidden">Record {String(record).padStart(4, '0')}</span>
                    )}
                    <span className="flex items-center gap-2" aria-label={`${vies} vies`}>
                      Vies
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          aria-hidden
                          className={cn(
                            'inline-block size-[0.6em] transition-opacity',
                            i < vies ? 'bg-[#5fd068] shadow-[0_0_6px_#5fd068]' : 'bg-[var(--signal)] opacity-30',
                          )}
                        />
                      ))}
                    </span>
                  </div>
                  <div className="relative min-h-0 flex-1 border-2 border-[#ece4cf]/80 bg-[#0e0d10]/80 [text-shadow:none]">
                    <canvas ref={canvas} className="absolute inset-0 block size-full cursor-crosshair touch-none" />
                    {etat === 'attente' && (
                      <p className="pointer-events-none absolute inset-x-0 bottom-[22%] m-0 text-center font-pixel text-[clamp(14px,1.6vw,22px)] uppercase [text-shadow:0_0_8px_rgb(236_228_207/0.4)]">
                        <span className={cn(!reduire && '[animation:clignote_1.2s_steps(1)_infinite]')}>
                          <span className="max-md:hidden">[ Clic ou Espace pour lancer ]</span>
                          <span className="md:hidden">[ Touchez pour lancer ]</span>
                        </span>
                      </p>
                    )}
                    {(etat === 'perdu' || etat === 'gagne') && (
                      <button
                        type="button"
                        onClick={() => jeu.current?.lancer()}
                        className={cn(
                          'absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0b0a09]/85 px-4 text-center font-pixel uppercase',
                          !reduire && 'anim-zap',
                        )}
                      >
                        <span
                          className={cn(
                            'text-[clamp(34px,6vw,96px)] leading-none',
                            etat === 'gagne'
                              ? 'text-[#5fd068] [text-shadow:0_0_18px_rgb(95_208_104/0.6)]'
                              : 'text-[var(--signal)] [text-shadow:0_0_18px_rgb(255_59_78/0.6)]',
                          )}
                        >
                          {etat === 'gagne' ? '404 pulvérisé' : 'Game over'}
                        </span>
                        <span className="text-[clamp(15px,1.6vw,24px)]">
                          Score {String(score).padStart(4, '0')} · Cliquer pour rejouer
                        </span>
                      </button>
                    )}
                  </div>
                </section>

                <div className="zone-pied flex justify-between gap-4 font-pixel text-[clamp(12px,1.2vw,17px)] uppercase opacity-50">
                  <span className="max-md:hidden">Souris ou ← → · Espace lancer</span>
                  <span className="max-md:hidden">© 2026 Équipe USMB · Nuit de l’Info</span>
                </div>
              </div>
            </Glitch>
          </main>
        </div>

        {/* Façade du moniteur */}
        <div className="flex h-8 shrink-0 items-center justify-between px-3 font-mono text-[10px] tracking-[0.22em] text-[#4f4a3d] uppercase sm:h-10 sm:px-5 sm:text-[11px]">
          <span className="[text-shadow:0_1px_0_rgb(255_255_255/0.45)]">Unit-46 · Modèle 2006</span>
          <span className="flex items-center gap-2">
            <span className="hidden sm:inline">Power</span>
            <span
              aria-hidden
              className={cn(
                'size-2 rounded-full',
                etat === 'perdu'
                  ? 'bg-[var(--signal)] shadow-[0_0_6px_var(--signal)]'
                  : 'bg-[#5fd068] shadow-[0_0_6px_#5fd068]',
              )}
            />
          </span>
        </div>
      </div>
    </div>
  );
}
