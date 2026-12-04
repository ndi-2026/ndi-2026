import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compterMain, creerPaquet, determinerIssue, estBlackjack, jouerCroupier } from './blackjack.js';

const carte = (rang) => ({ rang });

test('un as vaut 11 ou 1 pour ne pas dépasser 21', () => {
  assert.deepEqual(compterMain([carte('A'), carte('A'), carte('9')]), { total: 21, souple: true });
  assert.deepEqual(compterMain([carte('A'), carte('9'), carte('8')]), { total: 18, souple: false });
});

test('le blackjack naturel bat un 21 obtenu avec trois cartes', () => {
  assert.equal(estBlackjack([carte('A'), carte('R')]), true);
  assert.equal(determinerIssue([carte('A'), carte('R')], [carte('7'), carte('7'), carte('7')]), 'victoire');
  assert.equal(determinerIssue([carte('7'), carte('7'), carte('7')], [carte('A'), carte('R')]), 'defaite');
});

test('deux blackjacks naturels font égalité', () => {
  assert.equal(determinerIssue([carte('A'), carte('D')], [carte('A'), carte('V')]), 'egalite');
});

test('le croupier reste sur 17 souple', () => {
  const main = [carte('A'), carte('6')];
  const paquet = [carte('10')];
  assert.deepEqual(jouerCroupier(paquet, main), { paquet, main });
});

test('le paquet contient 52 cartes distinctes', () => {
  const paquet = creerPaquet(() => 0.5);
  assert.equal(paquet.length, 52);
  assert.equal(new Set(paquet.map((c) => c.id)).size, 52);
});
