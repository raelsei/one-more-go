// Draws the letter game, listens to the player and lets every loss add one mechanic. The rules are in level.js.
import { build, share, start, step, story, switches } from './level.js';
import { drawDot } from './dot.js';
import { $, calm, el, good, save, state, tone } from './shared.js';

const root = $('game'), canvas = $('field'), c = canvas.getContext('2d'), panel = $('panel'), said = $('told');
const names = JSON.parse(root.dataset.names), only = +root.dataset.only;
const INK = '#160f0c', colours = ['#ff4f2e', '#ffc21a', '#4f8dff', '#17b67e', '#ff8ec4'];
const base = only ? [1, 8].filter(n => n !== only) : [];
let on = new Set(only ? [...base, only] : state.on), level, s, W, H, U, held = false, press = false, mode = 'title', since = 0, last = 0, frame = 0, seen = true;
let help = {}, lostAt = 0, camY = 0, lift = 0, shake = 0, squash = 0, bits = [], goals = [], clean = 0, note = '', noteT = 0;

const font = (px, family = 'Climate') => { c.font = `${px}px ${family}, sans-serif`; };
// Text inside the scaled world: browsers round very small font sizes, so draw it large and shrink it.
const word = (text, x, y, size, family = 'Climate', outline) => { c.save(); c.translate(x, y); c.scale(size / 100, size / 100); c.font = `${family === 'Climate' ? 400 : 700} 100px ${family}, sans-serif`; if (outline) { c.lineWidth = 10; c.lineJoin = 'round'; c.strokeText(text, 0, 0); } c.fillText(text, 0, 0); c.restore(); };
const resize = () => {
  const box = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio);
  W = box.width; H = box.height; canvas.width = W * dpr; canvas.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  U = Math.min(W / (W < 700 ? 7.4 : 9.6), H / 4.4);
  if (s && mode !== 'run') draw(0);
};

function begin() {
  level = build(story, on, help); s = start(level, on);
  mode = 'run'; root.dataset.mode = 'run'; panel.replaceChildren(); held = press = false; bits = []; clean = 0; shake = squash = 0; note = ''; last = 0; camY = s.y;
  goals = [{ name: 'gold', at: 0, size: 5 }, { name: 'words', at: 0, size: 9 }, { name: 'jumps', at: 0, size: 14 }];
  wake();
}
const wake = () => { cancelAnimationFrame(frame); last = 0; if (seen && !document.hidden) frame = requestAnimationFrame(tick); };

function count(name, n = 1) {
  if (!on.has(11)) return;
  const g = goals.find(g => g.name === name);
  g.at += n;
  if (g.at >= g.size) { g.at -= g.size; g.size += 2; note = `${name} goal done`; noteT = 1.4; if (on.has(1)) good(); }
}
const burst = (x, y, n, colour, power = 5) => { if (on.has(1) && !calm) for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = power * (.4 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 2, r: .05 + Math.random() * .11, colour, life: .7 }); } };

function answer(e) {
  const loud = on.has(1);
  if (e.type === 'jump') { count('jumps'); if (loud) { tone(260, .12, 'square', .05, 520); burst(e.x, e.y, 5, INK, 2); } }
  if (e.type === 'land') { squash = Math.min(1, e.speed / 14); count('words'); if (loud) { tone(120, .07, 'triangle', .12); burst(e.x, e.y, 6, INK, 2.4); } }
  if (e.type === 'coin') { count('gold'); if (loud) { tone(780 + s.gold * 22, .1, 'triangle', .1); burst(e.x, e.y, 8, '#fff', 4); } }
  if (e.type === 'box') { note = { gold: 'five gold', wings: 'three jumps in the air', shield: 'one free mistake' }[e.prize]; noteT = 2; count('gold', e.prize === 'gold' ? 5 : 0); if (loud) { good(); burst(e.x, e.y, 26, '#fff', 7); shake = .25; } }
  if (e.type === 'saved' && loud) { tone(300, .3, 'sine', .15, 900); burst(e.x, e.y, 20, '#fff', 6); }
  if (e.type === 'lose' && loud) { tone(220, .4, 'sawtooth', .08, 60); burst(e.x, Math.max(e.y, -1), 34, INK, 8); shake = .6; }
  if (e.type === 'win') { good(); burst(e.x, e.y, 60, '#fff', 9); }
}

