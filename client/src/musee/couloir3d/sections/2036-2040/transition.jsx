// 2036–2040 : transition d'entrée « la coupure » (~2 s), en écho à « la passation » de 2031.
// On retrouve la fenêtre système, mais c'est une alerte : « Supervision humaine requise — aucun
// opérateur connecté ». Personne ne répond : pas de curseur cette fois. Le compte à rebours s'écoule
// pendant que l'année défile, puis « délai dépassé · poursuite automatique ».
// Coupure de courant : l'écran s'éteint d'un coup, puis le jour revient en fondu sur la salle en ruine.
// Contrat du moteur : changerSection() quand l'écran est couvert, puis terminer().
// Avec « réduire les animations » (prefers-reduced-motion) : pas de coupure brutale, simple fondu.
import { useEffect, useRef, useState } from 'react';
import './transition.css';

// Durées (ms), enchaînées.
const COUVRE = 200;     // le fond couvre l'écran → changerSection()
const ALERTE = 1000;    // l'alerte attend une réponse ; l'année défile
const DELAI = 250;      // « délai dépassé · poursuite automatique »
const COUPURE = 220;    // noir complet
const JOUR = 600;       // le jour revient, la salle apparaît
const T_DELAI = COUVRE + ALERTE;
const T_COUPURE = T_DELAI + DELAI;
const T_JOUR = T_COUPURE + COUPURE;
const T_FIN = T_JOUR + JOUR;

const doux = (k) => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
const borne = (k) => Math.max(0, Math.min(1, k));

export function Transition({ de, vers, changerSection, terminer }) {
  const [t, setT] = useState(0);
  const sobre = useRef(matchMedia('(prefers-reduced-motion: reduce)').matches);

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

  const kAlerte = borne((t - COUVRE) / ALERTE);
  const annee = Math.round(de.debut + (vers.debut - de.debut) * doux(kAlerte));
  const restant = Math.max(0, Math.ceil(3 * (1 - kAlerte)));
  const depasse = t >= T_DELAI;
  const coupe = t >= T_COUPURE;
  const kJour = borne((t - T_JOUR) / JOUR);

  // Fond : nuit pendant l'alerte, noir à la coupure, puis le jour (blanc froid) qui s'efface sur la scène.
  let fond;
  if (sobre.current) fond = `rgba(23,15,31,${t < T_COUPURE ? 1 : 1 - borne((t - T_COUPURE) / (T_FIN - T_COUPURE))})`;
  else if (!coupe) fond = '#170f1f';
  else if (t < T_JOUR) fond = '#000';
  else fond = `rgba(223,230,238,${0.55 * (1 - kJour)})`; // éblouissement bref, puis la ruine

  return (
    <div className="cou" style={{ opacity: t < COUVRE ? t / COUVRE : 1, background: fond }} aria-live="polite">
      <div className="cou-boite" style={{ opacity: coupe ? 0 : 1 }}>
        <div className="cou-annee" aria-label={`Année ${annee}`}>{annee}</div>
        <div className="cou-fenetre" role="alertdialog" aria-label="Alerte système">
          <div className="cou-titre"><span className="cou-pastille" /> Fable · alerte système</div>
          <p className="cou-message">
            Supervision humaine requise.<br />
            <b>Aucun opérateur connecté.</b>
          </p>
          <div className="cou-pied">
            <span className={'cou-attente' + (depasse ? ' cou-depasse' : '')}>
              {depasse ? 'délai dépassé · poursuite automatique' : `réponse attendue… ${restant}`}
            </span>
            <span className="cou-bouton">Confirmer</span>
          </div>
        </div>
      </div>
    </div>
  );
}
