// Placement des cartes : c'est la scène qui décide où elles vont, pas les cartes.
//
// Chaque scène peut avoir un src/sections/AAAA-AAAA/placement.json, découvert automatiquement :
//   { "2": [ { "mur": "gauche", "z": 0.5 }, { "mur": "droite", "z": 0.5 } ], "3": [...], "4": [...] }
// - mur : "gauche" | "droite"
// - z   : de 0 (début de la zone d'exposition, côté entrée) à 1 (fin, côté porte)
// Ou, pour poser une carte ailleurs que sur un mur (pupitre, socle…) :
//   { "mur": "libre", "position": [x, y, z], "rotation": [rx, ry, rz], "recul": 2.6 }
// - position : centre du cadre en mètres, repère du couloir (sol en y = 0, entrée vers +z)
// - rotation : angles d'Euler en radians (facultatif, défaut [0, 0, 0] : face à l'entrée)
// - recul    : distance de la caméra quand on clique sur la carte (facultatif, défaut 2.6)
// Une scène peut prévoir de 1 à 6 cartes. Sans placement.json, ou sans entrée pour ce nombre
// de cartes : dispositions par défaut ci-dessous.
// Les cartes sont rangées dans les emplacements par année, puis par id.

const fichiers = import.meta.glob('../sections/*/placement.json', { eager: true, import: 'default' });
const PLACEMENTS = Object.fromEntries(
  Object.entries(fichiers).map(([chemin, placement]) => [chemin.split('/').at(-2), placement]),
);

export const NOMBRE_MIN = 1;
export const NOMBRE_MAX = 6;

export const DISPOSITIONS_DEFAUT = {
  1: [{ mur: 'gauche', z: 0.4 }],
  2: [{ mur: 'gauche', z: 0.5 }, { mur: 'droite', z: 0.5 }],
  3: [{ mur: 'gauche', z: 0.2 }, { mur: 'droite', z: 0.5 }, { mur: 'gauche', z: 0.8 }],
  4: [
    { mur: 'gauche', z: 0.2 }, { mur: 'droite', z: 0.2 },
    { mur: 'gauche', z: 0.8 }, { mur: 'droite', z: 0.8 },
  ],
  5: [
    { mur: 'gauche', z: 0 }, { mur: 'droite', z: 0 },
    { mur: 'gauche', z: 0.5 }, { mur: 'droite', z: 0.5 },
    { mur: 'gauche', z: 1 },
  ],
  6: [
    { mur: 'gauche', z: 0 }, { mur: 'droite', z: 0 },
    { mur: 'gauche', z: 0.5 }, { mur: 'droite', z: 0.5 },
    { mur: 'gauche', z: 1 }, { mur: 'droite', z: 1 },
  ],
};

const MURS = ['gauche', 'droite'];

/** Hors des cas prévus (plus de 6 cartes) : alternance gauche / droite, répartie régulièrement. */
function dispositionAutomatique(n) {
  const parMur = Math.ceil(n / 2);
  return Array.from({ length: n }, (_, i) => ({
    mur: i % 2 ? 'droite' : 'gauche',
    z: parMur > 1 ? Math.floor(i / 2) / (parMur - 1) : 0.5,
  }));
}

const vecteur = (v) => Array.isArray(v) && v.length === 3 && v.every((x) => typeof x === 'number');

function emplacementValide(e) {
  if (e?.mur === 'libre') {
    return vecteur(e.position) && (e.rotation === undefined || vecteur(e.rotation))
      && (e.recul === undefined || (typeof e.recul === 'number' && e.recul > 0));
  }
  return MURS.includes(e?.mur) && typeof e.z === 'number' && e.z >= 0 && e.z <= 1;
}

function dispositionValide(dispo, n) {
  return Array.isArray(dispo) && dispo.length === n && dispo.every(emplacementValide);
}

/**
 * Associe chaque carte de la section à un emplacement.
 * Renvoie [{ carte, mur, z }] (ou [{ carte, mur: 'libre', position, rotation, recul }]) ;
 * ne lève jamais d'erreur (avertissement en console si besoin).
 */
export function placerCartes(sectionId, cartes) {
  const triees = [...cartes].sort((a, b) =>
    (a.annee ?? 0) - (b.annee ?? 0) || String(a.id).localeCompare(String(b.id), undefined, { numeric: true }));
  const n = triees.length;
  if (n === 0) return [];

  const propre = PLACEMENTS[sectionId]?.[n];
  let dispo;
  if (propre !== undefined && dispositionValide(propre, n)) {
    dispo = propre;
  } else {
    if (propre !== undefined) {
      console.warn(`[placement] ${sectionId}/placement.json : entrée « ${n} » invalide, disposition par défaut utilisée`, propre);
    }
    dispo = DISPOSITIONS_DEFAUT[n];
  }
  if (!dispo) {
    console.warn(`[placement] ${sectionId} : ${n} cartes (prévu : ${NOMBRE_MIN} à ${NOMBRE_MAX}), disposition automatique utilisée`);
    dispo = dispositionAutomatique(n);
  }
  return triees.map((carte, i) => {
    const e = dispo[i];
    if (e.mur === 'libre') {
      return { carte, mur: 'libre', position: e.position, rotation: e.rotation ?? [0, 0, 0], recul: e.recul ?? 2.6 };
    }
    return { carte, mur: e.mur, z: e.z };
  });
}
