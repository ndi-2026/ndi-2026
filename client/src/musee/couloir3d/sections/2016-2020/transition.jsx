// 2016–2020 : transition d'entrée « fil qu'on scrolle ».
// Un téléphone monte à l'écran ; on fait défiler un fil de posts pendant que l'année défile
// dans la barre du haut. Le dernier post s'arrête au centre, puis « s'ouvre » : son image
// devient une fenêtre qui s'agrandit jusqu'au plein écran et révèle le couloir.
// Contrat du moteur : changerSection() quand l'écran est couvert, puis terminer().
import { useEffect, useMemo, useState } from 'react';
import './transition.css';

const FOND = '#d6b9c3';
// Images des posts : dégradés de la palette (aucun contenu de carte).
const IMAGES = [
  ['#f0c4cc', '#ec8f86'],
  ['#9ed8c6', '#f9e9ec'],
  ['#ff4f9a', '#f0c4cc'],
  ['#d4a95a', '#ec8f86'],
  ['#f9e9ec', '#ff4f9a'],
  ['#ec8f86', '#9ed8c6'],
];

// Durées (ms).
const ARRIVEE = 450;    // le téléphone monte, l'écran est couvert
const DEFILE = 1250;    // défilement du fil
const OUVERTURE = 700;  // le dernier post s'agrandit

function mesures() {
  const h = Math.min(window.innerHeight * 0.8, 660);
  const w = Math.min(h * 0.5, window.innerWidth * 0.8);
  const barre = w * 0.16;          // barre du haut (année)
  const entete = w * 0.15;         // avatar + pseudo
  const icones = w * 0.17;         // cœur, bulle, avion + likes
  const post = entete + w + icones;
  return { h, w, barre, entete, icones, post };
}

export function Transition({ de, vers, changerSection, terminer }) {
  const m = useMemo(mesures, []);
  // cache → arrivee → defile → ouverture
  const [phase, setPhase] = useState('cache');
  const [annee, setAnnee] = useState(de.debut);

  useEffect(() => {
    let raf;
    const minuteurs = [
      setTimeout(() => setPhase('arrivee'), 20),
      setTimeout(() => {
        changerSection();
        setPhase('defile');
        const t0 = performance.now();
        const pas = (t) => {
          const k = Math.min(1, (t - t0) / DEFILE);
          const doux = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
          setAnnee(Math.round(de.debut + (vers.debut - de.debut) * doux));
          if (k < 1) raf = requestAnimationFrame(pas);
        };
        raf = requestAnimationFrame(pas);
      }, ARRIVEE),
      setTimeout(() => setPhase('ouverture'), ARRIVEE + DEFILE + 120),
      setTimeout(terminer, ARRIVEE + DEFILE + 120 + OUVERTURE),
    ];
    return () => { minuteurs.forEach(clearTimeout); cancelAnimationFrame(raf); };
  }, [de, vers, changerSection, terminer]);

  const dernier = IMAGES.length - 1;
  // Décalage final : l'image du dernier post est centrée dans le téléphone (donc à l'écran).
  const fin = m.h / 2 - (m.barre + dernier * m.post + m.entete + m.w / 2);
  const decalage = phase === 'cache' || phase === 'arrivee' ? 0 : fin;
  const ouvert = phase === 'ouverture';

  return (
    <div className={`fil fil-${phase}`} style={{ background: ouvert ? 'transparent' : FOND }} aria-live="polite">
      {/* Fenêtre : un trou dont l'ombre géante couvre le reste de l'écran. */}
      {ouvert && (
        <div
          className="fil-fenetre"
          style={{ '--taille': `${m.w}px`, animationDuration: `${OUVERTURE}ms`, boxShadow: `0 0 0 300vmax ${FOND}` }}
        />
      )}
      <div className="fil-telephone" style={{ width: m.w, height: m.h }}>
        <div className="fil-barre" style={{ height: m.barre, fontSize: m.barre * 0.5 }}>
          <span className="fil-annee">{annee}</span>
          <span className="fil-icones-haut">♡ ➤</span>
        </div>
        <div
          className="fil-flux"
          style={{ top: m.barre, transform: `translateY(${decalage}px)`, transitionDuration: `${DEFILE}ms` }}
        >
          {IMAGES.map(([a, b], i) => (
            <div key={i} className="fil-post" style={{ height: m.post }}>
              <div className="fil-entete" style={{ height: m.entete }}>
                <span className="fil-avatar" style={{ width: m.entete * 0.62, height: m.entete * 0.62 }} />
                <span className="fil-traits"><i style={{ width: '42%' }} /><i style={{ width: '26%' }} /></span>
              </div>
              <div className="fil-image" style={{ height: m.w, background: `linear-gradient(135deg, ${a}, ${b})` }}>
                <span className="fil-rond" style={{ background: b }} />
              </div>
              <div className="fil-bas" style={{ height: m.icones, fontSize: m.icones * 0.36 }}>
                <span>♡ ◯ ➤</span>
                <i style={{ width: `${30 + ((i * 17) % 25)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
