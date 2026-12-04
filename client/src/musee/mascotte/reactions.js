// Réactions d'Unit-46 aux moments du jeu, pour le dessin (Robot vivant) : il salue quand on arrive à une table,
// sursaute au lancer. Simple diffusion : pas d'état, chaque Robot vivant écoute.
//   reagir('salut') · reagir('lance')
const abonnes = new Set();

export function reagir(type) {
  abonnes.forEach((f) => f(type));
}

export function onReaction(f) {
  abonnes.add(f);
  return () => abonnes.delete(f);
}
