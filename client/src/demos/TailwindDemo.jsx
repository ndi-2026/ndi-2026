// Tailwind : des classes directement dans className. Couleurs du thème (suivent le mode sombre) :
// bg-primary, text-primary-foreground, bg-card, bg-muted, text-muted-foreground, border-border,
// text-success, text-destructive...
export default function TailwindDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border bg-muted p-4">
      <span className="rounded-full bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground">Badge</span>
      <span className="font-semibold text-success">Réussi</span>
      <span className="font-semibold text-destructive">Raté</span>
      <div className="size-8 animate-pulse rounded-md bg-primary/30" />
      <span className="text-sm text-muted-foreground sm:text-base">Texte qui grandit sur grand écran</span>
    </div>
  );
}