function tick(now) {
  frame = requestAnimationFrame(tick);
  const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
  if (mode === 'run') {
    for (let left = dt; left > 1e-6 && !s.over; left -= 1 / 120) { step(s, level, on, Math.min(left, 1 / 120), press, held); press = false; }
    for (const e of s.events.splice(0)) answer(e);
    if (s.over) finish();
  } else since += dt;
  bits = bits.filter(b => (b.life -= dt) > 0); for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy -= 18 * dt; }
  shake = Math.max(0, shake - dt * 1.6); squash = Math.max(0, squash - dt * 6); noteT -= dt;
  lift += ((mode === 'offer' || mode === 'won' ? 1 : 0) - lift) * Math.min(1, dt * 7);
  camY += ((level.grounds[s.index]?.y ?? 0) * .6 - camY) * Math.min(1, dt * 4);
  draw(now);
  if (mode === 'lost' && since > wait()) offer();
  if (mode !== 'run' && since > 3) cancelAnimationFrame(frame);
}
const wait = () => on.has(8) ? .35 : 2.6;

function finish() {
  since = 0;
  const p = share(s, level);
  if (s.over === 'end') { state.won = true; mode = 'won'; }
  else { mode = 'lost'; help[s.index] = (help[s.index] || 0) + 1; lostAt = s.x; }
  state.rounds++; state.gold += s.gold; state.best = Math.max(state.best, p); save();
  root.dataset.mode = mode;
  if (mode === 'won') won(); else if (!on.has(8)) panel.replaceChildren(el('p', { className: 'over', textContent: 'GAME OVER' }));
}
const button = (text, onclick, className = 'go') => el('button', { type: 'button', className, textContent: text, onclick });

function offer() {
  mode = 'offer'; root.dataset.mode = mode;
  const p = share(s, level), result = on.has(7) ? `You fell at ${p}%. ${p >= state.best ? 'That is your best.' : `Your best is ${state.best}%.`}` : 'You fell.';
  if (only) {
    const has = on.has(only);
    panel.replaceChildren(el('p', { className: 'ask', textContent: result }), el('div', { className: 'row' }, button('One more go', begin), button(has ? 'Now without it' : 'Now with it', () => set(only, !has), 'go alt')));
  } else {
    const rest = Object.keys(switches).map(Number).filter(n => !on.has(n)), order = [1, 8, 3, 7, 9, 5, 11, 10, 12].filter(n => rest.includes(n)).slice(0, 3);
    if (!order.length) return begin();
    panel.replaceChildren(el('p', { className: 'ask', textContent: `${result} Pick one thing to add to this game.` }),
      el('div', { className: 'picks' }, ...order.map(n => { const b = button('', () => set(n, true), 'pickone'); b.append(el('strong', { textContent: names[n] }), el('span', { textContent: switches[n] })); return b; })),
      button('Leave it as it is', begin, 'plain'));
  }
  tell(result);
}
function won() {
  const n = state.rounds;
  panel.replaceChildren(el('p', { className: 'ask', textContent: `The end. It took you ${n} ${n === 1 ? 'round' : 'rounds'}, and nobody asked you to.` }),
    el('div', { className: 'row' }, button('One more go', begin), only ? '' : button('Make it boring again', () => { on = new Set(); state.on = []; state.rounds = state.best = 0; help = {}; lostAt = 0; save(); chips(); begin(); }, 'go alt')));
  tell('You reached the end.');
}
const tell = text => { said.textContent = text; };

function set(n, yes) {
  yes ? on.add(n) : on.delete(n);
  if (!only) { state.on = [...on]; save(); }
  chips(); begin();
  note = `${names[n]}: ${yes ? 'on' : 'off'}`; noteT = 1.6; tell(note);
  if (on.has(1) && yes) good();
  canvas.focus({ preventScroll: true });
}
const chips = () => root.querySelectorAll('[data-switch]').forEach(b => b.setAttribute('aria-pressed', on.has(+b.dataset.switch)));
root.querySelectorAll('[data-switch]').forEach(b => { b.onclick = () => set(+b.dataset.switch, !on.has(+b.dataset.switch)); });

