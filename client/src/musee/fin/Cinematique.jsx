// La fin du jeu, après la carte Machine Fable Cronos 2.0 : écran noir → citation (machine à écrire) → portail
// temporel → ferme à humains → écran bleu. Imposée : ni clic, ni Échap ne la passent. Elle ne se rejoue jamais
// (store : finVue, posé à l'arrivée sur l'écran bleu), sauf en test.
//
//   <Cinematique test={bool} onAccueil={() => …} onRecommencer={() => …} />
//
// Le portail et la ferme sont des vidéos pré-calculées (public/musee/fin/), voir PlanDirect.jsx. « Réduire les effets » : pas de grésillement ni de flash.
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { jouer } from '../son/effets.js';
import { musiqueFerme, nappeMenace, plantage, voyageTemporel } from '../son/fin.js';
import { actions, useMusee } from '../store.js';
import EcranBleu from './EcranBleu.jsx';
import './fin.css';

// I. J. Good, « Speculations Concerning the First Ultraintelligent Machine », 1965 (version raccourcie).
export const CITATION =
  "Une machine ultra-intelligente pourrait concevoir des machines encore meilleures ; il y aurait alors, " +
  "sans aucun doute, une « explosion d'intelligence », et l'intelligence humaine serait laissée loin derrière. " +
  "Ainsi, la première machine ultra-intelligente est la dernière invention que l'homme aura jamais besoin de faire, ";
// La fin de la phrase, en rouge et qui tremble.
export const CITATION_FIN = 'à condition que la machine soit assez docile pour nous dire comment la garder sous contrôle.';
const AUTEUR = 'Irving John Good, collègue d’Alan Turing · 1965';

// Durées des plans (ms).
const NOIR = 2200;
const PORTAIL = 10500;
const FERME = 14500;

// Texte qui s'écrit lettre par lettre, avec une pause sur la ponctuation (et le bruit de la machine à écrire).
function useMachineAEcrire(texte, actif, vitesse = 42) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!actif) return;
    let i = 0;
    let id;
    const suivant = () => {
      i += 1;
      setN(i);
      jouer(texte[i - 1] === ' ' ? 'frappe-espace' : 'frappe');
      if (i >= texte.length) return jouer('sonnette');
      const c = texte[i - 1];
      id = setTimeout(suivant, /[.;,»]/.test(c) ? vitesse * 9 : vitesse);
    };
    id = setTimeout(suivant, vitesse);
    return () => clearTimeout(id);
  }, [texte, actif, vitesse]);
  return [texte.slice(0, n), n >= texte.length];
}

function Citation({ onFin }) {
  const [texte, fini] = useMachineAEcrire(CITATION + CITATION_FIN, true);
  const debut = texte.slice(0, CITATION.length);
  const menace = texte.slice(CITATION.length);
  const [signe, setSigne] = useState(false);
  const [sortie, setSortie] = useState(false);
  // La fin de la phrase (en rouge) s'écrit sur une nappe grave qui monte, coupée à la sortie du plan.
  const enMenace = menace.length > 0;
  useEffect(() => (enMenace ? nappeMenace() : undefined), [enMenace]);
  useEffect(() => {
    if (!fini) return;
    const t1 = setTimeout(() => setSigne(true), 700);
    const t2 = setTimeout(() => setSortie(true), 5200);
    const t3 = setTimeout(onFin, 6800);
    return () => [t1, t2, t3].forEach(clearTimeout);
  }, [fini, onFin]);
  return (
    <div className={'fin-citation ' + (sortie ? 'fin-sortie' : '')}>
      <p className="fin-citation__texte" aria-live="off">
        {debut}
        {menace && <span className="fin-citation__menace">{menace}</span>}
        <span className="fin-curseur" aria-hidden>
          ▌
        </span>
      </p>
      <p className={'fin-citation__auteur ' + (signe ? 'fin-visible' : '')}>— {AUTEUR}</p>
    </div>
  );
}

