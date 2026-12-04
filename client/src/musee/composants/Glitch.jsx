// Glitchs de l'interface : plus le joueur a de cartes, plus l'écran se dérègle (l'IA de 2046 perce sous le musée).
//
//   <Glitch niveau={cartes.length / oeuvres.length} actif={!reduire}>…</Glitch>
//   <TexteGlitch texte="Musée" niveau={…} actif={…} />   lettres qui se corrompent un instant
//
// Paliers (niveau 0 → 1) :
//   > 0     sursauts rares (contenu décalé, aberration rouge/cyan, déchirure horizontale), de plus en plus fréquents
//   > 0,2   aberration chromatique permanente et bande VHS qui descend
//   > 0,35  pluie de caractères façon Matrix derrière le contenu, de plus en plus dense
//   > 0,7   sursauts « forts » (couleurs qui basculent)
// Tout passe par transform, opacity et un canvas à 15 images/s ; rien quand « réduire les effets » est actif.
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const GLYPHES = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉ0123456789ΣΞΩ#%&<>░▒';
const auHasard = (min, max) => min + Math.random() * (max - min);
const glyphe = () => GLYPHES[Math.floor(Math.random() * GLYPHES.length)];

// Pluie Matrix : colonnes de glyphes verts qui tombent, le « 46 » en rouge de temps en temps.
function Pluie({ densite }) {
  const ref = useRef(null);
  const densiteRef = useRef(densite);
  densiteRef.current = densite;

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas.getContext('2d');
    const TAILLE = 14;
    let colonnes = [];
    const dimensionner = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      colonnes = Array.from({ length: Math.ceil(canvas.width / TAILLE) }, () => auHasard(-40, 0));
    };
    dimensionner();
    const ro = new ResizeObserver(dimensionner);
    ro.observe(canvas);

    let id;
    let derniere = 0;
    const boucle = (t) => {
      id = requestAnimationFrame(boucle);
      if (t - derniere < 66) return; // ~15 images/s
      derniere = t;
      // On efface petit à petit (traînées) sans peindre de fond : le canvas reste transparent.
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = 'rgba(0,0,0,0.14)';
      g.fillRect(0, 0, canvas.width, canvas.height);
      g.globalCompositeOperation = 'source-over';
      g.font = `${TAILLE}px "VT323", monospace`;
      const d = densiteRef.current;
      colonnes.forEach((y, i) => {
        if (y >= 0 && Math.random() < 0.35 + d * 0.6) {
          const rouge = Math.random() < 0.012;
          g.fillStyle = rouge ? '#ff3b4e' : Math.random() < 0.1 ? '#d8ffe0' : '#3dff7a';
          g.fillText(rouge ? '46' : glyphe(), i * TAILLE, y * TAILLE);
        }
        // Une colonne repart d'en haut au hasard ; moins de colonnes actives quand la densité est faible.
        colonnes[i] = y * TAILLE > canvas.height && Math.random() > 0.96 ? auHasard(-30, 0) * (1.2 - d) : y + 1;
      });
    };
    id = requestAnimationFrame(boucle);
    return () => {
      cancelAnimationFrame(id);
      ro.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="glitch-pluie" style={{ opacity: Math.min(0.5, densite * 0.55) }} aria-hidden />;
}

export default function Glitch({ niveau = 0, actif = true, className, children }) {
  const ecran = useRef(null);
  const n = Math.max(0, Math.min(1, niveau));

  // Sursauts : data-glitch posé quelques centaines de ms, à intervalles de plus en plus courts.
  useEffect(() => {
    if (!actif || n <= 0) return;
    let id;
    const el = ecran.current;
    const prochain = () => {
      const attente = auHasard(0.5, 1.5) * (14000 - 13000 * Math.pow(n, 0.7));
      id = setTimeout(sursaut, attente);
    };
    const sursaut = () => {
      const force = auHasard(0.4, 1) * (0.4 + n);
      el.style.setProperty('--gx', `${(Math.random() < 0.5 ? -1 : 1) * force * 10}px`);
      el.style.setProperty('--gskew', `${auHasard(-1, 1) * force * 4}deg`);
      el.style.setProperty('--gtop', `${auHasard(5, 85)}%`);
      el.style.setProperty('--ghaut', `${auHasard(2, 4 + n * 10)}%`);
      el.style.setProperty('--gdx', `${auHasard(-1, 1) * force * 30}px`);
      el.style.setProperty('--ghue', `${Math.round(auHasard(60, 300))}deg`);
      el.dataset.glitch = n > 0.7 && Math.random() < 0.35 ? 'fort' : '1';
      // Parfois un double sursaut, comme un signal qui décroche.
      const duree = auHasard(70, 140 + n * 220);
      id = setTimeout(() => {
        delete el.dataset.glitch;
        if (Math.random() < n * 0.5) id = setTimeout(sursaut, auHasard(40, 120));
        else prochain();
      }, duree);
    };
    prochain();
    return () => {
      clearTimeout(id);
      delete el.dataset.glitch;
    };
  }, [actif, n]);

  const aberration = actif && n > 0.2 ? (n - 0.2) / 0.8 : 0;
  const pluie = actif && n > 0.35 ? (n - 0.35) / 0.65 : 0;

  return (
    <div ref={ecran} className={cn('glitch-ecran', className)} style={{ '--g': aberration }}>
      {pluie > 0 && <Pluie densite={pluie} />}
      <div className="glitch-contenu flex h-full min-h-0 flex-col">{children}</div>
      {actif && n > 0 && <div className="glitch-dechirure" aria-hidden />}
      {aberration > 0 && <div className="glitch-bande" aria-hidden />}
    </div>
  );
}

// Un texte dont quelques lettres se corrompent un instant, d'autant plus souvent que le niveau monte.
// Le vrai texte reste lisible par les lecteurs d'écran.
export function TexteGlitch({ texte, niveau = 0, actif = true }) {
  const [affiche, setAffiche] = useState(texte);
  useEffect(() => {
    setAffiche(texte);
    if (!actif || niveau <= 0) return;
    let id;
    const prochain = () => {
      id = setTimeout(corrompre, auHasard(0.5, 1.5) * (9000 - 8000 * niveau));
    };
    const corrompre = () => {
      const lettres = [...texte];
      const k = 1 + Math.floor(niveau * 4);
      for (let i = 0; i < k; i++) {
        const j = Math.floor(Math.random() * lettres.length);
        if (lettres[j].trim()) lettres[j] = glyphe();
      }
      setAffiche(lettres.join(''));
      id = setTimeout(
        () => {
          setAffiche(texte);
          prochain();
        },
        auHasard(90, 220),
      );
    };
    prochain();
    return () => clearTimeout(id);
  }, [texte, niveau, actif]);

  return (
    <>
      <span className="sr-only">{texte}</span>
      <span aria-hidden>{affiche}</span>
    </>
  );
}