function draw(now) {
  const loud = on.has(1), ox = W * (W < 700 ? .2 : .24), oy = H * (.56 - lift * (only ? .12 : W < 700 ? .3 : .2)), sh = loud && !calm ? shake * U * .16 : 0;
  c.save();
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
  c.translate(ox + (Math.random() - .5) * sh, oy + (Math.random() - .5) * sh); c.scale(U, U); c.translate(-s.x, camY);
  const from = s.x - ox / U - 1, to = from + W / U + 2;
  if (loud) { const zone = level.end / colours.length; colours.forEach((colour, i) => { const a = i ? i * zone : -99, b = i === colours.length - 1 ? level.end + 99 : (i + 1) * zone; if (b > from && a < to) { c.fillStyle = colour; c.fillRect(a, -30, b - a + .02, 60); } }); }
  c.fillStyle = INK; c.strokeStyle = INK; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  for (const g of level.grounds) if (g.x < to && g.x + g.w > from) word(g.text, g.x, -g.y + 1, 1 / .75);
  c.textAlign = 'center';
  for (const k of level.spikes) if (k.x < to && k.x > from) { c.fillStyle = loud ? '#fff' : INK; word('!', k.x, -k.y, 1.05, 'Climate', loud); }
  level.coins.forEach((p, i) => { if (s.taken.has(i) || p.x > to || p.x < from) return; c.beginPath(); c.arc(p.x, -p.y + (loud && !calm ? Math.sin(now / 200 + i) * .06 : 0), .17, 0, 7); c.lineWidth = .08; c.fillStyle = '#fff'; c.fill(); c.stroke(); });
  level.boxes.forEach((b, i) => { if (s.taken.has(`b${i}`) || b.x > to || b.x < from) return; c.fillStyle = INK; c.beginPath(); c.roundRect(b.x - .5, -b.y - .5, 1, 1, .2); c.fill(); c.fillStyle = '#fff'; word('?', b.x, -b.y + .3, .8); });
  if (on.has(7) && lostAt && lostAt < to && lostAt > from) { c.lineWidth = .08; c.beginPath(); c.moveTo(lostAt, 1); c.lineTo(lostAt, -2.3); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(lostAt, -2.3); c.lineTo(lostAt + 1.5, -1.95); c.lineTo(lostAt, -1.6); c.closePath(); c.fill(); c.stroke(); c.fillStyle = INK; c.textAlign = 'left'; word('last time', lostAt + .12, -1.87, .2, 'Onest'); }
  for (const b of bits) { c.globalAlpha = Math.min(1, b.life * 3); c.fillStyle = b.colour; c.beginPath(); c.arc(b.x, -b.y, b.r, 0, 7); c.fill(); }
  c.globalAlpha = 1;
  c.save(); c.translate(s.x, -s.y); c.scale(.62, .62); if (s.over && s.over !== 'end') c.rotate(.5);
  drawDot(c, { run: s.x * 3.2, vy: s.ground < 0 ? s.vy : 0, alive: !s.over || s.over === 'end', squash, plain: !loud, shield: s.shield });
  c.restore(); c.restore();
  over();
}

// What stays on the screen while the words move.
function over() {
  const m = W < 700 ? 16 : 32, top = W < 700 ? 64 : 76;
  c.fillStyle = INK; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  if (on.has(7)) { const w = W - m * 2, p = share(s, level) / 100; c.globalAlpha = .22; c.fillRect(m, top, w, 8); c.globalAlpha = 1; c.fillRect(m, top, w * p, 8); if (lostAt) c.fillRect(m + w * Math.min(1, lostAt / level.end) - 2, top - 6, 4, 20); }
  if (on.has(11)) goals.forEach((g, i) => { const y = top + 34 + i * 22; c.font = '700 14px Onest'; c.fillText(g.name, m, y); c.globalAlpha = .22; c.fillRect(m + 56, y - 9, 90, 8); c.globalAlpha = 1; c.fillRect(m + 56, y - 9, 90 * g.at / g.size, 8); });
  c.textAlign = 'right'; c.font = '700 16px Onest'; if (s.gold) c.fillText(`${s.gold} gold${s.wings ? `, ${s.wings} air jumps` : ''}`, W - m, top + 36);
  if (noteT > 0 && note) { c.textAlign = 'center'; font(W < 700 ? 18 : 30); c.globalAlpha = Math.min(1, noteT * 3); c.fillText(note.toUpperCase(), W / 2, H * .24, W - m * 2); c.globalAlpha = 1; }
}

const down = () => { if (mode === 'run') { held = press = true; } };
canvas.addEventListener('pointerdown', e => { e.preventDefault(); canvas.focus({ preventScroll: true }); down(); });
addEventListener('pointerup', () => { held = false; }); addEventListener('pointercancel', () => { held = false; });
addEventListener('keydown', e => {
  if (!['Space', 'ArrowUp', 'KeyW'].includes(e.code) || mode !== 'run' || !seen || e.target.closest('input, button, a, select, textarea')) return;
  e.preventDefault(); if (!e.repeat) down();
});
addEventListener('keyup', e => { if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) held = false; });
new IntersectionObserver(([e]) => { seen = e.intersectionRatio > .25; if (mode !== 'title') wake(); }, { threshold: [0, .25, .5] }).observe(canvas);
document.addEventListener('visibilitychange', () => { if (mode !== 'title') wake(); });

$('play').onclick = () => { begin(); canvas.focus({ preventScroll: true }); };
chips();
level = build(story, on); s = start(level, on);
if (only) { s.x = level.grounds[1].x + 1; s.y = level.grounds[1].y; }
new ResizeObserver(resize).observe(canvas);
document.fonts.load('20px Climate').then(resize);
