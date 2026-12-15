// Cas limites de la météo : votes invalides, égalités, révélation automatique, dates.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  valuesOf, countsOf, weatherIndex, formatIndex, distribution, topWeathers, joinNames, everyoneVoted, situationKey,
  formatDay, tickerItems, skyFor, weatherFor,
} from '../site/js/meteo-core.js';

const on = { connections: { c1: true } };
const off = { connections: {} };

test('un vote invalide (0, 6, texte, 3,5) ne compte nulle part', () => {
  const votes = { a: 5, b: 0, c: 6, d: '4', e: 3.5, f: 1 };
  assert.deepEqual(valuesOf(votes), [5, 1]);
  assert.equal(weatherIndex(countsOf(valuesOf(votes))), 3);
  assert.equal(weatherFor(6), null);
  assert.equal(skyFor('x'), 'neutre');
});

test('répartition : pourcentages arrondis, zéro partout sans vote', () => {
  const d = distribution(countsOf([5, 5, 4]));
  assert.deepEqual(d.map((x) => x.percent), [67, 33, 0, 0, 0]);
  assert.ok(distribution({}).every((x) => x.count === 0 && x.percent === 0));
  assert.equal(formatIndex(weatherIndex(countsOf([4, 3, 3]))), '3,3');
});

test('égalité à trois : toutes les météos citées, dans l\'ordre du plus beau au plus sombre', () => {
  const top = topWeathers(countsOf([1, 5, 2, 1, 5, 2]));
  assert.equal(joinNames(top), 'Grand soleil, Pluie et Orage');
  assert.deepEqual(topWeathers(countsOf([])), []);
  assert.equal(joinNames([]), '');
});

test('révélation automatique : un déconnecté n\'empêche pas « tout le monde a voté »', () => {
  assert.equal(everyoneVoted({ a: 4 }, { a: on, b: off }), true);
  assert.equal(everyoneVoted({ a: 4 }, { a: on, b: on }), false);
  assert.equal(everyoneVoted({}, {}), false);
});

test('« Attendre » tient tant que rien ne change, et reprend au premier vote ou à une arrivée', () => {
  const k = situationKey({ a: 4 }, { a: on, b: on });
  assert.equal(situationKey({ a: 4 }, { b: on, a: on }), k);
  assert.notEqual(situationKey({ a: 4, b: 2 }, { a: on, b: on }), k);
  assert.notEqual(situationKey({ a: 4 }, { a: on, b: on, c: on }), k);
  assert.equal(situationKey({ a: 4, z: 9 }, { a: on, b: on }), k);
});

test('bandeau du bulletin : les cinq météos, même à zéro ; date du jour en français', () => {
  assert.deepEqual(tickerItems({ soleil: 2 }), ['Grand soleil 2', 'Éclaircies 0', 'Nuageux 0', 'Pluie 0', 'Orage 0']);
  assert.match(formatDay(Date.UTC(2026, 11, 15, 12)), /15 déc\.? 2026/);
});
