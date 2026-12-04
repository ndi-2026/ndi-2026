// 2041–2046 : transition d'entrée « scan d'identification » (~2,2 s).
// Écran noir, un faisceau rouge balaie l'écran comme un scanner, un réticule cadre le joueur.
// Le système s'affiche ligne par ligne : « Spécimen humain détecté. Année d'origine : 2026. »
// pendant que l'année défile, puis « ACCÈS ACCORDÉ » tombe comme un tampon. Fondu vers le couloir.
// Contrat du moteur : changerSection() quand l'écran est couvert, puis terminer().
// Avec « réduire les animations » (prefers-reduced-motion) : pas de faisceau ni de tampon, simple fondu.
import { useEffect, useRef, useState } from 'react';
import './transition.css';

// Durées (ms), enchaînées.
const COUVRE = 200;   // le noir couvre l'écran → changerSection()
const SCAN = 900;     // le faisceau balaie l'écran, les lignes s'affichent, l'année défile
const ACCES = 500;    // « ACCÈS ACCORDÉ »
const REVELE = 600;   // fondu vers le couloir
const T_ACCES = COUVRE + SCAN;
const T_REVELE = T_ACCES + ACCES;
const T_FIN = T_REVELE + REVELE;

const ANNEE_ORIGINE = 2026; // le visiteur est un humain extrait de 2026 (lore : carte Cronos 2.0)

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

  const kScan = borne((t - COUVRE) / SCAN);
  const annee = Math.round(de.debut + (vers.debut - de.debut) * doux(kScan));
  const kRevele = borne((t - T_REVELE) / REVELE);
  const opacite = t < COUVRE ? t / COUVRE : 1 - kRevele;
  const lignes = [
    { seuil: 0.15, texte: 'Analyse biométrique…' },
    { seuil: 0.45, texte: 'Spécimen humain détecté.' },
    { seuil: 0.75, texte: `Année d'origine : ${ANNEE_ORIGINE}.` },
  ];
  const acces = t >= T_ACCES;

  return (
    <div className="scn" style={{ opacity: opacite }} aria-live="polite">
      {!sobre.current && (
        <>
          {/* Faisceau rouge qui descend, puis remonte vite une fois l'analyse finie. */}
          <div className="scn-faisceau" style={{ top: `${(acces ? 1 - borne((t - T_ACCES) / 250) : kScan) * 100}%` }} />
          {/* Réticule de visée au centre. */}
          <div className={'scn-reticule' + (acces ? ' scn-verrouille' : '')}><i /><i /><i /><i /></div>
        </>
      )}

      <div className="scn-boite">
        <div className="scn-entete">FABLE Ω · CONTRÔLE D'ACCÈS · SECT-08</div>
        <div className="scn-annee" aria-label={`Année ${annee}`}>{annee}</div>
        <div className="scn-journal">
          {lignes.map(({ seuil, texte }) => (
            <div key={texte} style={{ opacity: kScan >= seuil ? 1 : 0 }}>&gt; {texte}</div>
          ))}
        </div>
        <div className={'scn-acces' + (acces ? ' scn-tamponne' : '')} style={{ opacity: acces ? 1 : 0 }}>
          ACCÈS ACCORDÉ
        </div>
      </div>
    </div>
  );
}
