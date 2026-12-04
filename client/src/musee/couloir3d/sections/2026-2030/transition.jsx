// 2026–2030 : transition d'entrée « l'ascenseur de verre » (~2,5 s).
// Deux portes de verre dépoli aqua (les mêmes que la porte coulissante de la salle) se referment sur
// l'écran. Pendant la montée, des bandes de lumière défilent derrière le verre, floues de vitesse ;
// l'afficheur d'étage indique l'année qui défile. En bas, une ligne discrète : « Préférences appliquées
// automatiquement ✓ » (on n'a rien demandé). La cabine ralentit, les portes s'ouvrent sur le couloir.
// Contrat du moteur : changerSection() quand l'écran est couvert, puis terminer().
import { useEffect, useState } from 'react';
import './transition.css';

// Durées (ms), enchaînées.
const FERME = 320;      // les portes se ferment → changerSection()
const MONTEE = 1500;    // la cabine accélère puis ralentit, l'année défile
const OUVRE = 650;      // les portes s'ouvrent sur le couloir
const T_OUVRE = FERME + MONTEE;
const T_FIN = T_OUVRE + OUVRE;
const COURSE = 5200;    // px parcourus par les bandes de lumière pendant la montée
const PREFS = [850, 1900];

const doux = (k) => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
const borne = (k) => Math.max(0, Math.min(1, k));

function Battant({ cote, ouverture, defilement, flou }) {
  return (
    <div className={`asc-battant asc-${cote}`}
      style={{ transform: `translateX(${(cote === 'gauche' ? -1 : 1) * ouverture * 100}%)` }}>
      <div className="asc-lumieres" style={{ backgroundPositionY: `${defilement}px`, filter: `blur(${4 + flou * 6}px)` }} />
      <div className="asc-depoli" />
      <div className="asc-poignee" />
      <div className="asc-joint" />
    </div>
  );
}

export function Transition({ de, vers, changerSection, terminer }) {
  const [t, setT] = useState(0);

  useEffect(() => {
    let raf;
    let couvert = false;
    const t0 = performance.now();
    const pas = (maintenant) => {
      const e = maintenant - t0;
      if (!couvert && e >= FERME) { couvert = true; changerSection(); }
      setT(e);
      if (e < T_FIN) raf = requestAnimationFrame(pas);
      else terminer();
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [changerSection, terminer]);

  const monte = vers.debut >= de.debut;                        // en arrière, la cabine descend
  const kMontee = borne((t - FERME) / MONTEE);
  const vitesse = Math.sin(Math.PI * kMontee);                 // 0 → 1 → 0 : sert au flou de vitesse
  const defilement = (monte ? 1 : -1) * COURSE * doux(kMontee);
  const ouverture = t < FERME ? 1 - doux(t / FERME) : doux(borne((t - T_OUVRE) / OUVRE));
  const annee = Math.round(de.debut + (vers.debut - de.debut) * doux(borne((t - FERME) / (MONTEE * 0.85))));
  const afficheur = borne((t - FERME * 0.6) / 200) * (1 - borne((t - T_OUVRE) / 250));
  const prefs = borne((t - PREFS[0]) / 250) * (1 - borne((t - PREFS[1]) / 200));

  return (
    <div className="asc" aria-live="polite">
      <Battant cote="gauche" ouverture={ouverture} defilement={defilement} flou={vitesse} />
      <Battant cote="droite" ouverture={ouverture} defilement={defilement} flou={vitesse} />
      <div className="asc-afficheur" style={{ opacity: afficheur }} aria-label={`Année ${annee}`}>
        <span className="asc-fleche" style={{ opacity: 0.45 + 0.55 * vitesse }}>{monte ? '▲' : '▼'}</span>
        <span className="asc-annee">{annee}</span>
      </div>
      <div className="asc-prefs" style={{ opacity: prefs }}>Préférences appliquées automatiquement ✓</div>
    </div>
  );
}
