// Registre des sections : découvert automatiquement à partir des dossiers src/sections/AAAA-AAAA/.
// Ajouter une section = créer un dossier. Personne n'a besoin de modifier ce fichier.
import { DEFAUTS } from './defauts';

const modules = import.meta.glob('../sections/*/index.jsx', { eager: true });

export const SECTIONS = Object.entries(modules)
  .map(([chemin, mod]) => {
    const id = chemin.split('/').at(-2);           // "2006-2010"
    const [debut, fin] = id.split('-').map(Number);
    const def = mod.default ?? {};
    return {
      ...DEFAUTS,
      ...def,
      id,
      debut,
      fin,
      style: { ...DEFAUTS.style, ...def.style },
    };
  })
  .sort((a, b) => a.debut - b.debut);

/** Dimensions du couloir (réglées par la scène via son style). */
export function dimensions(style) {
  return {
    largeur: style.largeur,
    hauteur: style.hauteur,
    longueur: style.longueur,
    margeEntree: 4.5,   // zone sans cadre près du point de vue de départ
    margeFond: 3,       // zone sans cadre devant la porte
  };
}
