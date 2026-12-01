// Indicateur de chargement. <Loading /> ou <Loading texte="Envoi…" />
export default function Loading({ texte = 'Chargement…' }) {
  return (
    <p className="loading" role="status">
      <span className="spinner" aria-hidden="true" /> {texte}
    </p>
  );
}
