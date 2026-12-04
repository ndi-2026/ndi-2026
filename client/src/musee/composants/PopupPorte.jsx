// Popup rétro (fenêtre système façon années 90) qui prévient, une seule fois, que la porte de la salle IX
// vient de s'ouvrir : le joueur a atteint le seuil de cartes (musee.json : roue.seuilMythique), et la carte
// mythique Fable Cronos est entrée dans la roue. Elle attend qu'aucune autre fenêtre ne soit ouverte (la carte
// gagnée s'affiche d'abord). Posée sur l'écran titre et dans le musée.
import { useEffect, useState } from 'react';
import { actions, nbCartes, oeuvreFinale, seuilFin, useMusee } from '../store.js';

export function porteOuverte(cartes) {
  return nbCartes(cartes) >= seuilFin || (!!oeuvreFinale && cartes.includes(oeuvreFinale.id));
}

export default function PopupPorte() {
  const cartes = useMusee((s) => s.cartes);
  const annoncee = useMusee((s) => s.porteAnnoncee);
  const tirageEnCours = useMusee((s) => s.enAttente != null);
  const [visible, setVisible] = useState(false);
  const aAnnoncer = porteOuverte(cartes) && !annoncee;

  // On attend que la carte gagnée (ou toute autre fenêtre) soit refermée.
  useEffect(() => {
    if (!aAnnoncer || visible) return;
    const id = setInterval(() => {
      if (tirageEnCours || document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
      setVisible(true);
    }, 400);
    return () => clearInterval(id);
  }, [aAnnoncer, visible, tirageEnCours]);

  if (!visible) return null;
  const fermer = () => {
    setVisible(false);
    actions.annoncerPorte();
  };
  return (
    <div className="popup-porte__voile" onKeyDown={(e) => e.key === 'Escape' && fermer()}>
      <div className="popup-porte" role="alertdialog" aria-labelledby="popup-porte-titre" aria-describedby="popup-porte-texte">
        <div className="popup-porte__barre">
          <span id="popup-porte-titre">SYSTÈME · FABLE OMEGA</span>
          <button type="button" className="popup-porte__x" onClick={fermer} aria-label="Fermer">
            ×
          </button>
        </div>
        <div className="popup-porte__corps">
          <svg viewBox="0 0 32 32" className="popup-porte__icone" aria-hidden>
            <path d="M16 2 31 29H1z" fill="#ffd400" stroke="#000" strokeWidth="1.5" />
            <path d="M15 11h2l-.4 10h-1.2zM15 23h2v2.4h-2z" fill="#000" />
          </svg>
          <div id="popup-porte-texte" className="popup-porte__texte">
            <p>
              <strong>Accès accordé : salle IX.</strong>
            </p>
            <p>
              Seuil atteint : {seuilFin} cartes. La porte au bout de la salle VIII est ouverte.
            </p>
            <p>Une carte mythique vient d’apparaître sur la roue.</p>
          </div>
        </div>
        <div className="popup-porte__actions">
          <button type="button" className="popup-porte__bouton" onClick={fermer} autoFocus>
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
