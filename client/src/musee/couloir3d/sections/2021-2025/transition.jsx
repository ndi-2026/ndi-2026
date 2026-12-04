// 2021–2025 : transition d'entrée « le prompt » (~1,3 s).
// Écran blanc lavande, une barre de chat au centre : le prompt s'écrit tout seul, on « envoie »,
// une barre de génération avance pendant que l'année défile. Puis le fond lavande s'efface en fondu
// et laisse place au couloir, dont la génération en direct a déjà commencé (voir generation.jsx).
// Contrat du moteur : changerSection() quand l'écran est couvert, puis terminer().
import { useEffect, useState } from 'react';
import './transition.css';

// Durées (ms), enchaînées.
const COUVRE = 150;     // le fond lavande couvre l'écran → changerSection()
const FRAPPE = 450;     // le prompt se tape
const ENVOI = 80;       // le bouton d'envoi s'allume
const GENERE = 350;     // barre de génération + année qui défile
const FONDU = 300;      // le fond s'efface, le couloir apparaît
const T_FRAPPE = COUVRE;
const T_ENVOI = T_FRAPPE + FRAPPE;
const T_GENERE = T_ENVOI + ENVOI;
const T_FONDU = T_GENERE + GENERE;
const T_FIN = T_FONDU + FONDU;
// La génération du couloir démarre au début du fondu (en ms après changerSection) : quand le lavande
// se retire, la grille est déjà en train de se poser, il n'y a pas de blanc entre les deux.
export const DEPART_GENERATION = T_FONDU - COUVRE;

const doux = (k) => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
const borne = (k) => Math.max(0, Math.min(1, k));

export function Transition({ de, vers, changerSection, terminer }) {
  const [t, setT] = useState(0);
  const prompt = `Génère un musée des réussites de l'Humanité, ${vers.debut}–${vers.fin}`;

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

  const lettres = Math.round(prompt.length * borne((t - T_FRAPPE) / FRAPPE));
  const envoye = t >= T_ENVOI;
  const progres = doux(borne((t - T_GENERE) / GENERE));
  const annee = Math.round(de.debut + (vers.debut - de.debut) * progres);
  const enFondu = t >= T_FONDU;
  const kFondu = borne((t - T_FONDU) / FONDU);

  return (
    <div
      className="gen"
      style={{
        opacity: t < COUVRE ? t / COUVRE : 1,
        background: enFondu ? `rgba(241,240,247,${1 - doux(kFondu)})` : '#f1f0f7',
      }}
      aria-live="polite"
    >
      <div className="gen-boite" style={{ opacity: enFondu ? 0 : 1 }}>
        <div className="gen-annee" aria-label={`Année ${annee}`}>{annee}</div>
        <div className={'gen-chat' + (envoye ? ' gen-envoye' : '')}>
          <span className="gen-texte">
            {prompt.slice(0, lettres)}
            {!envoye && <i className="gen-curseur" />}
          </span>
          <span className="gen-envoi" aria-hidden="true">↑</span>
        </div>
        <div className="gen-statut" style={{ opacity: envoye ? 1 : 0 }}>
          <span>{progres < 1 ? `génération… ${Math.round(progres * 100)} %` : 'terminé ✓'}</span>
          <span className="gen-barre"><i style={{ width: `${progres * 100}%` }} /></span>
        </div>
      </div>
    </div>
  );
}
