// Le jeu : couloir (2D en attendant la 3D), vue d'une œuvre, tablette avec la roue, mascotte.
// Plein écran, sans header ni footer du site. Mode jury : /musee?jury=1 (jetons illimités).
import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeftIcon,
  EyeOffIcon,
  GavelIcon,
  MonitorIcon,
  RotateCcwIcon,
  SettingsIcon,
  TabletSmartphoneIcon,
  Volume2Icon,
  VolumeXIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import Couloir2D from '@/musee/composants/Couloir2D.jsx';
import Jetons from '@/musee/composants/Jetons.jsx';
import Tablette from '@/musee/composants/Tablette.jsx';
import VueOeuvre from '@/musee/composants/VueOeuvre.jsx';
import Mascotte from '@/musee/mascotte/Mascotte.jsx';
import { actions, mascotte, oeuvres, oeuvresDeSection, sections, useMusee } from '@/musee/store.js';

// Transition entre sections : l'année défile (la version 3D a sa propre transition).
function Transition({ de, vers, reduire, onFin }) {
  const [annee, setAnnee] = useState(de);
  useEffect(() => {
    if (reduire) {
      const t = setTimeout(onFin, 150);
      return () => clearTimeout(t);
    }
    const pas = vers > de ? 1 : -1;
    const id = setInterval(() => {
      setAnnee((a) => {
        if (a === vers) {
          clearInterval(id);
          setTimeout(onFin, 350);
          return a;
        }
        return a + pas;
      });
    }, 60);
    return () => clearInterval(id);
  }, [de, vers, reduire, onFin]);
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black text-white" aria-live="assertive">
      <span className="font-mono text-7xl font-bold tracking-widest tabular-nums sm:text-9xl">
        {reduire ? vers : annee}
      </span>
    </div>
  );
}

function Intro({ onEntrer }) {
  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-950 p-6 text-zinc-100">
      <div className="grid max-w-xl gap-6 text-center">
        <p className="m-0 font-mono text-sm tracking-widest text-zinc-500">2006 → 2046</p>
        <h1 className="m-0 text-4xl font-bold">Le musée des réussites de l'Humanité</h1>
        <p className="m-0 text-zinc-400">
          Je suis <strong className="text-zinc-100">{mascotte.nom}</strong>, une intelligence venue de 2046. J'ai conçu
          ce musée pour vous. Avancez dans le couloir, admirez les œuvres, et faites tourner la roue pour en découvrir
          les secrets.
        </p>
        <ul className="m-0 grid gap-1 p-0 text-sm text-zinc-500">
          <li className="list-none">Cliquez sur un tableau pour le voir de près, sur la porte pour avancer.</li>
          <li className="list-none">
            Clavier : Tab ou flèches pour choisir, Entrée pour ouvrir, Échap pour revenir, T pour la tablette.
          </li>
        </ul>
        <Button size="lg" className="mx-auto" onClick={onEntrer} autoFocus>
          Entrer dans le musée
        </Button>
      </div>
    </div>
  );
}

function PetitEcran({ onContinuer }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-zinc-950 p-6 text-center text-zinc-100 md:hidden">
      <MonitorIcon className="size-10 text-zinc-500" aria-hidden />
      <p className="m-0 max-w-xs">Le musée se visite sur ordinateur. Sur un petit écran, l'expérience est limitée.</p>
      <Button variant="secondary" onClick={onContinuer}>
        Continuer quand même
      </Button>
    </div>
  );
}

