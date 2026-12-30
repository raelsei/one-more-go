import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse, render, chestOdds } from './guide.js';

const { mechanics, sections } = parse(readFileSync(new URL('GUIDE.md', import.meta.url), 'utf8'));

test('24 mechanics, numbered in order, each with every field', () => {
  assert.deepEqual(mechanics.map(m => m.n), Array.from({ length: 24 }, (_, i) => i + 1));
  for (const m of mechanics) {
    assert.match(m.evidence, /^(Strong|Medium|Craft|Mixed)$/, m.name);
    for (const field of ['Why it holds', 'How to build it', 'Start with', 'What the evidence says', 'When it fails'])
      assert.ok(m.body.includes(`**${field}:**`), `${m.name}: ${field}`);
  }
});

test('nothing is left as raw Markdown, and HTML is escaped', () => {
  for (const s of sections) {
    const html = render(s.intro) + s.mechanics.map(m => render(m.body)).join('');
    assert.doesNotMatch(html.replace(/<[^>]+>/g, ''), /\*\*|\]\(|^#/m, s.title);
  }
  assert.equal(render('<img src=x>'), '<p>&lt;img src=x&gt;</p>');
});

test('the odds quoted in mechanic 6 are right', () => {
  const o = chestOdds(0.05, 30);
  assert.equal(o.averageChests.toFixed(1), '15.7');
  assert.equal((o.realRate * 100).toFixed(1), '6.4');
  assert.equal((o.reachesPity * 100).toFixed(1), '22.6');
  assert.equal(Math.round(0.95 ** 30 * 100), 21);
});
