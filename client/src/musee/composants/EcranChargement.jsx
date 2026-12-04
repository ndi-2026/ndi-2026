// Écran de chargement du musée : noir, sobre, une ligne qui avance. Il couvre le chargement du code
// (page /musee puis moteur 3D) et la construction de la première salle, sans flash blanc.
// `etape` : 0 = code du musée, 1 = moteur 3D, 2 = salle construite (l'écran s'efface).
const LIBELLES = ['Ouverture des portes', 'Mise en lumière du couloir', 'Bonne visite'];

export default function EcranChargement({ etape = 0, salle }) {
  const fini = etape >= 2;
  return (
    <div
      className={
        'fixed inset-0 z-[70] flex flex-col items-center justify-center gap-6 bg-[#0c0c0b] text-[#ebe7de] transition-opacity duration-500 ' +
        (fini ? 'pointer-events-none opacity-0' : 'opacity-100')
      }
      role="status"
      aria-live="polite"
      aria-hidden={fini}
    >
      <p className="m-0 font-mono text-[11px] tracking-[0.3em] uppercase opacity-60">Musée 2046</p>
      {salle && <p className="titre-serif m-0 text-3xl">{salle}</p>}
      <div className="h-px w-48 overflow-hidden bg-white/15">
        <div
          className="h-full bg-[#ebe7de] transition-[width] duration-700 ease-out"
          style={{ width: `${[30, 75, 100][Math.min(etape, 2)]}%` }}
        />
      </div>
      <p className="m-0 font-mono text-xs tracking-[0.14em] uppercase opacity-70">{LIBELLES[Math.min(etape, 2)]}…</p>
    </div>
  );
}
