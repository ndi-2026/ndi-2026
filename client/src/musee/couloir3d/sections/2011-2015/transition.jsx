// Transition d'entrée 2011–2015 : « glisser pour déverrouiller » façon iOS 6.
// L'écran de verrouillage couvre la scène, l'année défile à la place de l'heure,
// le curseur glisse tout seul, puis les deux barres s'écartent comme au déverrouillage.
// Contrat du moteur : changerSection() quand l'écran est couvert, puis terminer() à la fin.
import { useEffect, useState } from 'react';
import './transition.css';

// Étapes, en ms depuis le début.
const T = {
  couverte: 400,  // écran couvert : on change de section, l'année défile
  glisse: 1350,   // le curseur glisse
  sortie: 1950,   // les barres s'écartent, l'écran s'efface
  fin: 2450,
};

export default function Transition({ de, vers, changerSection, terminer }) {
  const [phase, setPhase] = useState('cachee');
  const [annee, setAnnee] = useState(de.debut);

  useEffect(() => {
    let raf;
    const minuteurs = [
      setTimeout(() => setPhase('visible'), 20),
      setTimeout(() => {
        changerSection();
        const t0 = performance.now();
        const pas = (t) => {
          const k = Math.min(1, (t - t0) / 900);
          setAnnee(Math.round(de.debut + (vers.debut - de.debut) * k));
          if (k < 1) raf = requestAnimationFrame(pas);
        };
        raf = requestAnimationFrame(pas);
      }, T.couverte),
      setTimeout(() => setPhase('glisse'), T.glisse),
      setTimeout(() => setPhase('sortie'), T.sortie),
      setTimeout(terminer, T.fin),
    ];
    return () => { minuteurs.forEach(clearTimeout); cancelAnimationFrame(raf); };
  }, [de, vers, changerSection, terminer]);

  return (
    <div className={`t2011 t2011-${phase}`} aria-live="polite">
      <div className="t2011-haut">
        <span className="t2011-annee">{annee}</span>
        <span className="t2011-date">{vers.debut} – {vers.fin}</span>
      </div>
      <div className="t2011-bas">
        <div className="t2011-piste">
          <span className="t2011-texte">glisser pour déverrouiller</span>
          <span className="t2011-curseur" aria-hidden="true">➜</span>
        </div>
      </div>
    </div>
  );
}
