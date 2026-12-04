// Fichiers audio du musée (client/public/sons/). Préparés avec ffmpeg : volume aligné (−18 LUFS pour les musiques,
// les oiseaux plus bas), MP3 léger, pochettes retirées. Ajouter une musique : déposer le fichier puis l'indiquer ici.
// null : pas encore de fichier, le passage reste silencieux.

export const PISTES = {
  accueil: '/sons/musique/accueil.mp3', // écran titre, salle de jeu, intro et bilan
  casino: null, // musique propre à la salle de jeu, si on en ajoute une (sons/musique/casino.mp3) ; sinon l'accueil
  salle1: '/sons/musique/salle1.mp3',
  salle2: '/sons/musique/salle2.mp3',
  salle3: '/sons/musique/salle3.mp3',
  salle4: '/sons/musique/salle4.mp3',
  salle5: '/sons/musique/salle5.mp3',
  salle6: '/sons/musique/salle6.mp3',
  salle7: '/sons/musique/salle7.mp3',
  salle8: '/sons/musique/salle8.mp3',
};

// Volume propre d'une piste (1 par défaut) : l'accueil reste en fond, sous les menus et les jeux.
export const VOLUMES = { accueil: 0.45 };

export const AMBIANCES = {
  oiseaux: '/sons/ambiance/oiseaux.mp3',
};

export const ECHANTILLONS = {
  heehee: '/sons/effets/heehee.mp3',
};

// Musique de la salle (index dans sections) et ambiance par-dessus : la salle V (2026-2030) a ses oiseaux.
export const musiqueDeSalle = (index) => `salle${index + 1}`;
export const ambianceDeSalle = (index) => (index === 4 ? 'oiseaux' : null);
