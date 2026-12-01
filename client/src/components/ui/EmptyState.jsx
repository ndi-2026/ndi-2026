// À afficher quand une liste est vide.
// <EmptyState titre="Aucun score" action={<Button>Jouer</Button>}>Lance une partie.</EmptyState>
export default function EmptyState({ titre, children, action }) {
  return (
    <div className="empty">
      <p className="empty-title">{titre}</p>
      {children && <p className="muted">{children}</p>}
      {action}
    </div>
  );
}
