import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cartesEvoquees, construireContexte, fiche, oeuvres } from '../mascotte/contexte.js';

test('cartesEvoquees : titre, alias, numéro, sans faux positif', () => {
  assert.deepEqual(cartesEvoquees("Raconte-moi l'histoire de l'iPhone !"), [2]);
  assert.deepEqual(cartesEvoquees('Et Fable Omega, c’est qui ?'), [29]);
  assert.deepEqual(cartesEvoquees('Parle-moi de Fable 81 et de Fable 7.'), [24, 18]);
  assert.deepEqual(cartesEvoquees('Tu connais Claude 5.5.'), [16]);
  assert.deepEqual(cartesEvoquees('la carte 31 ?'), [31]);
  assert.deepEqual(cartesEvoquees('Les vaccins ARN, ça a marché ?'), [12]);
  assert.deepEqual(cartesEvoquees('Bonjour, je peux encore jouer ?'), []);
  assert.deepEqual(cartesEvoquees('Fable 79 ?'), []);
});

test('fiche : la description seulement si la carte est obtenue', () => {
  const o = oeuvres.find((x) => x.id === 31);
  assert.ok(fiche(31, [31]).includes(o.description));
  assert.ok(!fiche(31, []).includes(o.description));
  assert.ok(fiche(31, []).includes('Agriculture humaine'));
});

test('construireContexte : histoire et carte quand le joueur parle, rien de plus pour les annonces', () => {
  const tour = construireContexte({ role: 'croupier', evenement: 'tour', cartes: [2] }, '');
  assert.equal(tour.confidences, undefined);
  assert.equal(tour.carteEvoquee, undefined);

  const chat = construireContexte({ role: 'guide', periode: '2006-2010', cartes: [2, 999] }, "Et l'iPhone ?");
  assert.ok(chat.confidences);
  assert.ok(chat.carteEvoquee.includes("Le joueur n'a pas encore")); // cartes invalides → ignorées

  assert.equal(construireContexte({ role: 'guide', enerve: true }, 'salut').enerve, true);
  assert.equal(construireContexte({ role: 'guide', enerve: 'oui' }, 'salut').enerve, undefined);

  const fin = construireContexte({ role: 'guide', cartes: [33] }, 'Unit-46, tu étais qui avant ?');
  assert.ok(fin.confidences.includes('Cronos'));
});

test('construireContexte : la table du croupier, en français', () => {
  assert.equal(construireContexte({ role: 'croupier', evenement: 'tour', jeu: 'blackjack' }, '').jeu, 'le blackjack');
  assert.equal(construireContexte({ role: 'croupier', evenement: 'arrivee', jeu: 'poker' }, '').jeu, undefined);
  assert.equal(construireContexte({ role: 'guide', jeu: 'roue' }, 'salut').jeu, undefined);
});

test('construireContexte : mode jury envoyé seulement quand il est actif', () => {
  const normal = construireContexte({ role: 'croupier', evenement: 'tour', jury: false, jetons: 7 }, '');
  assert.equal(normal.modeJury, undefined);
  assert.equal(normal.jetons, '7 sur 10');
  const jury = construireContexte({ role: 'croupier', evenement: 'tour', jury: true, jetons: 7 }, '');
  assert.equal(jury.modeJury, 'oui');
  assert.equal(jury.jetons, 'illimités');
});
