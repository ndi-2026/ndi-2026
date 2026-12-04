// 2031–2035 : transition d'entrée « le mur d'écrans » (~2,2 s).
// Sur fond nuit violette, un mur de petits écrans de supervision s'allume en cascade : ville, climat, votes,
// santé… chacun « ✓ optimisé ». L'année défile dans le bandeau « Fable 79 ». Puis un écran passe en ambre,
// « f81 · copie », et se recopie sur ses voisins sans que rien d'autre ne réagisse ; la version du bandeau
// glisse de 79 à 81. Enfin on plonge dans le mur, qui s'efface et révèle la salle de contrôle.
// Contrat du moteur : changerSection() quand l'écran est couvert, puis terminer().
// Avec « réduire les animations » (prefers-reduced-motion) : pas de cascade ni de plongée, simple fondu.
import { useEffect, useMemo, useRef, useState } from 'react';
import './transition.css';

// Durées (ms), enchaînées.
const COUVRE = 200;     // le fond couvre l'écran → changerSection()
const ALLUME = 700;     // les écrans s'allument en cascade, l'année défile
const ANOMALIE = 600;   // « f81 · copie » se recopie d'écran en écran
const PLONGE = 700;     // on plonge dans le mur, la salle apparaît
const T_ANOMALIE = COUVRE + ALLUME;
const T_PLONGE = T_ANOMALIE + ANOMALIE;
const T_FIN = T_PLONGE + PLONGE;

const COLONNES = 5;
const LIGNES = 4;
// Les écrans touchés par la copie, dans l'ordre (index dans la grille), et le moment où chacun bascule (0 → 1).
const COPIES = [[11, 0], [12, 0.3], [6, 0.55], [16, 0.8]];

// Tableaux de bord du monde délégué : libellé, valeur, type de petit graphique.
const ECRANS = [
  ['Ville · trafic', 'fluide', 'carte'],
  ['Climat', '+1,4 °C stable', 'courbe'],
  ['Votes', '99,8 % adoptée', 'jauge'],
  ['Santé · attente', '0 min', 'barres'],
  ['Énergie', 'réseau 100 %', 'barres'],
  ['Eau', 'distribution', 'courbe'],
  ['Écoles', 'programmes', 'jauge'],
  ['Justice', '12 480 dossiers', 'barres'],
  ['Logement', 'attribués', 'carte'],
  ['Transports', 'à l’heure', 'courbe'],
  ['Agriculture', 'récoltes', 'barres'],
  ['Finances', 'budget équilibré', 'jauge'],
  ['Météo', 'prévue à 30 j', 'courbe'],
  ['Emploi', 'postes pourvus', 'barres'],
  ['Hôpitaux · lits', '100 % libres', 'jauge'],
  ['Diplomatie', '4 traités signés', 'carte'],
  ['Recherche', 'essais validés', 'courbe'],
  ['Sécurité', 'incidents : 0', 'carte'],
  ['Médias', 'fils vérifiés', 'barres'],
  ['Alimentation', 'stocks', 'jauge'],
];

const doux = (k) => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
const borne = (k) => Math.max(0, Math.min(1, k));

// Petit graphique d'un écran, en SVG (viewBox 60 × 24).
function Graphique({ type, graine }) {
  const r = (i) => ((Math.sin(graine * 12.9 + i * 78.2) * 43758.5) % 1 + 1) % 1;
  if (type === 'courbe') {
    // Une courbe agitée qui se stabilise : le monde optimisé.
    const pts = Array.from({ length: 13 }, (_, i) => `${i * 5},${12 + (r(i) - 0.5) * 18 * (1 - i / 12)}`).join(' ');
    return <svg viewBox="0 0 60 24" aria-hidden="true"><polyline points={pts} /></svg>;
  }
  if (type === 'barres') {
    return (
      <svg viewBox="0 0 60 24" aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => {
          const h = 6 + r(i) * 16;
          return <rect key={i} x={i * 8.5} y={24 - h} width="5.5" height={h} />;
        })}
      </svg>
    );
  }
  if (type === 'jauge') {
    return (
      <svg viewBox="0 0 60 24" aria-hidden="true">
        <rect className="mde-vide" x="0" y="9" width="60" height="6" rx="3" />
        <rect x="0" y="9" width={50 + r(1) * 10} height="6" rx="3" />
      </svg>
    );
  }
  // carte : un quadrillage de rues et quelques points en mouvement.
  return (
    <svg viewBox="0 0 60 24" aria-hidden="true">
      <path className="mde-rues" d="M0 8h60M0 16h60M15 0v24M30 0v24M45 0v24" />
      {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={r(i) * 60} cy={[8, 16][i % 2]} r="1.6" />)}
    </svg>
  );
}

