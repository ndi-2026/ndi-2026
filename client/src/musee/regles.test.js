import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  tirerRarete,
  raretesEnJeu,
  probabilitesEnJeu,
  tourDeRoue,
  recharger,
  secondesAvantJeton,
  croupierEnerve,
  mythiqueEnJeu,
  nbCollection,
} from './regles.js';

const P = { commune: 50, rare: 30, epique: 15, legendaire: 5 };
const O = [
  { id: 1, rarete: 'commune' },
  { id: 2, rarete: 'commune' },
  { id: 3, rarete: 'rare' },
  { id: 4, rarete: 'legendaire' },
];
const R = { jetonsMax: 10, rechargeSecondes: 60 };

test('tirerRarete suit les seuils', () => {
  assert.equal(tirerRarete(P, 0), 'commune');
  assert.equal(tirerRarete(P, 0.49), 'commune');
  assert.equal(tirerRarete(P, 0.5), 'rare');
  assert.equal(tirerRarete(P, 0.85), 'epique');
  assert.equal(tirerRarete(P, 0.99), 'legendaire');
});

test('une rareté absente n’est jamais tirée', () => {
  assert.equal(tirerRarete({ rare: 30, legendaire: 5 }, 0), 'rare');
  assert.equal(tirerRarete({ rare: 30, legendaire: 5 }, 0.99), 'legendaire');
  assert.equal(tirerRarete({}, 0.5), null);
});

test('une rareté au pool vide sort de la roue, les autres gardent leur probabilité', () => {
  assert.deepEqual(raretesEnJeu(O, []), ['commune', 'rare', 'legendaire']); // pas d’épique dans O
  assert.deepEqual(raretesEnJeu(O, [1, 2]), ['rare', 'legendaire']);
  assert.deepEqual(probabilitesEnJeu(O, [1, 2], P), { rare: 30, legendaire: 5 });
});

test('pas de doublon : une carte obtenue ne ressort jamais', () => {
  for (let i = 0; i < 100; i++) {
    const r = tourDeRoue(O, [1], P);
    assert.notEqual(r.oeuvre.id, 1);
    assert.equal(r.oeuvre.rarete, r.rarete);
  }
  assert.deepEqual(tourDeRoue(O, [1, 2, 3, 4], P), { rarete: null, oeuvre: null });
});

test('le croupier s’énerve au-delà de la moitié des cartes', () => {
  assert.equal(croupierEnerve([1, 2], O), false); // pile la moitié : pas encore
  assert.equal(croupierEnerve([1, 2, 3], O), true);
});

test('recharge : 1 jeton par minute, plafond', () => {
  assert.deepEqual(recharger({ jetons: 3, depuis: 0 }, R, 59_000), { jetons: 3, depuis: 0 });
  assert.deepEqual(recharger({ jetons: 3, depuis: 0 }, R, 150_000), { jetons: 5, depuis: 120_000 });
  assert.equal(recharger({ jetons: 9, depuis: 0 }, R, 600_000).jetons, 10);
  // plein : rien ne change, sinon le store réécrirait la sauvegarde à chaque seconde
  assert.deepEqual(recharger({ jetons: 10, depuis: 5 }, R, 600_000), { jetons: 10, depuis: 5 });
  assert.equal(secondesAvantJeton({ jetons: 3, depuis: 0 }, R, 15_000), 45);
  assert.equal(secondesAvantJeton({ jetons: 10, depuis: 0 }, R, 15_000), null);
});

test('la carte mythique n’entre dans la roue qu’au seuil, et ne compte pas dans la collection', () => {
  const PM = { ...P, mythique: 2 };
  const OM = [...O, { id: 33, rarete: 'mythique' }];
  assert.equal(nbCollection(OM, [1, 33]), 1);
  assert.equal(mythiqueEnJeu(OM, [1, 2], 3), false);
  assert.deepEqual(probabilitesEnJeu(OM, [1, 2], PM, 3), { rare: 30, legendaire: 5 });
  assert.deepEqual(probabilitesEnJeu(OM, [1, 2, 3], PM, 3), { legendaire: 5, mythique: 2 });
  // Sans seuil donné (anciens appels) : jamais de mythique.
  assert.deepEqual(probabilitesEnJeu(OM, [1, 2, 3], PM), { legendaire: 5 });
  // Tirage au bout de la roue (alea proche de 1) : la mythique.
  const r = tourDeRoue(OM, [1, 2, 3], PM, 0.999, 0, 3);
  assert.equal(r.oeuvre.id, 33);
  assert.deepEqual(probabilitesEnJeu(OM, [1, 2, 3, 33], PM, 3), { legendaire: 5 });
});
