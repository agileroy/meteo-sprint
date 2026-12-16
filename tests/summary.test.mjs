import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summaryText } from '../site/js/meteo-core.js';

test('bulletin : météo dominante, indice, répartition, écart avec le sprint précédent', () => {
  const text = summaryText({
    teamName: 'Équipe Phénix', label: 'Sprint 42',
    counts: { soleil: 2, eclaircies: 3, nuageux: 1, pluie: 0, orage: 0 },
    previous: { label: 'Sprint 41', date: 1, total: 5, index: 3.4, counts: {} },
  });
  assert.deepEqual(text.split('\n'), [
    'Météo du sprint · Équipe Phénix · Sprint 42',
    'Éclaircies · indice 4,2 / 5 · 6 votes',
    'Grand soleil 2 · Éclaircies 3 · Nuageux 1 · Pluie 0 · Orage 0',
    'Sprint précédent (Sprint 41) : indice 3,4, +0,8',
  ]);
});

test('bulletin sans vote, sans précédent, égalité', () => {
  assert.equal(summaryText({ counts: {} }), 'Météo du sprint · sans titre\nAucun vote.');
  const text = summaryText({ teamName: 'A', counts: { soleil: 1, orage: 1 } });
  assert.equal(text.split('\n').length, 3);
  assert.match(text, /Grand soleil et Orage · indice 3,0/);
});
