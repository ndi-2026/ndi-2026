import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tirerRarete, rareteDisponible, tourDeRoue, recharger, secondesAvantJeton } from './regles.js';

const P = { commune: 60, rare: 25, epique: 12, legendaire: 3 };
const O = [
  { id: 'a', rarete: 'commune' },
  { id: 'b', rarete: 'commune' },
  { id: 'c', rarete: 'rare' },
  { id: 'd', rarete: 'legendaire' },
];
const R = { jetonsMax: 10, rechargeSecondes: 60 };

test('tirerRarete suit les seuils', () => {
  assert.equal(tirerRarete(P, 0), 'commune');
  assert.equal(tirerRarete(P, 0.59), 'commune');
  assert.equal(tirerRarete(P, 0.6), 'rare');
  assert.equal(tirerRarete(P, 0.9), 'epique');
  assert.equal(tirerRarete(P, 0.99), 'legendaire');
});

test('rareté complète : on descend', () => {
  assert.equal(rareteDisponible(O, [], 'epique'), 'rare');
  assert.equal(rareteDisponible(O, ['c'], 'epique'), 'commune');
  assert.equal(rareteDisponible(O, ['a', 'b', 'c'], 'rare'), null);
  assert.equal(rareteDisponible(O, ['a', 'b', 'c'], 'legendaire'), 'legendaire');
});

test('tourDeRoue ne redonne jamais une carte obtenue', () => {
  for (let i = 0; i < 50; i++) {
    const r = tourDeRoue(O, ['a'], P);
    assert.notEqual(r.oeuvre?.id, 'a');
  }
  assert.equal(tourDeRoue(O, ['a', 'b', 'c', 'd'], P).oeuvre, null);
});

test('recharge : 1 jeton par minute, plafond', () => {
  assert.deepEqual(recharger({ jetons: 3, depuis: 0 }, R, 59_000), { jetons: 3, depuis: 0 });
  assert.deepEqual(recharger({ jetons: 3, depuis: 0 }, R, 150_000), { jetons: 5, depuis: 120_000 });
  assert.equal(recharger({ jetons: 9, depuis: 0 }, R, 600_000).jetons, 10);
  assert.equal(secondesAvantJeton({ jetons: 3, depuis: 0 }, R, 15_000), 45);
  assert.equal(secondesAvantJeton({ jetons: 10, depuis: 0 }, R, 15_000), null);
});

test('avec doublons : une carte obtenue peut revenir, marquée doublon', () => {
  const r = tourDeRoue(O, ['a', 'b'], P, { doublons: true }, 0, 0);
  assert.equal(r.oeuvre.id, 'a');
  assert.equal(r.doublon, true);
  const e = tourDeRoue(O, [], P, { doublons: true }, 0.9, 0); // épique vide → rare
  assert.equal(e.donnee, 'rare');
  assert.equal(e.doublon, false);
});
