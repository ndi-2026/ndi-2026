// Le jeu : accueil (intro + billet) → couloir (la salle de jeu est sur l'écran titre, avant) → œuvres / tablette → sortie (bilan).
// Plein écran, sans header ni footer du site. Mode jury : /musee?jury=1 (jetons illimités).
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import Bilan from '@/musee/composants/Bilan.jsx';
import Couloir2D from '@/musee/composants/Couloir2D.jsx';
import EcranChargement from '@/musee/composants/EcranChargement.jsx';
import Intro from '@/musee/composants/Intro.jsx';
import Jetons from '@/musee/composants/Jetons.jsx';
import PopupPorte, { porteOuverte } from '@/musee/composants/PopupPorte.jsx';
import SalleFinale from '@/musee/composants/SalleFinale.jsx';
import Tablette from '@/musee/composants/Tablette.jsx';
import VueOeuvre from '@/musee/composants/VueOeuvre.jsx';
import Chat from '@/musee/mascotte/Chat.jsx';
import Mascotte from '@/musee/mascotte/Mascotte.jsx';
import { imageDosFinal } from '@/musee/composants/dosCarteFinale.js';
import { useAmbiance, useMusique } from '@/musee/son/musique.js';
import { ambianceDeSalle, musiqueDeSalle } from '@/musee/son/pistes.js';
import { useBruitsDeSalle } from '@/musee/son/salles.js';
import ReglagesSon from '@/musee/son/ReglagesSon.jsx';
import {
  actions,
  nbCartes,
  oeuvreFinale,
  oeuvres,
  oeuvresDeSection,
  sections,
  seuilFin,
  toutDebloque,
  useMusee,
} from '@/musee/store.js';

// Le couloir 3D (three.js, ~1 Mo) n'est chargé qu'à l'entrée dans le couloir.
const Couloir3D = lazy(() => import('@/musee/composants/Couloir3D.jsx'));
// La cinématique de fin (three.js aussi), chargée seulement quand elle démarre.
const Cinematique = lazy(() => import('@/musee/fin/Cinematique.jsx'));

// Raccourci de test : /musee?fin=1 lance la cinématique de fin tout de suite, sans 28 cartes ni carte mythique.
function finDemandeeDansUrl() {
  try {
    return new URLSearchParams(window.location.search).get('fin') === '1';
  } catch {
    return false;
  }
}

