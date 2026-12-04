// Écran titre : le site s'ouvre comme un jeu, sur un vieux moniteur cathodique. Pas de landing à faire défiler.
// Démarrage façon PC de 2006 (une fois par session) → « Appuyez sur Entrée » → menu au clavier ou à la souris.
// Menu : Entrer dans le musée (une seule sauvegarde), Jeux (accès direct), Options (effets, son, mode jury), À propos, Crédits.
// Tout tient dans l'écran ; « réduire les effets » coupe l'allumage, le scintillement, le balayage et les animations.
// Plus le joueur a de cartes, plus l'écran se dérègle (Glitch.jsx : sursauts, aberration, pluie Matrix).
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { equipe } from '@/data/equipe.js';
import Glitch, { TexteGlitch } from '@/musee/composants/Glitch.jsx';
import Jeux from '@/musee/composants/Jeux.jsx';
import HistoireJury from './HistoireJury.jsx';
import Chat from '@/musee/mascotte/Chat.jsx';
import { annonceCroupier } from '@/musee/mascotte/mascotteApi.js';
import { reagir } from '@/musee/mascotte/reactions.js';
import Robot from '@/musee/mascotte/Robot.jsx';
import { jouer } from '@/musee/son/effets.js';
import { useMusique } from '@/musee/son/musique.js';
import { PISTES } from '@/musee/son/pistes.js';
import { CurseurVolume } from '@/musee/son/ReglagesSon.jsx';
import PopupPorte from '@/musee/composants/PopupPorte.jsx';
import { actions, nbCartes, oeuvres, sections, toutDebloque, useMusee } from '@/musee/store.js';

const CLE_DEMARRAGE = 'musee-2046:demarre';

const LIGNES_DEMARRAGE = [
  'MUSÉE-OS 20.06  (c) 2006 Unit-46 Systems',
  '',
  'Test mémoire .............. 640 Ko OK',
  `Salles détectées ........... ${sections.length}`,
  `Œuvres en réserve .......... ${oeuvres.length}`,
  'Visiteurs humains .......... 1',
  'Module conservateur ........ UNIT-46',
  '',
  'Affichage conseillé ........ PLEIN ÉCRAN (F11)',
  '',
  'Démarrage du musée',
];

// Vrai si la page occupe tout l'écran : plein écran du navigateur (F11) ou API Fullscreen.
function estPleinEcran() {
  if (typeof window === 'undefined') return false;
  return Boolean(document.fullscreenElement) || window.innerHeight >= window.screen.height - 2;
}

// Bandeau « plein écran » de l'écran titre : F11 au clavier, ou bouton (API Fullscreen) ; caché une fois en plein écran.
function AvisPleinEcran({ reduire, discret = false }) {
  const [plein, setPlein] = useState(estPleinEcran);
  useEffect(() => {
    const maj = () => setPlein(estPleinEcran());
    window.addEventListener('resize', maj);
    document.addEventListener('fullscreenchange', maj);
    return () => {
      window.removeEventListener('resize', maj);
      document.removeEventListener('fullscreenchange', maj);
    };
  }, []);
  if (plein) return null;
  const passer = (e) => {
    e.stopPropagation();
    document.documentElement.requestFullscreen?.().catch(() => {});
  };
  if (discret)
    return (
      <button
        type="button"
        onClick={passer}
        className="font-pixel text-[max(13px,3cqmin)] text-[var(--signal)] uppercase underline-offset-4 hover:underline"
      >
        ⛶ Plein écran conseillé · F11
      </button>
    );
  return (
    <div
      className={cn(
        'mt-[2cqmin] flex flex-col items-center gap-[1.2cqmin] border-2 border-[var(--signal)] px-[3cqmin] py-[1.6cqmin] font-pixel uppercase [box-shadow:0_0_18px_rgb(228_37_63/0.35)]',
        !reduire && 'anim-monte',
      )}
      style={{ '--delai': '300ms' }}
    >
      <p className="m-0 text-[max(15px,3.6cqmin)] leading-tight text-[var(--signal)] [text-shadow:0_0_8px_rgb(228_37_63/0.6)]">
        ⚠ L’expérience est bien meilleure en plein écran
      </p>
      <p className="m-0 text-[max(14px,3.2cqmin)] leading-tight">
        <span className="max-sm:hidden">
          Appuyez sur <kbd className="border-2 border-current px-[0.4em] font-pixel">F11</kbd> ou{' '}
        </span>
        <button
          type="button"
          onClick={passer}
          className="border-2 border-current bg-[#ece4cf] px-[0.5em] text-[#0d0c0b] [text-shadow:none] hover:bg-transparent hover:text-[#ece4cf]"
        >
          Passer en plein écran
        </button>
      </p>
    </div>
  );
}

