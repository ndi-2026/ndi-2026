// En-tête de page commun : titre, sous-titre, et éventuellement des actions à droite.
// <PageHeader titre="Images" description="..." actions={<Button>...</Button>} />
export default function PageHeader({ titre, description, actions }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="grid gap-2">
        <h1 className="m-0 text-3xl font-bold tracking-tight sm:text-4xl">{titre}</h1>
        {description && <p className="max-w-2xl text-muted-foreground">{description}</p>}
      </div>
      {actions}
    </div>
  );
}
