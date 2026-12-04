// Toutes les situations ont leurs répliques écrites : 5 humeurs (paliers de cartes), 3 tables, chaque moment.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import donnees from '../data/musee.json' with { type: 'json' };
import { PALIER_COMPLET, palierCartes } from '../regles.js';

const { croupierPaliers, guidePaliers } = donnees.mascotte.repliques;
const nonVide = (liste, ou) => assert.ok(Array.isArray(liste) && liste.length && liste.every((t) => t.trim()), ou);

test('palierCartes : 0 → 3 par quarts, 4 quand tout est obtenu', () => {
  const oeuvres = Array.from({ length: 34 }, (_, i) => ({ id: i + 1 }));
  const n = (k) => Array.from({ length: k }, (_, i) => i + 1);
  assert.equal(palierCartes([], oeuvres), 0);
  assert.equal(palierCartes(n(8), oeuvres), 0);
  assert.equal(palierCartes(n(9), oeuvres), 1);
  assert.equal(palierCartes(n(17), oeuvres), 2);
  assert.equal(palierCartes(n(26), oeuvres), 3);
  assert.equal(palierCartes(n(33), oeuvres), 3);
  assert.equal(palierCartes(n(34), oeuvres), PALIER_COMPLET);
  assert.equal(palierCartes([...n(33), 999], oeuvres), 3); // une carte inconnue ne compte pas
});

test('croupier : chaque humeur a ses répliques pour chaque moment et chaque table', () => {
  assert.equal(croupierPaliers.length, PALIER_COMPLET + 1);
  croupierPaliers.slice(0, PALIER_COMPLET).forEach((p, i) => {
    for (const moment of ['attente', 'lance', 'vide', 'jury']) nonVide(p[moment], `palier ${i} ${moment}`);
    for (const jeu of ['machine', 'blackjack'])
      for (const moment of ['attente', 'lance']) nonVide(p[jeu]?.[moment], `palier ${i} ${jeu} ${moment}`);
  });
  nonVide(croupierPaliers[PALIER_COMPLET].complet, 'collection complète');
});

test('guide : chaque humeur a une entrée de salle (avec la période) et un adieu', () => {
  assert.equal(guidePaliers.length, PALIER_COMPLET + 1);
  guidePaliers.forEach((p, i) => {
    nonVide(p.nouvelleSection, `guide ${i}`);
    nonVide(p.fin, `fin ${i}`);
    assert.ok(
      p.nouvelleSection.some((t) => t.includes('{periode}')),
      `guide ${i} : période citée`,
    );
  });
});
