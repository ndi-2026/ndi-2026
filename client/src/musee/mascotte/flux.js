// Affichage « au fil des tokens » : les répliques écrites de Unit-46 apparaissent morceau par morceau,
// comme une réponse de LLM qui arrive en flux (les vraies réponses du LLM, elles, arrivent déjà ainsi).
import { useEffect, useState } from 'react';

// Découpe à la manière d'un tokenizer : mots avec leur espace, les mots longs en morceaux de 2 à 5 lettres.
export function tokens(texte) {
  const liste = [];
  for (const mot of texte.match(/\s*\S+\s*/g) ?? []) {
    if (mot.trim().length <= 6) {
      liste.push(mot);
      continue;
    }
    let reste = mot;
    while (reste.length) {
      const n = 2 + ((reste.length * 7 + liste.length * 3) % 4); // varié mais stable d'un rendu à l'autre
      liste.push(reste.slice(0, n));
      reste = reste.slice(n);
    }
  }
  return liste;
}

// Messages déjà « streamés » une fois (par leur date) : on ne les rejoue pas en rouvrant le chat.
const dejaAffiches = new Set();
export const marquerAffiche = (date) => dejaAffiches.add(date);
export const doitStreamer = (date) => !dejaAffiches.has(date) && Date.now() - date < 15000;

// Renvoie [texteVisible, fini]. actif = false : tout le texte d'un coup (« réduire les effets »).
export function useFlux(texte, actif = true, onFini) {
  const [n, setN] = useState(actif ? 0 : Infinity);
  useEffect(() => {
    if (!actif) {
      setN(Infinity);
      return;
    }
    const morceaux = tokens(texte);
    let i = 0;
    let id;
    setN(0);
    const suivant = () => {
      i += 1;
      setN(i);
      if (i >= morceaux.length) return onFini?.();
      // 30 à 90 ms par token, avec une petite pause après la ponctuation.
      const pause = /[.,;:!?…]\s*$/.test(morceaux[i - 1]) ? 180 : 0;
      id = setTimeout(suivant, 30 + Math.random() * 60 + pause);
    };
    id = setTimeout(suivant, 250); // le temps que « le modèle réfléchisse »
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texte, actif]);
  const morceaux = tokens(texte);
  return [morceaux.slice(0, n).join(''), n >= morceaux.length];
}
