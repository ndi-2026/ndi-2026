// À afficher quand une liste est vide.
// <EmptyState titre="Aucun score" action={<Button>Jouer</Button>}>Lance une partie.</EmptyState>
export default function EmptyState({ titre, children, action }) {
  return (
    <div className="grid justify-items-center gap-2 rounded-lg border border-dashed p-6 text-center">
      <p className="font-semibold">{titre}</p>
      {children && <p className="text-muted-foreground">{children}</p>}
      {action}
    </div>
  );
}
