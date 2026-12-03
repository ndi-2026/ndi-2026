// Couloir du musée en perspective CSS (pas de WebGL) : remplaçant de la scène React Three Fiber,
// avec la MÊME interface. Quand le couloir 3D est prêt, il prend ces props et remplace ce composant
// dans pages/Musee.jsx :
//
//   <Couloir3D section={...} oeuvres={[...]} cartes={[...]} reduireEffets={bool}
//              onChoisirOeuvre={(oeuvre) => …} onSuivante={() => …} onPrecedente={() => …}
//              estPremiere={bool} estDerniere={bool} />
//
// section.style (musee.json) pilote le rendu : resolution, filtreRetro, palette, eclairage, decor.
// Ici on l'imite avec des couleurs, des trames et des lumières ; la 3D l'utilisera pour la résolution
// de rendu, les shaders, etc.
import { useLayoutEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { sections } from '../store.js';
import Cadre from './Cadre.jsx';

// Dimensions de la « boîte » du couloir, en px avant mise à l'échelle.
const W = 1200;
const H = 680;
const D = 1600;
const CADRE_L = 250;
const CADRE_H = 188;

// Flèches : passer d'un tableau (ou de la porte) au suivant.
function naviguerAuClavier(e) {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
  const cibles = [...e.currentTarget.querySelectorAll('[data-cible]:not([disabled])')];
  const i = cibles.indexOf(document.activeElement);
  if (i === -1) return;
  e.preventDefault();
  const pas = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
  cibles[(i + pas + cibles.length) % cibles.length].focus({ preventScroll: true });
}

// Profondeur (0 = entrée, D = fond) du n-ième tableau d'un mur.
function profondeur(index, nombre) {
  if (nombre <= 1) return D * 0.42;
  return D * (0.16 + (0.62 * index) / (nombre - 1));
}

function Tableau({ oeuvre, obtenue, onClick, x, mur, couleurs }) {
  return (
    <div
      className="absolute"
      style={{ left: x - CADRE_L / 2, top: H * 0.42 - CADRE_H / 2, width: CADRE_L, height: CADRE_H }}
    >
      <button
        type="button"
        data-cible
        onClick={() => onClick(oeuvre, mur, x)}
        className="group pointer-events-auto block size-full border-[9px] bg-black p-0 shadow-[0_18px_30px_-12px_rgba(0,0,0,0.6)] transition-[outline-color] outline-4 outline-offset-4 outline-transparent hover:outline-white/70 focus-visible:outline-white"
        style={{ borderColor: '#2a221b' }}
        aria-label={`${oeuvre.titre}, ${oeuvre.annee}${obtenue ? '' : ', description verrouillée'}`}
      >
        <Cadre oeuvre={oeuvre} className="size-full" />
      </button>
      {/* Cartel à côté du tableau */}
      <div
        aria-hidden
        className="absolute top-full mt-4 w-40 px-2 py-1.5 font-mono text-[10px] leading-tight shadow-sm"
        style={{ [mur === 'gauche' ? 'left' : 'right']: 0, background: couleurs.cartel, color: '#161514' }}
      >
        <span className="block truncate font-medium">{oeuvre.titre}</span>
        <span className="flex justify-between opacity-70">
          <span>{oeuvre.annee}</span>
          <span>{obtenue ? 'déverrouillé' : '▮▮▮▮ verrouillé'}</span>
        </span>
      </div>
    </div>
  );
}

export default function Couloir2D({
  section,
  oeuvres,
  cartes,
  reduireEffets,
  onChoisirOeuvre,
  onSuivante,
  onPrecedente,
  estPremiere,
  estDerniere,
  focus, // { mur, x } : tableau vers lequel la « caméra » se tourne (ou null)
}) {
  const boite = useRef(null);
  const [echelle, setEchelle] = useState(1);
  const { style } = section;
  const [c1, c2, c3] = style.palette;
  const retro = reduireEffets ? 0 : style.filtreRetro;
  const dystopie = style.decor === 'dystopie';
  const suivante = sections[sections.findIndex((s) => s.id === section.id) + 1];

  useLayoutEffect(() => {
    const el = boite.current;
    const ajuster = () => setEchelle(Math.max(el.clientWidth / W, el.clientHeight / H));
    ajuster();
    const ro = new ResizeObserver(ajuster);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const gauche = oeuvres.filter((o) => o.mur === 'gauche');
  const droite = oeuvres.filter((o) => o.mur === 'droite');
  const couleurs = {
    mur: c2,
    sol: c3,
    plafond: `color-mix(in oklab, ${c3} 70%, black)`,
    cartel: '#f2efe8',
  };

  // Caméra : se tourne vers le tableau choisi (point and click).
  // Même liste de fonctions dans les deux états pour que la transition CSS s'anime proprement :
  // on avance jusqu'à la profondeur du tableau, on pivote, puis on recule un peu pour le cadrer.
  let camera = 'translateZ(0px) rotateY(0deg) translateZ(0px)';
  if (focus) {
    const z = focus.mur === 'gauche' ? focus.x : D - focus.x;
    camera = `translateZ(520px) rotateY(${focus.mur === 'gauche' ? -72 : 72}deg) translateZ(${z}px)`;
  }

  const mur = (cote) => ({
    position: 'absolute',
    top: 0,
    left: cote === 'gauche' ? 0 : W - D,
    width: D,
    height: H,
    transformOrigin: cote === 'gauche' ? 'left center' : 'right center',
    transform: `rotateY(${cote === 'gauche' ? 90 : -90}deg)`,
    background: `linear-gradient(${cote === 'gauche' ? 'to right' : 'to left'}, ${couleurs.mur} 0%, color-mix(in oklab, ${couleurs.mur} 55%, ${c3}) 100%)`,
  });

  return (
    <div
      ref={boite}
      onKeyDown={naviguerAuClavier}
      className="relative flex-1 overflow-hidden"
      style={{ background: couleurs.plafond }}
    >
      <div
        className="absolute top-1/2 left-1/2"
        style={{
          width: W,
          height: H,
          transform: `translate(-50%, -50%) scale(${echelle})`,
          perspective: '760px',
          perspectiveOrigin: '50% 46%',
          filter: retro
            ? `contrast(${1 + retro * 0.15}) saturate(${1 - retro * 0.25})`
            : dystopie
              ? 'saturate(0.75)'
              : 'none',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            transformStyle: 'preserve-3d',
            pointerEvents: 'none', // seuls les tableaux et la porte captent les clics (voir pointer-events-auto)
            transform: camera,
            transition: reduireEffets ? 'none' : 'transform 650ms cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          {/* Sol (dalles) */}
          <div
            aria-hidden
            style={{
              position: 'absolute',
              top: H,
              left: 0,
              width: W,
              height: D,
              transformOrigin: 'top center',
              transform: 'rotateX(-90deg)',
              backgroundColor: couleurs.sol,
              backgroundImage: `linear-gradient(90deg, rgba(0,0,0,0.25) 2px, transparent 2px), linear-gradient(rgba(0,0,0,0.25) 2px, transparent 2px)`,
              backgroundSize: `${120 - retro * 40}px ${120 - retro * 40}px`,
            }}
          />
          {/* Plafond + rampes lumineuses */}
          <div
            aria-hidden
            style={{
              position: 'absolute',
              top: -D,
              left: 0,
              width: W,
              height: D,
              transformOrigin: 'bottom center',
              transform: 'rotateX(90deg)',
              background: couleurs.plafond,
            }}
          >
            <div
              className="absolute inset-y-0 left-1/2 w-24 -translate-x-1/2"
              style={{
                background: dystopie
                  ? 'repeating-linear-gradient(transparent 0 140px, var(--signal) 140px 160px)'
                  : `repeating-linear-gradient(transparent 0 140px, ${style.eclairage === 'neon' ? '#bcd7ff' : '#fff6dc'} 140px 165px)`,
                opacity: dystopie ? 0.55 : 0.8,
              }}
            />
          </div>

          {/* Murs + tableaux */}
          <div style={mur('gauche')}>
            {gauche.map((o, i) => (
              <Tableau
                key={o.id}
                oeuvre={o}
                mur="gauche"
                x={profondeur(i, gauche.length)}
                obtenue={cartes.includes(o.id)}
                onClick={onChoisirOeuvre}
                couleurs={couleurs}
              />
            ))}
          </div>
          <div style={mur('droite')}>
            {droite.map((o, i) => (
              <Tableau
                key={o.id}
                oeuvre={o}
                mur="droite"
                x={D - profondeur(i, droite.length)}
                obtenue={cartes.includes(o.id)}
                onClick={onChoisirOeuvre}
                couleurs={couleurs}
              />
            ))}
          </div>

          {/* Mur du fond : texte de salle + porte */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-end"
            style={{ transform: `translateZ(${-D}px)`, background: `color-mix(in oklab, ${couleurs.mur} 50%, ${c3})` }}
          >
            <p
              className="absolute top-[9%] m-0 text-center font-serif text-[64px] leading-none"
              style={{ color: `color-mix(in oklab, ${c3} 80%, black)` }}
              aria-hidden
            >
              <span className="mb-3 block font-mono text-[22px] tracking-[0.3em] uppercase">
                Salle {section.numero} · {section.periode}
              </span>
              {section.nom}
            </p>
            <button
              type="button"
              data-cible
              onClick={onSuivante}
              className="group pointer-events-auto relative flex h-[62%] w-[26%] flex-col items-center justify-center gap-4 border-[14px] text-white outline-8 outline-offset-8 outline-transparent transition-[outline-color] hover:outline-white/70 focus-visible:outline-white"
              style={{
                borderColor: `color-mix(in oklab, ${c3} 70%, black)`,
                background: estDerniere
                  ? 'radial-gradient(ellipse at 50% 60%, #fff 0%, #ddd 30%, #999 100%)'
                  : 'linear-gradient(#0b0b0b, #1a1a1a)',
              }}
              aria-label={
                estDerniere ? 'Sortie du musée' : `Porte vers la salle ${suivante?.numero}, ${suivante?.periode}`
              }
            >
              <span
                className={cn('font-mono text-[26px] tracking-[0.25em] uppercase', estDerniere && 'text-[#161514]')}
              >
                {estDerniere ? 'Sortie' : suivante?.periode.replace('-', ' – ')}
              </span>
              <span className={cn('font-mono text-[18px] opacity-60', estDerniere && 'text-[#161514]')}>
                {estDerniere ? '→' : `Salle ${suivante?.numero} →`}
              </span>
              {dystopie && !reduireEffets && (
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-3"
                  style={{ background: 'var(--signal)', animation: 'pulse-signal 1.6s ease-in-out infinite' }}
                />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Lumière et effets d'époque (au-dessus de la scène, sans capter les clics) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: dystopie
            ? 'radial-gradient(ellipse at 50% 45%, transparent 30%, rgba(60,0,8,0.55) 100%)'
            : 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,0.45) 100%)',
        }}
      />
      {retro > 0 && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 mix-blend-multiply"
          style={{
            backgroundImage: 'repeating-linear-gradient(rgba(0,0,0,0.5) 0 1px, transparent 1px 3px)',
            opacity: retro * 0.35,
          }}
        />
      )}
      {dystopie && !reduireEffets && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: 'var(--signal)',
            mixBlendMode: 'overlay',
            animation: 'pulse-signal 3s ease-in-out infinite',
            opacity: 0.25,
          }}
        />
      )}

      {!estPremiere && (
        <button
          type="button"
          data-cible
          onClick={onPrecedente}
          className="absolute bottom-5 left-1/2 -translate-x-1/2 border border-white/30 bg-black/60 px-4 py-2 font-mono text-xs tracking-wider text-white uppercase backdrop-blur-sm hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-white"
        >
          ← Salle précédente
        </button>
      )}
    </div>
  );
}
