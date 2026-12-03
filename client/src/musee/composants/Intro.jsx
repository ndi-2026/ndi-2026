// Accueil du jeu : Unit-46 se présente (répliques musee.json > mascotte.repliques.accueil),
// puis remet au visiteur son billet d'entrée avec les commandes.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useMachineAEcrire } from '../mascotte/Mascotte.jsx';
import Robot from '../mascotte/Robot.jsx';
import { mascotte, useMusee } from '../store.js';

const COMMANDES = [
  ['Clic / Entrée', 'regarder un tableau, passer une porte'],
  ['Tab / flèches', 'choisir un tableau ou la porte'],
  ['T', 'sortir ou ranger la tablette (roue, plan, chat avec Unit-46)'],
  ['Échap', 'revenir au couloir'],
];

export default function Intro({ onEntrer }) {
  const reduire = useMusee((s) => s.reduireEffets);
  const lignes = mascotte.repliques.accueil;
  const [etape, setEtape] = useState(0);
  const billet = etape >= lignes.length;
  const [texte, fini] = useMachineAEcrire(billet ? '' : lignes[etape], !reduire);
  const [numero] = useState(() => String(Math.floor(Math.random() * 1e6)).padStart(6, '0'));

  useEffect(() => {
    const touche = (e) => {
      if (e.key === 'Enter' && !billet && document.activeElement?.tagName !== 'BUTTON') setEtape((x) => x + 1);
    };
    window.addEventListener('keydown', touche);
    return () => window.removeEventListener('keydown', touche);
  }, [billet]);

  return (
    <div className="theme-nuit relative flex min-h-svh flex-col">
      <header className="flex items-center justify-between px-6 py-4 font-mono text-xs tracking-widest uppercase opacity-60">
        <Link to="/" className="text-current no-underline hover:underline">
          ← Quitter
        </Link>
        {!billet && (
          <button type="button" onClick={() => setEtape(lignes.length)} className="uppercase hover:underline">
            Passer l'introduction
          </button>
        )}
      </header>

      <main className="flex flex-1 items-center justify-center px-6 pb-16">
        {!billet ? (
          <div className="grid w-full max-w-2xl justify-items-center gap-10 text-center">
            <Robot className="w-28 text-[#ebe7de]" parle={!fini} anime={!reduire} />
            <div className="min-h-[7.5rem] w-full">
              <p className="etiquette m-0 mb-4 opacity-50">
                {mascotte.nom} · {etape + 1}/{lignes.length}
              </p>
              <p className="titre-serif m-0 text-2xl leading-snug text-balance sm:text-3xl" aria-live="polite">
                {texte}
                {!fini && <span className="ml-1 inline-block h-6 w-2 translate-y-1 bg-current" aria-hidden />}
              </p>
            </div>
            <button
              type="button"
              autoFocus
              onClick={() => setEtape((x) => x + 1)}
              className="border border-current/40 px-6 py-2.5 font-mono text-xs tracking-[0.2em] uppercase hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
            >
              {etape < lignes.length - 1 ? 'Suivant' : 'Prendre mon billet'}
            </button>
          </div>
        ) : (
          <div className={cn('w-full max-w-xl', !reduire && 'animate-in fade-in slide-in-from-bottom-4 duration-500')}>
            {/* Billet d'entrée */}
            <section
              aria-labelledby="titre-billet"
              className="relative grid bg-[#f2efe8] text-[#161514] shadow-2xl sm:grid-cols-[1fr_9rem]"
            >
              <div className="grid gap-5 p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="etiquette m-0 text-[#615c52]">Billet d'entrée</p>
                    <h1 id="titre-billet" className="titre-serif m-0 mt-1 text-3xl leading-tight">
                      Musée des réussites de l'Humanité
                    </h1>
                  </div>
                </div>
                <dl className="m-0 grid grid-cols-3 gap-3 border-y border-[#161514] py-3 font-mono text-xs">
                  <div>
                    <dt className="etiquette text-[#615c52]">Parcours</dt>
                    <dd className="m-0 mt-1">2006 → 2046</dd>
                  </div>
                  <div>
                    <dt className="etiquette text-[#615c52]">Tarif</dt>
                    <dd className="m-0 mt-1">Gratuit*</dd>
                  </div>
                  <div>
                    <dt className="etiquette text-[#615c52]">Validité</dt>
                    <dd className="m-0 mt-1">Illimitée</dd>
                  </div>
                </dl>
                <ul className="m-0 grid gap-1.5 p-0 text-sm">
                  {COMMANDES.map(([touche, action]) => (
                    <li key={touche} className="flex list-none gap-3">
                      <kbd className="w-28 shrink-0 font-mono text-xs leading-5 font-medium">{touche}</kbd>
                      <span className="text-[#3b3833]">{action}</span>
                    </li>
                  ))}
                </ul>
                <p className="m-0 font-mono text-[10px] text-[#615c52]">
                  * Le musée se rémunère autrement. Merci de votre compréhension.
                </p>
              </div>
              {/* Talon détachable */}
              <div className="flex flex-col items-center justify-between gap-4 border-t-2 border-dashed border-[#161514]/40 p-5 sm:border-t-0 sm:border-l-2">
                <p className="etiquette m-0 text-center text-[#615c52]">Visiteur</p>
                <p className="m-0 font-mono text-2xl tracking-widest sm:[writing-mode:vertical-rl]">N° {numero}</p>
                <p className="etiquette m-0 text-[#615c52]">Admis</p>
              </div>
            </section>
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                autoFocus
                onClick={onEntrer}
                className="bg-[#ebe7de] px-8 py-3.5 font-mono text-xs tracking-[0.2em] text-[#0f0f0e] uppercase hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ebe7de]"
              >
                Entrer dans le couloir →
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
