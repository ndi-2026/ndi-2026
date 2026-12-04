import { test } from 'node:test';
import assert from 'node:assert/strict';
import { actions, getEtat } from './store.js';

test('la machine partage le tirage sans compter un tour de roue', () => {
  actions.recommencer();
  const avant = getEtat();
  const resultat = actions.tirerMachine();

  assert.ok(resultat?.oeuvre);
  assert.equal(actions.tournerRoue(), null);
  assert.equal(getEtat().jetons, avant.jetons - 1);
  assert.equal(getEtat().jetonsDepenses, avant.jetonsDepenses + 1);
  assert.equal(getEtat().tours, avant.tours);

  actions.validerTirage(resultat);
  assert.ok(getEtat().cartes.includes(resultat.oeuvre.id));

  const toursAvantRoue = getEtat().tours;
  const resultatRoue = actions.tournerRoue();
  assert.ok(resultatRoue?.oeuvre);
  assert.equal(getEtat().tours, toursAvantRoue + 1);
  actions.validerTirage(resultatRoue);
});
