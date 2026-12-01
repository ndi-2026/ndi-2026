// Fenêtre modale basée sur <dialog> : Échap ferme, le focus reste dedans.
// const [ouvert, setOuvert] = useState(false);
// <Modal titre="Confirmer" ouvert={ouvert} onClose={() => setOuvert(false)}>...</Modal>
import { useEffect, useId, useRef } from 'react';
import Button from './Button.jsx';

export default function Modal({ titre, ouvert, onClose, children }) {
  const ref = useRef(null);
  const titreId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (ouvert && !dialog.open) dialog.showModal();
    if (!ouvert && dialog.open) dialog.close();
  }, [ouvert]);

  return (
    <dialog ref={ref} className="modal" aria-labelledby={titreId} onClose={onClose}>
      <h2 id={titreId}>{titre}</h2>
      {children}
      <div className="modal-actions">
        <Button variant="secondary" onClick={onClose}>Fermer</Button>
      </div>
    </dialog>
  );
}
