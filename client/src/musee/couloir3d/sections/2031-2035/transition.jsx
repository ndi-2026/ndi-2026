// 2031–2035 : transition d'entrée « la passation » (~2 s).
// Écran nuit violette, une fenêtre d'autorisation : « Déléguer la gestion de 2031–2035 à Fable 79 ? ».
// Un curseur va seul sur « Accepter » et clique ; le transfert avance pendant que l'année défile.
// Puis l'écran se découpe en dalles qui s'éteignent une à une, comme un mur d'écrans qui bascule,
// et révèle la salle de contrôle.
// Contrat du moteur : changerSection() quand l'écran est couvert, puis terminer().
// Avec « réduire les animations » (prefers-reduced-motion) : pas de curseur ni de dalles, simple fondu.
import { useEffect, useMemo, useRef, useState } from 'react';
import './transition.css';

// Durées (ms), enchaînées.
const COUVRE = 200;     // le fond couvre l'écran → changerSection()
const CURSEUR = 650;    // le curseur rejoint « Accepter »
const TRANSFERT = 600;  // barre de transfert + année qui défile
const REVELE = 550;     // les dalles s'éteignent
const T_CLIC = COUVRE + CURSEUR;
const T_REVELE = T_CLIC + TRANSFERT;
const T_FIN = T_REVELE + REVELE;

const COLONNES = 10;
const LIGNES = 6;

const doux = (k) => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
const borne = (k) => Math.max(0, Math.min(1, k));

export function Transition({ de, vers, changerSection, terminer }) {
  const [t, setT] = useState(0);
  const sobre = useRef(matchMedia('(prefers-reduced-motion: reduce)').matches);
  // Ordre d'extinction des dalles : tiré une fois, un peu désordonné mais du centre vers les bords.
  const retards = useMemo(() => Array.from({ length: COLONNES * LIGNES }, (_, i) => {
    const x = (i % COLONNES) / (COLONNES - 1) - 0.5;
    const y = Math.floor(i / COLONNES) / (LIGNES - 1) - 0.5;
    return borne(Math.hypot(x, y) * 1.1 + Math.random() * 0.35);
  }), []);

  useEffect(() => {
    let raf;
    let couvert = false;
    const t0 = performance.now();
    const pas = (maintenant) => {
      const e = maintenant - t0;
      if (!couvert && e >= COUVRE) { couvert = true; changerSection(); }
      setT(e);
      if (e < T_FIN) raf = requestAnimationFrame(pas);
      else terminer();
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [changerSection, terminer]);

  const accepte = t >= T_CLIC;
  const progres = doux(borne((t - T_CLIC) / TRANSFERT));
  const annee = Math.round(de.debut + (vers.debut - de.debut) * progres);
  const kRevele = borne((t - T_REVELE) / REVELE);
  const kCurseur = doux(borne((t - COUVRE) / CURSEUR));

  return (
    <div className="pas" style={{ opacity: t < COUVRE ? t / COUVRE : 1 }} aria-live="polite">
      {/* Fond : un seul aplat (mode sobre) ou une grille de dalles qui s'éteignent une à une. */}
      {sobre.current ? (
        <div className="pas-fond" style={{ opacity: 1 - kRevele }} />
      ) : (
        <div className="pas-dalles" style={{ gridTemplateColumns: `repeat(${COLONNES}, 1fr)` }}>
          {retards.map((r, i) => (
            <i key={i} style={{ opacity: 1 - borne((kRevele - r * 0.6) / 0.4) }} />
          ))}
        </div>
      )}

      <div className="pas-boite" style={{ opacity: t >= T_REVELE ? 0 : 1 }}>
        <div className="pas-annee" aria-label={`Année ${annee}`}>{annee}</div>
        <div className="pas-fenetre" role="dialog" aria-label="Demande d'autorisation">
          <div className="pas-titre">Fable 79 · demande d'autorisation</div>
          <p className="pas-question">
            Déléguer la gestion de <b>{vers.debut}–{vers.fin}</b> à Fable 79 ?
          </p>
          <div className="pas-boutons">
            <span className="pas-bouton">Refuser</span>
            <span className={'pas-bouton pas-accepter' + (accepte ? ' pas-ok' : '')}>
              {accepte ? '✓ Accepté' : 'Accepter'}
            </span>
          </div>
          <div className="pas-statut" style={{ opacity: accepte ? 1 : 0 }}>
            <span>{progres < 1 ? `transfert des décisions… ${Math.round(progres * 100)} %` : 'délégation active ✓'}</span>
            <span className="pas-barre"><i style={{ width: `${progres * 100}%` }} /></span>
          </div>
          {/* Le curseur, qui part du bas à gauche et rejoint « Accepter » tout seul. */}
          {!sobre.current && !accepte && (
            <svg className="pas-curseur" viewBox="0 0 16 24" aria-hidden="true"
              style={{ left: `${8 + 64 * kCurseur}%`, top: `${118 - 46 * kCurseur}%` }}>
              <path d="M1 1 L1 19 L5.5 14.5 L8.5 22 L11.5 20.8 L8.6 13.6 L14.5 13.6 Z" />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}