function dejaDemarre() {
  try {
    return sessionStorage.getItem(CLE_DEMARRAGE) === '1';
  } catch {
    return false;
  }
}

function noterDemarre() {
  try {
    sessionStorage.setItem(CLE_DEMARRAGE, '1');
  } catch {
    /* navigation privée : on redémarrera, tant pis */
  }
}

// Séquence de démarrage : les lignes s'affichent une à une, n'importe quelle touche la passe.
function Demarrage({ reduire, onFini }) {
  const [n, setN] = useState(reduire ? LIGNES_DEMARRAGE.length : 0);
  useEffect(() => {
    if (n >= LIGNES_DEMARRAGE.length) {
      const t = setTimeout(onFini, reduire ? 150 : 700);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setN((x) => x + 1), LIGNES_DEMARRAGE[n] === '' ? 120 : 230);
    return () => clearTimeout(t);
  }, [n, reduire, onFini]);
  useEffect(() => {
    const passer = () => onFini();
    window.addEventListener('keydown', passer);
    return () => window.removeEventListener('keydown', passer);
  }, [onFini]);
  return (
    <button
      type="button"
      onClick={onFini}
      className="absolute inset-0 flex cursor-default flex-col items-start justify-start p-[6cqmin] text-left font-pixel text-[4.2cqmin] leading-[1.25]"
      aria-label="Passer le démarrage"
    >
      {LIGNES_DEMARRAGE.slice(0, n).map((l, i) => (
        <span key={i} className="block min-h-[1.25em] whitespace-pre-wrap">
          {l}
        </span>
      ))}
      <span className="inline-block h-[0.9em] w-[0.5em] bg-current [animation:clignote_1s_steps(1)_infinite]" />
    </button>
  );
}

// Réduit son contenu (transform: scale) pour qu'il tienne dans la hauteur disponible de l'écran.
function Ajuste({ children }) {
  const boite = useRef(null);
  const contenu = useRef(null);
  const [echelle, setEchelle] = useState(1);
  useLayoutEffect(() => {
    const calculer = () => {
      const b = boite.current;
      const c = contenu.current;
      if (!b || !c) return;
      const e = Math.min(1, b.clientHeight / c.offsetHeight, b.clientWidth / c.offsetWidth);
      setEchelle(Number.isFinite(e) && e > 0 ? e : 1);
    };
    calculer();
    const ro = new ResizeObserver(calculer);
    ro.observe(boite.current);
    ro.observe(contenu.current);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={boite} className="flex min-h-0 w-full flex-1 items-start justify-center overflow-hidden">
      <div ref={contenu} style={{ transform: `scale(${echelle})`, transformOrigin: 'top center' }} className="shrink-0">
        {children}
      </div>
    </div>
  );
}

// Panneaux du menu (à propos, crédits, options), affichés dans l'écran à la place du menu.
function Panneau({ titre, onRetour, children, className }) {
  const reduire = useMusee((s) => s.reduireEffets);
  return (
    <section
      aria-label={titre}
      className={cn(
        'flex min-h-0 w-full max-w-[110cqmin] flex-col gap-[2cqmin] text-left',
        !reduire && 'anim-zap',
        className,
      )}
    >
      <h2 className="m-0 font-pixel text-[5.5cqmin] leading-none font-normal tracking-wide uppercase">{titre}</h2>
      <div className="min-h-0 flex-1 overflow-y-auto pr-2 font-mono text-[max(13px,2.6cqmin)] leading-relaxed [text-shadow:none] opacity-90">
        {children}
      </div>
      <button
        type="button"
        data-son="menu-retour"
        onClick={onRetour}
        className="self-start font-pixel text-[3.6cqmin] uppercase hover:underline focus-visible:outline-1 focus-visible:outline-current"
      >
        [Échap] Retour
      </button>
    </section>
  );
}

function Interrupteur({ actif, onBasculer, children }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={actif}
      onClick={onBasculer}
      className="flex w-full items-center justify-between gap-4 py-1 text-left hover:underline focus-visible:outline-1 focus-visible:outline-current"
    >
      <span>{children}</span>
      <span className="font-pixel text-[3.6cqmin]">{actif ? '[ OUI ]' : '[ NON ]'}</span>
    </button>
  );
}

