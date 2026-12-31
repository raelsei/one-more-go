import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { chestOdds } from './src/scripts/odds.js';
import { playable } from './src/scripts/playable.js';
import { bot, build, start, step, story, switches } from './src/scripts/level.js';
import { request } from './src/request.js';
import { scenes } from './src/scripts/scenes.js';

const dir = new URL('src/content/mechanics/', import.meta.url);
const files = readdirSync(dir).sort();

test('24 mechanics, numbered in order, each with every field', () => {
  assert.deepEqual(files.map(f => +f.slice(0, 2)), Array.from({ length: 24 }, (_, i) => i + 1));
  for (const f of files) {
    const body = readFileSync(new URL(f, dir), 'utf8');
    for (const field of ['Why it holds', 'How to build it', 'Start with', 'What the evidence says', 'When it fails'])
      assert.ok(body.includes(`**${field}:**`), `${f}: ${field}`);
    const text = request({ name: 'NAME', sees: body.match(/^sees: '(.+)'$/m)[1], body });
    assert.ok(text.includes('- ') && !/\]\(|\*\*|undefined/.test(text), `${f}: request`);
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

test('numbers in the texts point to a mechanic', () => {
  const sections = new URL('src/content/sections/', import.meta.url);
  for (const f of readdirSync(sections))
    for (const [, n] of readFileSync(new URL(f, sections), 'utf8').matchAll(/\((\d{1,2})\)/g)) assert.ok(n >= 1 && n <= 24, `${f}: (${n})`);
});

const run = (on, clumsy, random) => {
  const level = build(story, on), s = start(level, on);
  let held = false, late = .05 + random() * clumsy;
  while (!s.over && s.time < 90) {
    const want = bot(s, level, on, late), press = want && !held;
    if (press) late = .05 + (random() - .35) * clumsy;
    held = want;
    step(s, level, on, 1 / 120, press, held, random);
  }
  return s.over === 'end';
};
test('the word game can be won bare, and its mechanics help a clumsy player', () => {
  let seed = 7;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647, all = new Set(Object.keys(switches).map(Number));
  const wins = (on, clumsy) => Array.from({ length: 100 }, () => run(on, clumsy, random)).filter(Boolean).length;
  assert.equal(wins(new Set(), 0), 100);
  assert.ok(wins(new Set(), .22) < 20);
  assert.ok(wins(all, .22) > 90);
});