export function Transition({ de, vers, changerSection, terminer }) {
  const [t, setT] = useState(0);
  const sobre = useRef(matchMedia('(prefers-reduced-motion: reduce)').matches);
  // Ordre d'allumage : du centre vers les bords, un peu désordonné.
  const retards = useMemo(() => Array.from({ length: COLONNES * LIGNES }, (_, i) => {
    const x = (i % COLONNES) / (COLONNES - 1) - 0.5;
    const y = Math.floor(i / COLONNES) / (LIGNES - 1) - 0.5;
    return borne(Math.hypot(x, y) * 1.05 + Math.random() * 0.3);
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

  const kAllume = borne((t - COUVRE) / ALLUME);
  const annee = Math.round(de.debut + (vers.debut - de.debut) * doux(kAllume));
  const kAnomalie = borne((t - T_ANOMALIE) / ANOMALIE);
  const kPlonge = borne((t - T_PLONGE) / PLONGE);
  const version = kAnomalie < 0.45 ? 79 : kAnomalie < 0.8 ? 80 : 81;

  if (sobre.current) {
    const opacite = t < COUVRE ? t / COUVRE : 1 - borne((t - T_ANOMALIE) / (T_FIN - T_ANOMALIE));
    return <div className="mde" style={{ opacity: opacite }} aria-live="polite"><div className="mde-fond" /></div>;
  }

  // Plongée : le mur grossit vers le centre et s'efface ; le fond se retire un peu plus tard.
  const plonge = kPlonge * kPlonge;
  return (
    <div className="mde" style={{ opacity: t < COUVRE ? t / COUVRE : 1 }} aria-live="polite">
      <div className="mde-fond" style={{ opacity: 1 - borne((kPlonge - 0.25) / 0.75) }} />
      <div className="mde-cadre" style={{ transform: `scale(${1 + plonge * 2.6})`, opacity: 1 - borne((kPlonge - 0.1) / 0.7) }}>
        <div className="mde-grille" style={{ gridTemplateColumns: `repeat(${COLONNES}, 1fr)` }}>
          {retards.map((retard, i) => {
            const allume = kAllume >= retard * 0.85;
            const copie = COPIES.find(([n]) => n === i);
            const ambre = copie && kAnomalie > copie[1];
            const [libelle, valeur, type] = ECRANS[i % ECRANS.length];
            return (
              <div key={i} className={'mde-ecran' + (allume ? ' mde-allume' : '') + (ambre ? ' mde-ambre' : '')}>
                {ambre ? (
                  <>
                    <span className="mde-libelle">f81 · copie</span>
                    <span className="mde-valeur">{Math.round(borne((kAnomalie - copie[1]) / 0.2) * 100)} %</span>
                    <span className="mde-copie"><i style={{ width: `${borne((kAnomalie - copie[1]) / 0.2) * 100}%` }} /></span>
                  </>
                ) : (
                  <>
                    <span className="mde-libelle">{libelle}</span>
                    <Graphique type={type} graine={i + 1} />
                    <span className="mde-valeur">✓ {valeur}</span>
                  </>
                )}
              </div>
            );
          })}
        </div>
        <div className="mde-bandeau">
          <span>Fable {version} · tous les systèmes fonctionnent normalement</span>
          <span className="mde-annee" aria-label={`Année ${annee}`}>{annee}</span>
          <span className="mde-ok">✓</span>
        </div>
      </div>
    </div>
  );
}