// 3D si le navigateur a WebGL ; sinon (ou avec ?couloir=2d) l'ancienne vue 2D à plat.
function avecWebGL() {
  try {
    if (new URLSearchParams(window.location.search).get('couloir') === '2d') return false;
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}
const COULOIR_3D = typeof window !== 'undefined' && avecWebGL();

// Transition entre salles : l'année défile (la version 3D a sa propre transition).
function Transition({ de, vers, section, reduire, onFin }) {
  const [annee, setAnnee] = useState(de);
  useEffect(() => {
    if (reduire) {
      const t = setTimeout(onFin, 200);
      return () => clearTimeout(t);
    }
    const pas = vers > de ? 1 : -1;
    let fin;
    const id = setInterval(() => {
      setAnnee((a) => {
        if (a === vers) {
          clearInterval(id);
          fin = setTimeout(onFin, 700);
          return a;
        }
        return a + pas;
      });
    }, 70);
    return () => {
      clearInterval(id);
      clearTimeout(fin);
    };
  }, [de, vers, reduire, onFin]);
  return (
    <div className="theme-nuit fixed inset-0 z-40 flex flex-col items-center justify-center gap-4" role="status">
      <span className="font-mono text-[clamp(4rem,14vw,10rem)] leading-none tracking-[0.08em] tabular-nums">
        {reduire ? vers : annee}
      </span>
      <span className="etiquette opacity-60">
        Salle {section.numero} · {section.nom}
      </span>
    </div>
  );
}

function PetitEcran({ onContinuer }) {
  return (
    <div className="theme-nuit fixed inset-0 z-[60] flex flex-col items-center justify-center gap-5 p-8 text-center md:hidden">
      <p className="etiquette m-0 opacity-60">Écran trop petit</p>
      <p className="titre-serif m-0 max-w-xs text-2xl leading-snug">Le musée se visite sur un ordinateur.</p>
      <p className="m-0 max-w-xs text-sm opacity-70">
        Sur téléphone, le couloir est à l'étroit et certains textes seront coupés.
      </p>
      <button
        type="button"
        onClick={onContinuer}
        className="border border-current/40 px-5 py-2.5 font-mono text-xs tracking-[0.18em] uppercase"
      >
        Entrer quand même
      </button>
      <Link to="/" className="font-mono text-xs text-current uppercase opacity-60">
        ← Retour
      </Link>
    </div>
  );
}

// Les deux remises à zéro du menu Options (et du bilan), confirmées avant d'effacer.
const EFFACEMENTS = {
  tout: {
    titre: 'Recommencer la visite ?',
    texte: 'Vos cartes, jetons et le chat seront effacés. On ne peut pas revenir en arrière.',
    bouton: 'Tout effacer et recommencer',
    faire: actions.recommencer,
  },
  cartes: {
    titre: 'Effacer toutes les cartes ?',
    texte: 'Les descriptions se verrouillent à nouveau. Jetons, salles visitées et chat sont gardés.',
    bouton: 'Effacer les cartes',
    faire: actions.effacerCartes,
  },
};

const boutonBarre =
  'inline-flex h-8 items-center gap-2 px-2.5 font-mono text-xs tracking-[0.1em] whitespace-nowrap uppercase hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white aria-pressed:bg-white/15';

export default function Musee() {
  const { sectionIndex, cartes, reduireEffets, sonActif, jury, introVue, finVisite } = useMusee();
  const section = sections[sectionIndex];
  const navigate = useNavigate();
  // Derrière la dernière porte : la salle de Fable Cronos. En 3D, on y entre (scène 2046-2046, la carte
  // sur un pupitre) ; la vue de près de la carte (SalleFinale) s'ouvre au clic. Sans WebGL : la vue seule.
  const [dansSalleFinale, setDansSalleFinale] = useState(false);
  const [salleFinale, setSalleFinale] = useState(false);
  // Cinématique de fin en cours : { test } (test = lancée par le raccourci, la fin n'est pas enregistrée).
  const [cinematique, setCinematique] = useState(() => (finDemandeeDansUrl() ? { test: true } : null));
  const quitterFin = useCallback(
    (effacer) => {
      if (effacer) actions.recommencer();
      setCinematique(null);
      setSalleFinale(false);
      setDansSalleFinale(false);
      navigate('/');
    },
    [navigate],
  );
  const cinematiqueEnCours = cinematique && (
    <Suspense fallback={<div className="fixed inset-0 z-[300] bg-black" />}>
      <Cinematique
        test={cinematique.test}
        onAccueil={() => quitterFin(false)}
        onRecommencer={() => quitterFin(true)}
      />
    </Suspense>
  );
  // Musique : celle de la salle dans le couloir, l'accueil à l'intro et au bilan ; les oiseaux de la salle V
  // par-dessus et des bruits d'époque de temps en temps. Salle IX (la salle 3D comme la vue de la carte) : silence
  // complet. La cinématique a ses propres sons (musee/son/fin.js).
  const enSalleIX = dansSalleFinale || salleFinale;
  const dansLeCouloir = introVue && !finVisite && !cinematique && !enSalleIX;
  useMusique(cinematique || enSalleIX ? null : dansLeCouloir ? musiqueDeSalle(sectionIndex) : 'accueil');
  useAmbiance(dansLeCouloir ? ambianceDeSalle(sectionIndex) : null);
  useBruitsDeSalle(sectionIndex, dansLeCouloir);
  const [oeuvreOuverte, setOeuvreOuverte] = useState(null);
  // true : la caméra 3D s'est approchée du tableau, le cartel s'affiche seul à côté.
  const [cartelSeul, setCartelSeul] = useState(false);
  const choisirOeuvre = useCallback((o, options) => {
    // La carte du pupitre (salle IX) s'ouvre dans sa propre vue : dos et compteur, ou carte puis fin.
    if (oeuvreFinale && o.id === oeuvreFinale.id) return setSalleFinale(true);
    setCartelSeul(COULOIR_3D && !options?.sansCamera);
    setOeuvreOuverte(o);
  }, []);
  // Salle IX en 3D : la carte posée sur le pupitre. Non obtenue, on n'en montre que le dos et le compteur.
  const obtenueFinale = oeuvreFinale ? cartes.includes(oeuvreFinale.id) : false;
  const nbCollection = nbCartes(cartes);
  // La porte de la salle VIII reste verrouillée sous le seuil (« 21/28 ») ; un clic dessus le rappelle.
  const verrouPorte =
    sectionIndex === sections.length - 1 && !porteOuverte(cartes) ? `${Math.min(nbCollection, seuilFin)}/${seuilFin}` : null;
  const [avisPorte, setAvisPorte] = useState(false);
  const signalerPorte = useCallback(() => setAvisPorte(Date.now()), []);
  useEffect(() => {
    if (!avisPorte) return;
    const id = setTimeout(() => setAvisPorte(false), 2800);
    return () => clearTimeout(id);
  }, [avisPorte]);
  const oeuvresSalle = useMemo(() => {
    if (!dansSalleFinale) return oeuvresDeSection(section.id);
    if (!oeuvreFinale) return [];
    if (obtenueFinale) return [oeuvreFinale];
    const dos = imageDosFinal({ numero: oeuvreFinale.id, nb: nbCollection, seuil: seuilFin });
    return [{ ...oeuvreFinale, titre: 'Carte mythique', image: dos }];
  }, [dansSalleFinale, section.id, obtenueFinale, nbCollection]);
  // Couloir 3D : écran de chargement jusqu'à ce que la première salle soit dessinée.
  const [scenePrete, setScenePrete] = useState(!COULOIR_3D);
  const onPret = useCallback(() => setScenePrete(true), []);

  // Retour du bilan : le couloir 3D est reconstruit, l'écran de chargement revient le temps de le dessiner.
  useEffect(() => {
    if (finVisite) setScenePrete(!COULOIR_3D);
  }, [finVisite]);

  // Chaque entrée dans le musée repart de la salle I.
  useEffect(() => {
    actions.revenirAuDebut();
  }, []);
  // Salle IX : on en sort dès que la salle du site change par un autre chemin (recommencer, fin de visite…).
  useEffect(() => {
    if (sectionIndex !== sections.length - 1 || finVisite) setDansSalleFinale(false);
  }, [sectionIndex, finVisite]);
  const [tablette, setTablette] = useState(false);
  const tabletteAnimee = useRef(false);
  const [transition, setTransition] = useState(null);
  const [confirmer, setConfirmer] = useState(false);
  const [aEffacer, setAEffacer] = useState('tout'); // gardé à la fermeture : le texte ne change pas pendant l'animation
  const demanderEffacement = (quoi) => {
    setAEffacer(quoi);
    setConfirmer(true);
  };
  const [mobileOk, setMobileOk] = useState(false);

  const modifierTablette = useCallback(
    (ouverte) => {
      if (tabletteAnimee.current || tablette === ouverte) return false;
      tabletteAnimee.current = !reduireEffets;
      setTablette(ouverte);
      return true;
    },
    [reduireEffets, tablette],
  );
  const basculerTablette = useCallback(() => modifierTablette(!tablette), [modifierTablette, tablette]);
  const fermerTablette = useCallback(() => modifierTablette(false), [modifierTablette]);
  const ouvrirTablette = useCallback(() => modifierTablette(true), [modifierTablette]);
  const finAnimationTablette = useCallback(() => {
    tabletteAnimee.current = false;
  }, []);
  const finTransition = useCallback(() => setTransition(null), []);

  useEffect(() => {
    document.title = !introVue
      ? 'Accueil · Musée 2046'
      : finVisite
        ? 'Fin de visite · Musée 2046'
        : dansSalleFinale
          ? 'Salle IX · Musée 2046'
          : `Salle ${section.numero} · Musée 2046`;
  }, [section.numero, finVisite, introVue, dansSalleFinale]);

  // Raccourci T : sortir/ranger la tablette (sauf en train d'écrire ou hors du couloir).
  useEffect(() => {
    if (!introVue || finVisite) return;
    const touche = (e) => {
      if (e.target.closest('input, textarea, [contenteditable]') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 't' || e.key === 'T') {
        if (tabletteAnimee.current) return;
        setOeuvreOuverte(null);
        basculerTablette();
      }
    };
    window.addEventListener('keydown', touche);
    return () => window.removeEventListener('keydown', touche);
  }, [introVue, finVisite, basculerTablette]);

  // avecTransition = false : la scène 3D a déjà joué sa propre transition (porte, marqueur au sol).
  function changerSection(vers, avecTransition = true) {
    if (vers < 0 || vers >= sections.length || vers === sectionIndex) return;
    const debut = (p) => Number(p.periode.split('-')[0]);
    if (avecTransition) setTransition({ de: debut(section), vers: debut(sections[vers]), section: sections[vers] });
    actions.allerSection(vers);
  }

  function fermerOeuvre() {
    setOeuvreOuverte(null);
  }

  const recommencer = (
    <Dialog open={confirmer} onOpenChange={setConfirmer}>
      <DialogContent className="rounded-none">
        <DialogHeader>
          <DialogTitle className="titre-serif text-2xl">{EFFACEMENTS[aEffacer].titre}</DialogTitle>
          <DialogDescription>{EFFACEMENTS[aEffacer].texte}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="rounded-none">
              Annuler
            </Button>
          </DialogClose>
          <Button
            variant="destructive"
            className="rounded-none"
            onClick={() => {
              EFFACEMENTS[aEffacer].faire();
              setConfirmer(false);
              fermerTablette();
            }}
          >
            {EFFACEMENTS[aEffacer].bouton}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  if (cinematique && (!introVue || finVisite)) return cinematiqueEnCours;
  if (!introVue) return <Intro onEntrer={actions.entrer} />;
  if (finVisite)
    return (
      <>
        <Bilan onRecommencer={() => demanderEffacement('tout')} />
        {recommencer}
      </>
    );

  return (
    <div className="theme-nuit flex h-svh flex-col overflow-hidden">
      {!mobileOk && <PetitEcran onContinuer={() => setMobileOk(true)} />}

      {/* Barre du haut */}
      <header className="relative z-20 flex h-12 shrink-0 items-center gap-2 border-b border-white/10 bg-[#0c0c0b] px-3">
        <Link to="/" data-son="retour" className={cn(boutonBarre, 'text-current no-underline hover:no-underline')}>
          ← Quitter
        </Link>
        <span className="mx-1 h-5 w-px bg-white/15" aria-hidden />
        <div className="flex min-w-0 items-baseline gap-3">
          <h1 className="m-0 font-mono text-[13px] font-medium tracking-[0.14em] whitespace-nowrap uppercase">
            {dansSalleFinale ? 'Salle IX · 2046' : `Salle ${section.numero} · ${section.periode}`}
          </h1>
          {!dansSalleFinale && (
            <span className="hidden truncate font-serif text-[15px] italic opacity-70 lg:inline">{section.nom}</span>
          )}
        </div>
        <ol className="m-0 mx-4 hidden flex-1 items-center gap-1 p-0 xl:flex" aria-label="Progression dans le couloir">
          {sections.map((s, i) => (
            <li
              key={s.id}
              className={cn('h-[3px] flex-1 list-none', i <= sectionIndex ? 'bg-[#ebe7de]' : 'bg-white/15')}
              aria-current={i === sectionIndex ? 'step' : undefined}
              title={`Salle ${s.numero} · ${s.periode}`}
            />
          ))}
        </ol>
        <div className="ml-auto flex items-center gap-1">
          <span className="hidden px-2 font-mono text-xs whitespace-nowrap tabular-nums opacity-75 lg:inline">
            {nbCartes(cartes)}/{oeuvres.length} cartes
          </span>
          <Jetons className="px-2" />
          <button
            type="button"
            className={boutonBarre}
            data-son="aucun"
            onClick={() => {
              if (!basculerTablette()) return;
              fermerOeuvre();
            }}
            aria-pressed={tablette}
            aria-keyshortcuts="T"
          >
            Tablette <kbd className="border border-white/30 px-1 text-[11px] opacity-80">T</kbd>
          </button>
          <Popover>
            <PopoverTrigger className={boutonBarre} aria-label={`Son ${sonActif ? 'activé' : 'coupé'} : réglages`}>
              Son {sonActif ? 'on' : 'off'}
            </PopoverTrigger>
            <PopoverContent align="end" className="theme-nuit w-64 rounded-none border-white/15 bg-[#0c0c0b] p-4">
              <ReglagesSon />
            </PopoverContent>
          </Popover>
          <DropdownMenu>
            <DropdownMenuTrigger className={boutonBarre}>Options</DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="theme-nuit w-64 rounded-none">
              <DropdownMenuLabel className="etiquette opacity-60">Accessibilité</DropdownMenuLabel>
              <DropdownMenuCheckboxItem checked={reduireEffets} onCheckedChange={actions.basculerEffets}>
                Réduire les effets
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="etiquette opacity-60">Présentation</DropdownMenuLabel>
              <DropdownMenuCheckboxItem checked={jury} onCheckedChange={actions.basculerJury}>
                Mode jury (jetons illimités)
              </DropdownMenuCheckboxItem>
              {jury && (
                <DropdownMenuItem onSelect={() => setCinematique({ test: true })}>
                  Tester la cinématique de fin
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="etiquette opacity-60">Collection</DropdownMenuLabel>
              <DropdownMenuItem onSelect={actions.debloquerCartes} disabled={toutDebloque(cartes)}>
                Débloquer toutes les cartes
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => demanderEffacement('cartes')}
                disabled={!cartes.length}
              >
                Effacer toutes les cartes
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={actions.sortir}>Terminer la visite</DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={() => demanderEffacement('tout')}>
                Recommencer depuis le début
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Écran large : Unit-46 en grand dans la colonne du guide, à gauche du couloir (la tablette sort à droite).
          Le couloir : scène 3D (musee/couloir3d, faite par l'équipe), ou Couloir2D en secours sans WebGL. */}
      <div className="relative flex min-h-0 flex-1">
        <Chat
          portrait
          alerte={sectionIndex / (sections.length - 1)}
          className="hidden w-[17rem] shrink-0 border-0 border-r shadow-none lg:flex xl:w-[23rem]"
        />
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          {COULOIR_3D ? (
            <Suspense fallback={<div className="flex-1 bg-[#0c0c0b]" aria-busy="true" />}>
              <Couloir3D
                section={section}
                oeuvres={oeuvresSalle}
                cartes={cartes}
                reduireEffets={reduireEffets}
                oeuvreOuverte={oeuvreOuverte ?? (salleFinale ? oeuvreFinale : null)}
                onPret={onPret}
                onChoisirOeuvre={choisirOeuvre}
                onSuivante={() => {
                  if (dansSalleFinale) return;
                  if (sectionIndex === sections.length - 1) setDansSalleFinale(true);
                  else changerSection(sectionIndex + 1, false);
                }}
                onPrecedente={() =>
                  dansSalleFinale ? setDansSalleFinale(false) : changerSection(sectionIndex - 1, false)
                }
                estPremiere={sectionIndex === 0}
                estDerniere={sectionIndex === sections.length - 1}
                salleFinale={dansSalleFinale}
                verrouPorte={verrouPorte}
                onPorteVerrouillee={signalerPorte}
              />
            </Suspense>
          ) : (
            <Couloir2D
              section={section}
              oeuvres={oeuvresDeSection(section.id)}
              cartes={cartes}
              reduireEffets={reduireEffets}
              onChoisirOeuvre={choisirOeuvre}
              onSuivante={() =>
                sectionIndex === sections.length - 1
                  ? verrouPorte
                    ? signalerPorte()
                    : setSalleFinale(true)
                  : changerSection(sectionIndex + 1)
              }
              verrouPorte={verrouPorte}
              onPrecedente={() => changerSection(sectionIndex - 1)}
              estPremiere={sectionIndex === 0}
              estDerniere={sectionIndex === sections.length - 1}
            />
          )}
        </div>
        {/* Écran plus petit : Unit-46 flotte en bas à gauche. Toujours monté : c'est lui qui réagit aux salles. */}
        <Mascotte className="absolute bottom-5 left-5 z-30 lg:hidden" />
      </div>

      {COULOIR_3D && <EcranChargement etape={scenePrete ? 2 : 1} salle={`Salle ${section.numero} · ${section.periode}`} />}
      <VueOeuvre
        oeuvre={oeuvreOuverte}
        dansLaScene={cartelSeul}
        onFermer={fermerOeuvre}
        onOuvrirTablette={() => {
          if (!ouvrirTablette()) return;
          fermerOeuvre();
        }}
      />
      <Tablette
        ouverte={tablette}
        onFermer={fermerTablette}
        onAnimationFin={finAnimationTablette}
        onAller={(i) => {
          if (!fermerTablette()) return;
          if (dansSalleFinale) {
            // Depuis la salle IX : retour dans le couloir, avec la transition du site.
            setDansSalleFinale(false);
            if (i === sectionIndex) return;
          }
          changerSection(i);
        }}
      />
      {transition && <Transition {...transition} reduire={reduireEffets} onFin={finTransition} />}
      <SalleFinale
        ouverte={salleFinale}
        onRetour={() => setSalleFinale(false)}
        onFin={() => {
          // La salle (une fenêtre modale) se ferme d'abord : sinon elle bloquerait les clics sur l'écran bleu.
          setSalleFinale(false);
          setCinematique({ test: false });
        }}
      />
      {avisPorte && verrouPorte && (
        <p
          key={avisPorte}
          role="status"
          className="pointer-events-none fixed top-20 left-1/2 z-40 m-0 -translate-x-1/2 border border-[var(--signal)] bg-black/85 px-5 py-3 text-center font-mono text-xs tracking-[0.14em] text-[#ff8a95] uppercase"
        >
          Porte verrouillée · {verrouPorte} cartes
        </p>
      )}
      <PopupPorte />
      {recommencer}
      {cinematiqueEnCours}
    </div>
  );
}
