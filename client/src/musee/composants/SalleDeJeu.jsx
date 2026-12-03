// Salle de jeu : le hall du musée, avant le couloir. La roue en grand, Unit-46 en croupier.
// On y passe à chaque arrivée dans /musee ; la tablette garde la même roue pour la suite de la visite.
import { Link } from 'react-router-dom';
import { oeuvres, useMusee } from '../store.js';
import Roue from './Roue.jsx';

export default function SalleDeJeu({ onEntrer }) {
  const cartes = useMusee((s) => s.cartes);
  return (
    <div className="theme-nuit flex min-h-svh flex-col">
      <header className="flex items-center justify-between px-6 py-4 font-mono text-xs tracking-widest uppercase">
        <Link to="/" className="text-current no-underline opacity-60 hover:underline">
          ← Quitter
        </Link>
        <span className="opacity-60">Hall · avant la salle I</span>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-6 pb-10 lg:grid-cols-[minmax(0,20rem)_1fr]">
        <div className="grid content-center gap-6">
          <p className="etiquette m-0 text-[var(--signal)]">Salle de jeu</p>
          <h1 className="titre-serif m-0 text-5xl leading-[0.95]">Avant d’entrer, tentez votre chance.</h1>
          <p className="m-0 leading-relaxed opacity-75">
            Chaque carte déverrouille la description d’une œuvre du couloir. Sans carte, les cartels restent illisibles.
            La maison offre un jeton par minute.
          </p>
          <p className="m-0 font-mono text-sm tabular-nums">
            {cartes.length}/{oeuvres.length} cartes en poche
          </p>
          <button
            type="button"
            onClick={onEntrer}
            className="justify-self-start bg-[#ebe7de] px-7 py-3.5 font-mono text-xs tracking-[0.2em] text-[#0f0f0e] uppercase hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ebe7de]"
          >
            Entrer dans le couloir →
          </button>
          <p className="m-0 text-xs opacity-50">
            La roue vous suit : touche T dans le couloir pour sortir la tablette.
          </p>
        </div>
        <Roue cote className="justify-self-center" />
      </main>
    </div>
  );
}