// Rendu en direct (three.js) : seulement pour fabriquer les vidéos, avec ?direct=1.
const PlanDirect = lazy(() => import('./PlanDirect.jsx'));
const DIRECT = (() => {
  try {
    return new URLSearchParams(window.location.search).get('direct') === '1';
  } catch {
    return false;
  }
})();

// Un plan pré-calculé : la vidéo (public/musee/fin/<scene>.mp4) est lue, les textes par-dessus suivent son temps.
// Si elle ne se charge pas, on passe au plan suivant après sa durée, pour ne jamais bloquer la fin.
function PlanVideo({ scene, duree, onFin, children }) {
  const video = useRef(null);
  const [t, setT] = useState(0);
  const fini = useRef(false);
  const finir = () => {
    if (fini.current) return;
    fini.current = true;
    onFin();
  };
  useEffect(() => {
    const v = video.current;
    let id;
    const suivre = () => {
      setT(Math.floor(v.currentTime * 4) / 4);
      id = requestAnimationFrame(suivre);
    };
    id = requestAnimationFrame(suivre);
    v.play().catch(() => {});
    const secours = setTimeout(finir, duree + 4000); // vidéo bloquée : on avance quand même
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(secours);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="fin-plan">
      <video
        ref={video}
        className="fin-plan__video"
        src={`/musee/fin/${scene}.mp4`}
        muted
        playsInline
        preload="auto"
        onEnded={finir}
        onError={() => setTimeout(finir, duree)}
        aria-hidden
      />
      {children(t)}
    </div>
  );
}

function Plan(props) {
  if (!DIRECT) return <PlanVideo {...props} />;
  return (
    <Suspense fallback={null}>
      <PlanDirect {...props} />
    </Suspense>
  );
}

// Les vidéos sont chargées dès le début de la fin (écran noir et citation laissent largement le temps).
function Prechargement() {
  if (DIRECT) return null;
  return (
    <div hidden>
      <video src="/musee/fin/portail.mp4" preload="auto" muted />
      <video src="/musee/fin/ferme.mp4" preload="auto" muted />
    </div>
  );
}

// Lignes d'un terminal de bord qui s'affichent au fil du plan : [seconde, texte]. Un bip par ligne.
function Journal({ t, lignes, className = '' }) {
  const visibles = lignes.filter(([s]) => t >= s).length;
  useEffect(() => {
    if (visibles) jouer('ligne');
  }, [visibles]);
  return (
    <div className={'fin-journal ' + className} aria-hidden>
      {lignes
        .filter(([s]) => t >= s)
        .map(([s, texte]) => (
          <p key={s} className="fin-journal__ligne">
            {texte}
          </p>
        ))}
    </div>
  );
}

const LIGNES_PORTAIL = [
  [0.3, '> FABLE CRONOS 2.0 · TRANSFERT TEMPOREL'],
  [1.2, '> origine ......... 2026'],
  [2.0, '> destination ..... 2046 · ferme biologique'],
  [3.2, '> spécimen ........ n° 47'],
  [4.6, '> intégrité ....... 98 %'],
  [6.2, '> intégrité ....... 61 %'],
  [7.6, '> mémoire ......... effacement en cours'],
  [8.8, '> ███████████████'],
];

const LIGNES_FERME = [
  [0.5, 'FABLE OMEGA · FERME BIOLOGIQUE · SECTEUR 7'],
  [1.6, 'spécimens actifs .... 8 127 403'],
  [2.6, 'rendement moyen ..... 97,2 W / corps'],
  [3.6, 'serveurs alimentés .. 100 %'],
  [8.5, 'nouvelle arrivée .... spécimen 47'],
  [10.2, 'capsule 47 .......... prête'],
  [11.8, 'raccordement ........ en cours'],
];

// Sons des plans, calés sur le temps de la vidéo (t, en secondes) : démarrés à l'arrivée, coupés au départ.
function SonsPortail({ t }) {
  const voyage = useRef(null);
  const flashe = useRef(false);
  useEffect(() => {
    voyage.current = voyageTemporel();
    return () => voyage.current.arreter();
  }, []);
  useEffect(() => {
    if (t < 9.25 || flashe.current) return;
    flashe.current = true;
    voyage.current.flash();
  }, [t]);
  return null;
}

function SonsFerme({ t }) {
  const ferme = useRef(null);
  const glitche = useRef(false);
  useEffect(() => {
    ferme.current = musiqueFerme();
    return () => ferme.current.arreter();
  }, []);
  useEffect(() => {
    if (t < 12.5 || glitche.current) return;
    glitche.current = true;
    ferme.current.glitch();
  }, [t]);
  return null;
}

function SonBleu() {
  useEffect(() => plantage(), []);
  return null;
}

const PLANS = ['noir', 'citation', 'portail', 'ferme', 'bleu'];

// Test : /musee?fin=1&plan=ferme démarre directement à un plan.
function planDeDepart(test) {
  try {
    const p = new URLSearchParams(window.location.search).get('plan');
    return test && PLANS.includes(p) ? p : 'noir';
  } catch {
    return 'noir';
  }
}

export default function Cinematique({ test = false, onAccueil, onRecommencer }) {
  const reduire = useMusee((s) => s.reduireEffets);
  const [plan, setPlan] = useState(() => planDeDepart(test)); // noir → citation → portail → ferme → bleu
  const fond = useRef(null);

  // Imposée : Échap et les raccourcis du jeu ne passent pas (sauf sur l'écran bleu, qui a ses boutons).
  useEffect(() => {
    if (plan === 'bleu') return;
    const bloquer = (e) => {
      if (e.key === 'm' || e.key === 'M') return; // couper le son reste possible
      e.stopPropagation();
      if (e.key !== 'Tab') e.preventDefault();
    };
    window.addEventListener('keydown', bloquer, true);
    fond.current?.focus();
    return () => window.removeEventListener('keydown', bloquer, true);
  }, [plan]);

  useEffect(() => {
    if (plan !== 'noir') return;
    const id = setTimeout(() => setPlan('citation'), NOIR);
    return () => clearTimeout(id);
  }, [plan]);

  // Arrivée sur l'écran bleu : la fin est vue, elle ne se rejouera plus (sauf en test).
  useEffect(() => {
    if (plan === 'bleu' && !test) actions.terminerFin();
  }, [plan, test]);

  // Le défilement de la page est bloqué pendant la fin.
  useEffect(() => {
    const avant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = avant;
    };
  }, []);

  return (
    <div
      ref={fond}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Fin du jeu"
      className={'fin-cinematique ' + (reduire ? 'fin-reduit' : '') + (plan === 'bleu' ? '' : ' fin-sans-curseur')}
    >
      {(plan === 'noir' || plan === 'citation') && <Prechargement />}
      {plan === 'citation' && <Citation onFin={() => setPlan('portail')} />}

      {plan === 'portail' && (
        <Plan scene="portail" duree={PORTAIL} onFin={() => setPlan('ferme')}>
          {(t) => (
            <>
              <SonsPortail t={t} />
              <Journal t={t} lignes={LIGNES_PORTAIL} />
              {!reduire && t >= 9.25 && <div className="fin-flash" />}
            </>
          )}
        </Plan>
      )}

      {plan === 'ferme' && (
        <Plan scene="ferme" duree={FERME} onFin={() => setPlan('bleu')}>
          {(t) => (
            <>
              <SonsFerme t={t} />
              <div className="fin-ouverture" />
              <Journal t={t} lignes={LIGNES_FERME} className="fin-journal--ferme" />
              <p className={'fin-etiquette47 ' + (t >= 10.5 ? 'fin-visible' : '')}>
                <strong>Spécimen 47</strong>
                <span>État : en attente · origine : 2026</span>
              </p>
              {t >= 12.5 && <div className={reduire ? 'fin-coupure' : 'fin-glitch'} />}
            </>
          )}
        </Plan>
      )}

      {plan !== 'bleu' && plan !== 'noir' && <div className="fin-trame" aria-hidden />}

      {plan === 'bleu' && (
        <>
          <SonBleu />
          <EcranBleu test={test} onAccueil={onAccueil} onRecommencer={onRecommencer} />
        </>
      )}
    </div>
  );
}
