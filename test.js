import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { chestOdds } from './src/scripts/odds.js';
import { playable } from './src/scripts/playable.js';
import { scenes } from './src/scripts/scenes.js';

const dir = new URL('src/content/mechanics/', import.meta.url);
const files = readdirSync(dir).sort();

test('24 mechanics, numbered in order, each with every field', () => {
  assert.deepEqual(files.map(f => +f.slice(0, 2)), Array.from({ length: 24 }, (_, i) => i + 1));
  for (const f of files) {
    const body = readFileSync(new URL(f, dir), 'utf8');
    for (const field of ['Why it holds', 'How to build it', 'Start with', 'What the evidence says', 'When it fails'])
      assert.ok(body.includes(`**${field}:**`), `${f}: ${field}`);
  }
});

test('the odds quoted in mechanic 6 are right', () => {
  const o = chestOdds(0.05, 30);
  assert.equal(o.averageChests.toFixed(1), '15.7');
  assert.equal((o.realRate * 100).toFixed(1), '6.4');
  assert.equal((o.reachesPity * 100).toFixed(1), '22.6');
  assert.equal(Math.round(0.95 ** 30 * 100), 21);
});

test('every mechanic has a toy or a scene, and scenes draw cleanly from start to end', () => {
  assert.deepEqual([...playable, ...Object.keys(scenes).map(Number)].sort((a, b) => a - b), files.map(f => +f.slice(0, 2)));
  for (const [n, s] of Object.entries(scenes))
    for (let i = 0; i <= 200; i++) assert.doesNotMatch(s.draw(i / 200), /NaN|undefined|Infinity|e-\d/, `scene ${n} at ${i / 200}`);
});