// Action du panneau Options. confirmer : un 2e clic est demandé (pour effacer), annulé si on quitte le bouton.
function Action({ etiquette, onFaire, confirmer = false, desactive = false, children }) {
  const [armee, setArmee] = useState(false);
  return (
    <button
      type="button"
      disabled={desactive}
      onClick={() => {
        if (confirmer && !armee) return setArmee(true);
        setArmee(false);
        onFaire();
      }}
      onBlur={() => setArmee(false)}
      onMouseLeave={() => setArmee(false)}
      className="flex w-full items-center justify-between gap-4 py-1 text-left hover:underline focus-visible:outline-1 focus-visible:outline-current disabled:opacity-40 disabled:hover:no-underline"
    >
      <span>{children}</span>
      <span aria-live="polite" className="font-pixel text-[3.6cqmin] whitespace-nowrap uppercase">
        {armee ? '[ SÛR ? RECLIQUER ]' : `[ ${etiquette} ]`}
      </span>
    </button>
  );
}

export default function Home({ initialPanel = null }) {
  const navigate = useNavigate();
  const { cartes, reduireEffets: reduire, sonActif, jury } = useMusee();
  const [phase, setPhase] = useState(() => (initialPanel || dejaDemarre() ? 'menu' : 'demarrage'));
  const [panneau, setPanneau] = useState(initialPanel); // null | 'jeu' | 'histoire' | 'apropos' | 'credits' | 'options'
  const [choix, setChoix] = useState(0);
  const [extinction, setExtinction] = useState(false);
  const menuRef = useRef(null);
  // Musique d'accueil, aussi dans la salle de jeu tant qu'il n'y a pas de musique de casino à part.
  useMusique(panneau === 'jeu' && PISTES.casino ? 'casino' : 'accueil');

  useEffect(() => {
    document.title = initialPanel === 'histoire' ? 'Histoire · Jury · Musée 2046' : 'Musée des réussites de l’Humanité';
  }, [initialPanel]);

  // Une seule sauvegarde : « Entrer dans le musée » reprend la visite là où elle en est.
  // « Jeux » ouvre les jeux directement dans l'écran (mêmes jetons et cartes que dans le musée).
  // Le mode jury est dans Options ; on recommence depuis le menu Options du jeu.
  const entrees = [
    {
      id: 'entrer',
      label: 'Entrer dans le musée',
      son: 'extinction',
      // L'écran s'éteint façon cathodique (trait puis point) avant d'entrer dans le musée.
      faire: () => {
        const aller = () => navigate(jury ? '/musee?jury=1' : '/musee');
        if (reduire) return aller();
        setExtinction(true);
        setTimeout(aller, 560);
      },
    },
    {
      id: 'jeux',
      label: 'Jeux',
      detail: `${nbCartes(cartes)}/${oeuvres.length} cartes`,
      faire: () => {
        annonceCroupier('arrivee'); // l'accueil du croupier (LLM, ou réplique écrite)
        setPanneau('jeu');
      },
    },
    {
      id: 'histoire-jury',
      label: 'Chronologie (Jury)',
      faire: () => navigate('/histoire-jury'),
    },
    { id: 'options', label: 'Options', faire: () => setPanneau('options') },
    { id: 'apropos', label: 'À propos', faire: () => setPanneau('apropos') },
    { id: 'credits', label: 'Crédits', faire: () => setPanneau('credits') },
  ].filter(Boolean);

  // Clavier : ↑ ↓ pour choisir, Entrée pour valider, Échap pour revenir.
  useEffect(() => {
    if (phase === 'demarrage') return;
    const touche = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (phase === 'titre') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          jouer('allumage');
          setPhase('menu');
        }
        return;
      }
      if (panneau) {
        // Échap qui vient de fermer une carte en plein écran (Radix fait preventDefault) : on reste ici.
        if (e.defaultPrevented || document.querySelector('[role="dialog"]')) return;
        if (e.key === 'Escape' || e.key === 'Backspace') {
          jouer('menu-retour');
          if (initialPanel === 'histoire') navigate('/');
          else setPanneau(null);
        }
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 's') {
        e.preventDefault();
        setChoix((c) => (c + 1) % entrees.length);
      } else if (e.key === 'ArrowUp' || e.key === 'z' || e.key === 'w') {
        e.preventDefault();
        setChoix((c) => (c - 1 + entrees.length) % entrees.length);
      } else if (e.key === 'Escape') {
        jouer('menu-retour');
        setPhase('titre');
      }
    };
    window.addEventListener('keydown', touche);
    return () => window.removeEventListener('keydown', touche);
  }, [phase, panneau, entrees.length, initialPanel, navigate]);

  // Un blip à chaque changement d'entrée, au clavier comme à la souris (pas à l'arrivée sur le menu).
  const choixPrecedent = useRef(choix);
  useEffect(() => {
    if (choixPrecedent.current === choix) return;
    choixPrecedent.current = choix;
    jouer('menu');
  }, [choix]);

  // Le focus suit l'entrée choisie (Entrée active alors le bouton nativement).
  useEffect(() => {
    if (phase === 'menu' && !panneau) menuRef.current?.querySelectorAll('button')[choix]?.focus();
  }, [phase, panneau, choix]);

  // Niveau de dérèglement de l'écran : la part des cartes obtenues.
  const niveau = nbCartes(cartes) / oeuvres.length;

  // Unit-46 salue quand le menu apparaît.
  useEffect(() => {
    if (phase === 'menu' && panneau === null) reagir('salut');
  }, [phase, panneau]);

  const finDemarrage = () => {
    noterDemarre();
    setPhase((p) => (p === 'demarrage' ? 'titre' : p));
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center overflow-hidden bg-[#0b0a09] p-3 sm:p-6">
      {/* Le moniteur */}
      <div className="relative flex h-full w-full flex-col rounded-[22px] bg-[#cfc7b4] p-[10px] pb-0 shadow-[inset_0_2px_0_rgb(255_255_255/0.5),inset_0_-3px_0_rgb(0_0_0/0.2),0_30px_80px_rgb(0_0_0/0.6)] sm:aspect-[4/3] sm:h-auto sm:w-[min(100%,calc((100svh-3rem)*4/3))] sm:rounded-[28px] sm:p-[2.2%] sm:pb-0">
        <div className="rounded-[16px] bg-[#25231f] p-[6px] shadow-[inset_0_0_0_2px_rgb(0_0_0/0.35)] sm:rounded-[20px] sm:p-[1.2%] flex-1 min-h-0">
          <main
            className={cn(
              'crt-ecran h-full [container-type:size] rounded-[18px/22px] sm:rounded-[28px/34px]',
              !reduire && 'crt-anime crt-allumage',
              extinction && 'crt-extinction',
            )}
          >
            {!reduire && <div className="crt-balayage" aria-hidden />}

            {phase === 'demarrage' ? (
              <Demarrage reduire={reduire} onFini={finDemarrage} />
            ) : (
              <Glitch niveau={niveau} actif={!reduire} className="z-[1] h-full">
                <div className="relative flex h-full flex-col items-center px-[5cqmin] py-[4cqmin]">
                  {/* Ligne d'état */}
                  <div className="flex w-full justify-between font-pixel text-[max(12px,3.2cqmin)] uppercase opacity-60">
                    <span>Musée-OS 20.06</span>
                    <span className="max-sm:hidden">Salles I–VIII · {oeuvres.length} œuvres</span>
                  </div>

                  <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-[2.4cqmin] text-center">
                    {panneau === null && (
                      <>
                        <Robot
                          vivant
                          cliquable
                          alerte={niveau}
                          className={cn('w-[16cqmin] shrink-0 text-[#ece4cf]', !reduire && 'anim-monte')}
                          anime={!reduire}
                        />
                        <h1 className="m-0 font-pixel text-[clamp(26px,8cqmin,88px)] leading-[0.9] font-normal tracking-wide uppercase">
                          <TexteGlitch texte="Musée des réussites" niveau={niveau} actif={!reduire} />
                          <br />
                          <TexteGlitch texte="de l’Humanité" niveau={niveau} actif={!reduire} />
                        </h1>
                        <p className="m-0 flex items-center gap-[1.5cqmin] font-pixel text-[4.4cqmin]">
                          <span>2006</span>
                          <span aria-hidden className="h-px w-[18cqmin] bg-current opacity-50" />
                          <span className="text-[var(--signal)] [text-shadow:0_0_8px_rgb(228_37_63/0.6)]">2046</span>
                        </p>
                      </>
                    )}

                    {phase === 'titre' && (
                      <button
                        type="button"
                        autoFocus
                        onClick={() => setPhase('menu')}
                        className="mt-[3cqmin] font-pixel text-[4.6cqmin] uppercase focus-visible:outline-none"
                      >
                        <span className={cn(!reduire && '[animation:clignote_1.2s_steps(1)_infinite]')}>
                          Appuyez sur Entrée
                        </span>
                      </button>
                    )}
                    {phase === 'titre' && <AvisPleinEcran reduire={reduire} />}

                    {phase === 'menu' && panneau === null && (
                      <nav aria-label="Menu principal" className="mt-[1cqmin]">
                        <ul ref={menuRef} className="m-0 grid gap-0 p-0 text-left">
                          {entrees.map((e, i) => (
                            <li
                              key={e.id}
                              className={cn('list-none', !reduire && 'anim-monte')}
                              style={{ '--delai': `${80 + i * 70}ms` }}
                            >
                              <button
                                type="button"
                                onMouseEnter={() => setChoix(i)}
                                onFocus={() => setChoix(i)}
                                onClick={e.faire}
                                data-son={e.son ?? 'menu-valider'}
                                className="group flex items-baseline gap-[1.5cqmin] font-pixel text-[max(17px,4.4cqmin)] uppercase focus-visible:outline-none"
                              >
                                <span
                                  aria-hidden
                                  className={cn('w-[2.5cqmin]', choix !== i && 'invisible', !reduire && 'anim-pointe')}
                                >
                                  ▶
                                </span>
                                <span
                                  className={cn(
                                    choix === i
                                      ? 'bg-[#ece4cf] px-[1cqmin] text-[#0d0c0b] [text-shadow:none]'
                                      : 'px-[1cqmin]',
                                  )}
                                >
                                  {e.label}
                                </span>
                                {e.detail && <span className="text-[max(12px,3.2cqmin)] opacity-75">{e.detail}</span>}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </nav>
                    )}

                    {panneau === 'jeu' && (
                      <section
                        aria-label="Salle de jeu"
                        className={cn(
                          'flex h-full min-h-0 w-full max-w-[160cqmin] flex-col gap-[2cqmin]',
                          !reduire && 'anim-zap',
                        )}
                      >
                        <div className="flex w-full flex-wrap items-end justify-between gap-x-6 gap-y-2 text-left">
                          <div>
                            <p className="m-0 font-pixel text-[max(12px,3.2cqmin)] text-[var(--signal)] uppercase">
                              Salle de jeu
                            </p>
                            <h2 className="m-0 font-pixel text-[max(20px,5.5cqmin)] leading-none font-normal uppercase">
                              <TexteGlitch texte="Jeux" niveau={niveau} actif={!reduire} />
                            </h2>
                          </div>
                          <div className="flex items-center gap-5 font-pixel text-[max(15px,3.8cqmin)] uppercase">
                            <span className="opacity-60">
                              {nbCartes(cartes)}/{oeuvres.length} cartes
                            </span>
                            <button
                              type="button"
                              data-son="menu-retour"
                              onClick={() => setPanneau(null)}
                              className="font-pixel uppercase hover:underline focus-visible:outline-1 focus-visible:outline-current"
                            >
                              [Échap] Menu
                            </button>
                          </div>
                        </div>
                        {/* Le croupier est un chat (à gauche), la table à droite. La carte gagnée s'ouvre en plein écran. */}
                        <div className="grid min-h-0 w-full flex-1 grid-cols-1 gap-[2.5cqmin] text-left [text-shadow:none] max-md:grid-rows-[minmax(0,1fr)_minmax(14rem,0.8fr)] md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                          <Chat croupier sansRobot className="min-h-0 min-w-0 max-md:order-2" />
                          <div className="flex min-h-0 min-w-0 flex-col max-md:order-1">
                            <Ajuste>
                              <Jeux compact croupier className="w-[26rem]" />
                            </Ajuste>
                          </div>
                        </div>
                      </section>
                    )}

                    {panneau === 'options' && (
                      <Panneau titre="Options" onRetour={() => setPanneau(null)}>
                        <div className="grid gap-1">
                          <Interrupteur actif={reduire} onBasculer={actions.basculerEffets}>
                            Réduire les effets (trame, scintillement, animations)
                          </Interrupteur>
                          <Interrupteur actif={sonActif} onBasculer={actions.basculerSon}>
                            Son (raccourci M, partout)
                          </Interrupteur>
                          <CurseurVolume canal="musique" className="py-1" />
                          <CurseurVolume canal="effets" className="py-1" />
                          <Interrupteur actif={jury} onBasculer={actions.basculerJury}>
                            Mode jury : jetons illimités
                          </Interrupteur>
                          <h3 className="m-0 mt-[2cqmin] font-pixel text-[3.6cqmin] font-normal uppercase opacity-60">
                            Collection · {nbCartes(cartes)}/{oeuvres.length} cartes
                          </h3>
                          <Action
                            etiquette="Débloquer"
                            onFaire={actions.debloquerCartes}
                            desactive={toutDebloque(cartes)}
                          >
                            Débloquer toutes les cartes
                          </Action>
                          <Action
                            etiquette="Effacer"
                            onFaire={actions.effacerCartes}
                            confirmer
                            desactive={!cartes.length}
                          >
                            Effacer toutes les cartes (jetons et visite gardés)
                          </Action>
                        </div>
                      </Panneau>
                    )}

                    {panneau === 'histoire' && (
                      <Panneau titre="Chronologie · Jury" onRetour={() => navigate('/')} className="h-full">
                        <HistoireJury />
                      </Panneau>
                    )}

                    {panneau === 'apropos' && (
                      <Panneau titre="À propos" onRetour={() => setPanneau(null)}>
                        <p className="m-0">
                          Un couloir, huit salles, quarante ans d’inventions, de 2006 à 2046. Au début, on parle de
                          vélos partagés et de climat. Au fond, presque seulement de machines. Le conservateur, Unit-46,
                          connaît très bien la fin : il vient de 2046.
                        </p>
                        <p className="mb-0">
                          La roue est volontairement addictive : jetons, raretés, cartes qui tombent une à une. Ce sont
                          les ressorts qui retiennent notre attention en ligne, et l’histoire du musée se cache
                          derrière.
                        </p>
                        <p className="mb-0">
                          Tout se joue au clavier. Les œuvres sont du texte, lisibles par un lecteur d’écran.{' '}
                          <Link to="/a-propos" className="text-current underline">
                            Tout lire
                          </Link>
                        </p>
                      </Panneau>
                    )}

                    {panneau === 'credits' && (
                      <Panneau titre="Crédits" onRetour={() => setPanneau(null)}>
                        <p className="m-0">Nuit de l’Info 2026 · Équipe de l’USMB</p>
                        <ul className="mt-3 mb-0 grid gap-0.5 p-0">
                          {equipe.map((p) => (
                            <li key={p.prenom} className="flex list-none justify-between gap-4">
                              <span>{p.prenom}</span>
                              <span className="opacity-60">{p.niveau}</span>
                            </li>
                          ))}
                        </ul>
                        <p className="mb-0">
                          <Link to="/equipe" className="text-current underline">
                            L’équipe
                          </Link>{' '}
                          ·{' '}
                          <Link to="/composants" className="text-current underline">
                            Composants
                          </Link>{' '}
                          ·{' '}
                          <Link to="/exemple" className="text-current underline">
                            Exemple API
                          </Link>
                        </p>
                      </Panneau>
                    )}
                  </div>

                  {/* Bas d'écran */}
                  <div className="flex w-full flex-wrap justify-between gap-x-6 font-pixel text-[max(12px,3.2cqmin)] uppercase opacity-60">
                    <span className="max-sm:hidden">
                      {phase === 'menu' && !panneau ? '↑ ↓ choisir · Entrée valider' : ' '}
                    </span>
                    {phase === 'menu' && !panneau && <AvisPleinEcran reduire={reduire} discret />}
                    <span className="ml-auto flex items-baseline gap-x-6">
                      <button
                        type="button"
                        onClick={actions.basculerSon}
                        aria-pressed={sonActif}
                        aria-keyshortcuts="M"
                        className="uppercase hover:underline focus-visible:outline-1 focus-visible:outline-current"
                      >
                        [M] Son {sonActif ? 'oui' : 'non'}
                      </button>
                      <span>© 2026 Équipe USMB · Nuit de l’Info</span>
                    </span>
                  </div>
                </div>
              </Glitch>
            )}
          </main>
        </div>

        {/* Façade du moniteur : marque et voyant */}
        <div className="flex h-10 shrink-0 items-center justify-between px-4 font-mono text-[11px] tracking-[0.22em] text-[#4f4a3d] uppercase sm:h-[7%]">
          <span className="[text-shadow:0_1px_0_rgb(255_255_255/0.45)]">Unit-46 · Modèle 2006</span>
          <span className="flex items-center gap-2">
            <span className="hidden sm:inline">Power</span>
            <span aria-hidden className="size-2 rounded-full bg-[#5fd068] shadow-[0_0_6px_#5fd068]" />
          </span>
        </div>
      </div>
      <PopupPorte />
    </div>
  );
}