export default function Musee() {
  const etat = useMusee();
  const { sectionIndex, cartes, reduireEffets, son, jury, introVue } = etat;
  const section = sections[sectionIndex];
  const [oeuvreOuverte, setOeuvreOuverte] = useState(null);
  const [tablette, setTablette] = useState(false);
  const [transition, setTransition] = useState(null);
  const [confirmer, setConfirmer] = useState(false);
  const [mobileOk, setMobileOk] = useState(false);

  const fermerTablette = useCallback(() => setTablette(false), []);
  const finTransition = useCallback(() => setTransition(null), []);

  useEffect(() => {
    document.title = `Musée ${section.periode} · NDI 2026`;
  }, [section.periode]);

  // Raccourci T : sortir/ranger la tablette (sauf en train d'écrire).
  useEffect(() => {
    const touche = (e) => {
      if (e.target.closest('input, textarea, [contenteditable]') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 't' || e.key === 'T') {
        setOeuvreOuverte(null);
        setTablette((t) => !t);
      }
    };
    window.addEventListener('keydown', touche);
    return () => window.removeEventListener('keydown', touche);
  }, []);

  function changerSection(pas) {
    const vers = sectionIndex + pas;
    if (vers < 0 || vers >= sections.length) return;
    const debut = (p) => Number(p.periode.split('-')[0]);
    setTransition({ de: debut(section), vers: debut(sections[vers]) });
    actions.allerSection(vers);
  }

  if (!introVue) {
    return (
      <div className="flex min-h-svh flex-col">
        <Intro onEntrer={actions.marquerIntroVue} />
      </div>
    );
  }

  const nbObtenues = cartes.length;

  return (
    <div className="flex min-h-svh flex-col bg-zinc-950 text-zinc-100">
      {!mobileOk && <PetitEcran onContinuer={() => setMobileOk(true)} />}

      <div className={cn('flex flex-1 flex-col', !mobileOk && 'max-md:hidden')}>
        {/* Barre du haut */}
        <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-zinc-800 bg-zinc-950/90 px-4 py-2">
          <Button variant="ghost" size="sm" asChild className="text-zinc-300 hover:bg-zinc-800 hover:text-white">
            <Link to="/">
              <ArrowLeftIcon /> Quitter
            </Link>
          </Button>
          <div className="flex items-baseline gap-2">
            <h1 className="m-0 font-mono text-lg font-bold tracking-wider">{section.periode}</h1>
            <span className="text-xs text-zinc-500">
              section {sectionIndex + 1}/{sections.length}
            </span>
          </div>
          {/* Frise des sections */}
          <ol className="m-0 hidden flex-1 items-center gap-1 p-0 lg:flex" aria-label="Progression dans le couloir">
            {sections.map((s, i) => (
              <li
                key={s.id}
                className={cn('h-1.5 flex-1 list-none rounded-full', i <= sectionIndex ? 'bg-primary' : 'bg-zinc-800')}
                aria-current={i === sectionIndex ? 'step' : undefined}
                title={s.periode}
              />
            ))}
          </ol>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-zinc-400 tabular-nums">
              {nbObtenues}/{oeuvres.length} cartes
            </span>
            <Jetons className="text-zinc-100" />
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setOeuvreOuverte(null);
                setTablette((t) => !t);
              }}
              aria-pressed={tablette}
              aria-keyshortcuts="T"
            >
              <TabletSmartphoneIcon /> Tablette
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="text-zinc-300 hover:bg-zinc-800 hover:text-white"
              onClick={actions.basculerSon}
              aria-pressed={son}
              aria-label={son ? 'Couper le son' : 'Activer le son'}
            >
              {son ? <Volume2Icon /> : <VolumeXIcon />}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-zinc-300 hover:bg-zinc-800 hover:text-white"
                  aria-label="Options"
                >
                  <SettingsIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuCheckboxItem checked={reduireEffets} onCheckedChange={actions.basculerEffets}>
                  <EyeOffIcon /> Réduire les effets
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={jury} onCheckedChange={actions.basculerJury}>
                  <GavelIcon /> Mode jury (jetons illimités)
                </DropdownMenuCheckboxItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={() => setConfirmer(true)}>
                  <RotateCcwIcon /> Recommencer
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Le couloir : remplacer Couloir2D par la scène 3D (mêmes props) */}
        <Couloir2D
          section={section}
          oeuvres={oeuvresDeSection(section.id)}
          cartes={cartes}
          reduireEffets={reduireEffets}
          onChoisirOeuvre={setOeuvreOuverte}
          onSuivante={() => changerSection(1)}
          onPrecedente={() => changerSection(-1)}
          estPremiere={sectionIndex === 0}
          estDerniere={sectionIndex === sections.length - 1}
        />

        <Mascotte className="fixed bottom-4 left-4 z-30" />
      </div>

      <VueOeuvre
        oeuvre={oeuvreOuverte}
        onFermer={() => setOeuvreOuverte(null)}
        onOuvrirTablette={() => {
          setOeuvreOuverte(null);
          setTablette(true);
        }}
      />
      <Tablette ouverte={tablette} onFermer={fermerTablette} />
      {transition && <Transition {...transition} reduire={reduireEffets} onFin={finTransition} />}

      <Dialog open={confirmer} onOpenChange={setConfirmer}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Recommencer la visite ?</DialogTitle>
            <DialogDescription>Vos cartes et vos jetons seront effacés. Cette action est définitive.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Annuler</Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                actions.recommencer();
                setConfirmer(false);
              }}
            >
              Recommencer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
