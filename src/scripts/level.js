// The game under the letters, without drawing: words are ground, spaces are pits. 1 unit is the height of a capital.
// Each switch is the number of the mechanic it demonstrates.
export const switches = {
  1: 'Hits, falls and jumps answer with colour, sound and movement.',
  3: 'A late jump still counts, an early press is remembered, and edges are kinder.',
  5: 'The question marks hold something. You do not know what.',
  7: 'A flag shows where you fell last time, and a bar shows how far that was.',
  8: 'You are back in the game in under half a second.',
  9: 'The run is a little slower and the pits a little smaller.',
  10: 'Fall twice at the same pit and it quietly gets smaller.',
  11: 'Three small goals, and they never end together.',
  12: 'You start with the first words already behind you.',
};

// Letter widths of Climate Crisis, in capital heights.
const em = { ' ': .2, "'": .375, 1: .556, A: 1.047, B: 1.046, C: 1.122, D: 1.067, E: .885, F: .877, G: 1.129, H: 1.01, I: .455, J: .613, K: 1.049, L: .84, M: 1.245, N: 1.016, O: 1.12, P: 1.03, Q: 1.113, R: 1.03, S: 1.078, T: .927, U: 1.02, V: 1.028, W: 1.384, X: 1.02, Y: 1.089, Z: .902 };
export const CAP = .75;
export const width = text => [...text].reduce((w, c) => w + (em[c] ?? 1), 0) / CAP;

// ^ and v lift or lower a word. "." puts gold over the pit behind it, "!" a spike on the word, "?" a box above it.
export const story = ['THIS IS A GAME', 'ABOUT JUMPING.', 'YOU RUN', '^YOU JUMP.', 'YOU FALL!', 'THEN YOU WAIT', '^NOBODY', 'WANTS THAT.', 'SO CHANGE!', 'vONE THING?', 'NOW IT', '^ANSWERS.', 'NOW IT WAITS!', 'FOR YOU.', '^WHAT IS', 'BEHIND', '^THE NEXT', 'WORD?', 'vYOU CAN', 'SEE THE END.', 'ALMOST THERE!', '^DO NOT STOP!', 'vJUST?', 'ONE.', '^MORE', 'GO'];

const SPEED = 6.4, UP = 10.6, G = 34, SIZE = .56;

export function build(words, on, help = {}) {
  let x = 0;
  const grounds = [], coins = [], spikes = [], boxes = [];
  words.forEach((raw, i) => {
    const mark = /[.!?]$/.exec(raw)?.[0], text = raw.replace(/^[v^]|[.!?]$/g, ''), y = { '^': .55, v: -.4 }[raw[0]] ?? 0, w = width(text);
    grounds.push({ x, y, w, text });
    if (mark === '!') spikes.push({ x: x + w * .42, y });
    if (mark === '?') { if (on.has(5)) boxes.push({ x: x + w * .5, y: y + 1.75 }); else coins.push({ x: x + w * .5, y: y + 1.6 }); }
    let gap = (1.7 + (i * 7 % 5) * .17) * (on.has(9) ? .8 : 1);
    if (on.has(10) && help[i] >= 2) gap *= .55;
    if (mark === '.') for (const k of [.1, .5, .9]) coins.push({ x: x + w + gap * k, y: y + 1.35 + Math.sin(k * Math.PI) * .45 });
    x += w + gap;
  });
  const last = grounds.at(-1);
  return { grounds, coins, spikes, boxes, end: last.x + last.w - .8 };
}

export function start(level, on) {
  const g = level.grounds[on.has(12) ? 4 : 0];
  return { x: g.x + .6, y: g.y, vy: 0, time: 0, ground: level.grounds.indexOf(g), air: 0, asked: -1, held: false, wings: 0, shield: 0, gold: 0, taken: new Set(), over: '', index: level.grounds.indexOf(g), events: [] };
}

// Moves the game on by dt seconds. `press` is true in the step where the button goes down, `held` while it stays down.
export function step(s, level, on, dt, press, held, random = Math.random) {
  if (s.over) return s;
  const kind = on.has(3), say = (type, more) => s.events.push({ type, x: s.x, y: s.y, ...more });
  s.time += dt;
  if (press) s.asked = s.time;
  const wants = s.asked >= 0 && s.time - s.asked <= (kind ? .1 : 0), late = s.ground >= 0 || (s.air >= 0 && s.time - s.air <= (kind ? .1 : 0));
  if (wants && (late || s.wings)) {
    if (!late) s.wings--;
    s.vy = UP; s.ground = -1; s.air = -1; s.asked = -1; s.held = true; say('jump');
  }
  if (s.held && !held) { s.held = false; if (s.vy > 4) s.vy = 4; }

  const before = s.y;
  s.x += SPEED * (on.has(9) ? .88 : 1) * dt;
  if (s.ground < 0) { s.vy -= G * (s.vy < 0 ? 1.15 : 1) * dt; s.y += s.vy * dt; }
  const reach = kind ? .2 : .04, i = level.grounds.findIndex(g => s.x > g.x - reach && s.x < g.x + g.w + reach), g = level.grounds[i];
  if (g) s.index = i;
  if (s.ground >= 0 && i !== s.ground) { s.ground = -1; s.air = s.time; s.vy = 0; }
  if (s.ground < 0 && g && s.vy <= 0 && s.y <= g.y && before >= g.y - (kind ? .35 : .15)) { say('land', { speed: -s.vy }); s.y = g.y; s.vy = 0; s.ground = i; s.air = 0; }

  const box = SIZE * (kind ? .3 : .5);
  const hit = level.spikes.some(k => Math.abs(k.x - s.x) < .14 + box && s.y - k.y < (kind ? .5 : .62) && s.y - k.y > -.5);
  if (hit && s.shield) { s.shield = 0; s.vy = UP; s.ground = -1; s.air = -1; say('saved'); }
  else if (hit) { s.over = 'spike'; say('lose'); }
  if (s.y < -1.6) {
    if (s.shield) { s.shield = 0; s.vy = UP * 1.45; s.air = -1; say('saved'); } else { s.over = 'pit'; say('lose'); }
  }
  level.coins.forEach((c, k) => { if (!s.taken.has(k) && Math.hypot(c.x - s.x, c.y - s.y - .3) < .55) { s.taken.add(k); s.gold++; say('coin'); } });
  level.boxes.forEach((b, k) => {
    if (s.taken.has(`b${k}`) || Math.abs(b.x - s.x) > .75 || s.y + SIZE < b.y - .55) return;
    s.taken.add(`b${k}`);
    const r = random(), prize = r < .45 ? 'gold' : r < .75 ? 'wings' : 'shield';
    if (prize === 'gold') s.gold += 5; else if (prize === 'wings') s.wings += 3; else s.shield = 1;
    say('box', { prize, x: b.x, y: b.y });
  });
  if (s.x > level.end) { s.over = 'end'; say('win'); }
  return s;
}

export const share = (s, level) => Math.min(100, Math.floor(s.x / level.end * 100));

// A player who looks ahead: jumps `late` seconds away from the edge. Used by the test and by the picture before you play.
export function bot(s, level, on, late = .05) {
  const v = SPEED * (on.has(9) ? .88 : 1), g = level.grounds[s.ground];
  if (!g) return s.held && s.vy > 0;
  const spike = level.spikes.find(k => k.x > s.x && k.x - s.x < 1.15);
  return !!spike || g.x + g.w - s.x < v * late;
}
