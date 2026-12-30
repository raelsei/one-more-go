import { parse, render, chestOdds } from './guide.js';

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, attrs = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), attrs);
  node.append(...kids);
  return node;
};
const pct = n => `${n}%`;

/* What the visitor did. Kept in this browser only. */
const KEY = 'one-more-go';
const fresh = () => ({ order: shuffle(24), punched: [], last: 0, seconds: 0, plays: {}, sound: true });
function shuffle(n) {
  const a = Array.from({ length: n }, (_, i) => i + 1);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s?.order?.length === 24 && Array.isArray(s.punched) && s.plays) return s;
  } catch {}
  const s = fresh();
  s.punched = [9, 14]; // the head start from mechanic 12
  return s;
}
const state = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };
const play = toy => { state.plays[toy] = (state.plays[toy] || 0) + 1; save(); verdict(); };

/* Sound */
let ctx;
function tone(freq, length = .12, type = 'triangle', volume = .12) {
  if (!state.sound) return;
  ctx ||= new AudioContext();
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(volume, t);
  g.gain.exponentialRampToValueAtTime(.001, t + length);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + length);
}
const good = () => [523, 659, 784].forEach((f, i) => setTimeout(tone, i * 70, f, .2));
const showSound = () => { $('sound').textContent = state.sound ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', state.sound); };
$('sound').onclick = () => { state.sound = !state.sound; save(); showSound(); tone(660); };
showSound();

/* Board */
const narrow = matchMedia('(max-width: 640px)');
const left = () => 24 - state.punched.length;
let mechanics = [];

function face(w, h) {
  const r = Math.min(h * .25, w * .17), ey = h * .3, my = h * .56, mw = w * .8, mh = h * .38, x0 = (w - mw) / 2;
  const eye = x => `<circle cx="${x}" cy="${ey}" r="${r}" fill="#fff"/><g class="pupil"><circle cx="${x}" cy="${ey}" r="${r * .5}" fill="#2b0f3a"/><circle cx="${x + r * .17}" cy="${ey - r * .17}" r="${r * .14}" fill="#fff"/></g>`;
  const teeth = Array.from({ length: 7 }, (_, i) => `<path d="M${x0 + mw * i / 7 + .025} ${my}h${mw / 7 - .05}v${mh * .3}q0 ${mh * .1}-${mh * .1} ${mh * .1}h-${mw / 7 - .05 - mh * .2}q-${mh * .1} 0-${mh * .1}-${mh * .1}z" fill="#fff"/>`).join('');
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><clipPath id="mouth"><path d="M${x0} ${my}h${mw}c0 ${mh * 1.3}-${mw} ${mh * 1.3}-${mw} 0z"/></clipPath></defs>
    <rect width="${w}" height="${h}" rx=".25" fill="#ff5c96"/>${eye(w * .32)}${eye(w * .68)}
    <g clip-path="url(#mouth)"><rect width="${w}" height="${h}" fill="#2b0f3a"/><ellipse cx="${w / 2}" cy="${my + mh}" rx="${mw * .27}" ry="${mh * .38}" fill="#d3203c"/>${teeth}</g></svg>`;
}

function drawBoard() {
  const cols = narrow.matches ? 4 : 8, rows = 24 / cols, w = cols + .5, h = 1 + (rows - 1) * .92;
  const at = i => [(i % cols) + .5 + (Math.floor(i / cols) % 2) * .5, .5 + Math.floor(i / cols) * .92];
  const cuts = state.order.map((_, i) => { const [x, y] = at(i); return `M${x - .4} ${y}a.4 .4 0 1 0 .8 0a.4 .4 0 1 0-.8 0z`; }).join('');
  const holes = $('holes');
  holes.style.setProperty('--w', w);
  holes.style.setProperty('--h', h);
  holes.innerHTML = face(w, h) + `<div class="front"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path fill="#ffcf1f" fill-rule="evenodd" d="M-.1-.1h${w + .2}v${h + .2}h-${w + .2}z${cuts}"/></svg></div>`;
  const front = holes.lastElementChild;
  state.order.forEach((n, i) => {
    const [x, y] = at(i), b = el('button', { type: 'button', className: 'hole' });
    b.style.cssText = `left:${x / w * 100}%;top:${y / h * 100}%;--c:var(--${['red', 'blue', 'green'][(i % cols + Math.floor(i / cols)) % 3]})`;
    b.append(el('span', { className: 'cover', textContent: i + 1 }));
    b.onclick = () => punch(i, b);
    front.append(b);
    label(i, b);
  });
  holes.classList.toggle('done', !left());
}
function label(i, b) {
  const open = state.punched.includes(i), m = mechanics[state.order[i] - 1];
  b.classList.toggle('open', open);
  b.setAttribute('aria-label', open ? `Hole ${i + 1}, open: ${m.name}` : `Punch hole ${i + 1}`);
}

function punch(i, b) {
  const m = mechanics[state.order[i] - 1];
  if (!state.punched.includes(i)) {
    state.punched.push(i);
    save();
    label(i, b);
    tone(150, .1, 'square', .1);
    setTimeout(tone, 60, 420 + state.punched.length * 22, .16);
    navigator.vibrate?.(12);
    if (!calm) for (let k = 0; k < 7; k++) {
      const bit = el('i', { className: 'bit' }), a = k / 7 * Math.PI * 2 + Math.random();
      bit.style.clipPath = `polygon(${10 + Math.random() * 30}% 0, 100% ${Math.random() * 45}%, ${60 + Math.random() * 40}% 100%, 0 ${50 + Math.random() * 40}%)`;
      b.append(bit);
      bit.animate([{ transform: `translate(${Math.cos(a) * 55}%, ${Math.sin(a) * 55}%)` }, { transform: `translate(${Math.cos(a) * 210}%, ${Math.sin(a) * 160 + 190}%) rotate(${Math.random() * 500 - 250}deg)`, opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.2,.7,.5,1)' }).onfinish = () => bit.remove();
    }
    if (!left()) { $('holes').classList.add('done'); setTimeout(good, 500); }
    verdict();
  }
  print(el('p', { className: 'big', textContent: m.name }), el('p', { textContent: m.line }), el('a', { href: `#m${m.n}`, textContent: `Read mechanic ${m.n}` }));
}

function print(...kids) {
  const n = left(), s = $('slip');
  const count = n ? el('p', { className: 'count', textContent: n === 1 ? 'One hole left.' : `${n} holes to go.` })
    : el('p', { className: 'count' }, 'All 24. You could not leave it alone. ', el('a', { href: '#you', textContent: 'See what kept you' }));
  s.replaceChildren(...kids, count);
  s.classList.remove('new'); void s.offsetWidth; s.classList.add('new');
}
function greet() {
  const m = mechanics[state.last - 1];
  if (!left()) print(el('p', { className: 'big', textContent: 'Hello again' }), el('p', { textContent: 'You cleared this board. A new one is waiting at the bottom of the page.' }));
  else if (m) print(el('p', { className: 'big', textContent: 'You left something open' }), el('p', { textContent: `Last time you stopped at “${m.name}”.` }), el('a', { href: `#m${m.n}`, textContent: 'Pick up there' }));
  else print(el('p', { className: 'big', textContent: 'Go on, punch one' }), el('p', { textContent: 'There is a mechanic under every hole, and one picture under all of them. The first two are on us.' }));
}

addEventListener('pointermove', e => {
  if (calm) return;
  const box = $('holes').getBoundingClientRect();
  if (box.bottom < 0) return;
  const x = Math.max(-1, Math.min(1, (e.clientX - box.left) / box.width * 2 - 1)), y = Math.max(-1, Math.min(1, (e.clientY - box.top) / box.height * 2 - 1));
  document.querySelectorAll('.pupil').forEach(p => p.setAttribute('transform', `translate(${x * .25} ${y * .22})`));
}, { passive: true });

/* Toys. Each returns the nodes that go inside its panel. */
const say = text => el('p', { className: 'say', role: 'status', textContent: text });
const button = (text, onclick, alt) => el('button', { type: 'button', className: alt ? 'go alt' : 'go', textContent: text, onclick });

const toys = {
  1() {
    const stage = el('div', { className: 'stage' }, el('div', { className: 'dummy' })), out = say('One hit in four is a great hit. Which setting tells you so?');
    const modes = ['No effects', 'Tied to success', 'Everything'];
    const pick = el('fieldset', { className: 'pick' }, el('legend', { textContent: 'Feedback' }),
      ...modes.map((m, i) => el('label', {}, el('input', { type: 'radio', name: 'juice', value: i, checked: i === 1 }), m)));
    const hit = () => {
      const mode = +pick.querySelector(':checked').value, great = Math.random() < .25, force = mode === 2 ? 3 : mode === 1 ? (great ? 2 : .5) : 0;
      if (force) {
        tone(great && mode === 1 ? 880 : 240, force > 1 ? .22 : .07, mode === 2 ? 'square' : 'triangle');
        if (!calm) stage.firstChild.animate([{ transform: 'none' }, { transform: `translate(${force * 5}px, ${force * -3}px) scale(${1 + force * .1})` }, { transform: `translate(${force * -4}px, 0)` }, { transform: 'none' }], 90 + force * 60);
        const pop = el('span', { className: 'pop', textContent: great ? '40!' : '10' });
        stage.append(pop);
        pop.animate([{ transform: `translate(-50%, 0) scale(${.6 + force * .4})` }, { transform: `translate(${Math.random() * 90 - 70}%, -150%)`, opacity: 0 }], 750).onfinish = () => pop.remove();
      }
      out.textContent = ['Was that a great hit? You cannot tell.', great ? 'Great hit. You felt that one.' : 'Normal hit.', 'Loud every time, so the great hits get lost.'][mode];
      play('hits');
    };
    return [stage, pick, button('Hit it', hit), out];
  },

  6() {
    const P = .05, PITY = 30, o = chestOdds(P, PITY);
    let dry = 0, opened = 0, wins = 0;
    const out = say(`5% chance, guaranteed on chest ${PITY}. On average it takes ${o.averageChests.toFixed(1)}.`), count = el('p');
    const show = () => { count.textContent = `${opened} opened, ${wins} great. Guaranteed in ${PITY - dry}.`; };
    show();
    return [count, button('Open a chest', () => {
      opened++; dry++;
      const sure = dry === PITY, roll = Math.random();
      if (sure || roll < P) {
        out.textContent = sure ? `The guarantee paid out on chest ${dry}. The crown is yours.` : `The crown! It took ${dry} ${dry === 1 ? 'chest' : 'chests'}.`;
        wins++; dry = 0; good();
      } else if (roll < P + .2) { out.textContent = 'A good one: a silver key.'; tone(520, .15); }
      else { out.textContent = `${['12 coins', 'A rope', 'Two potions', 'Some iron'][opened % 4]}. Useful, not special.`; tone(260, .08); }
      show(); play('chests');
    }), out];
  },

  8() {
    let running = false, t0 = 0, pos = 0, size = 16, hits = 0, best = 0;
    const zone = el('i', { className: 'zone' }), ghost = el('i', { className: 'ghost', hidden: true }), mark = el('i', { className: 'mark' });
    const out = say('Stop the white line in the green. Pink is your last try.');
    const place = () => { zone.style.cssText = `left:${70 - size / 2}%;width:${size}%`; };
    const frame = now => {
      if (!running) return;
      const p = (now - t0) / 1300 % 2;
      pos = (p > 1 ? 2 - p : p) * 100;
      mark.style.left = pct(pos);
      requestAnimationFrame(frame);
    };
    const b = button('Start', () => {
      if (!running) { running = true; t0 = performance.now(); b.textContent = 'Stop'; requestAnimationFrame(frame); return; }
      running = false;
      b.textContent = 'Again';
      const miss = Math.abs(pos - 70) - size / 2;
      ghost.hidden = false; ghost.style.left = pct(pos);
      if (miss <= 0) { hits++; best = Math.max(best, hits); size = Math.max(5, size - 1.5); good(); out.textContent = `${hits} in a row. The green just got smaller.`; }
      else { out.textContent = `Missed by ${Math.max(1, Math.round(miss))}%, too ${pos < 70 ? 'far left' : 'far right'}. Your best run is ${best}.`; hits = 0; size = 16; tone(180, .15); }
      place(); play('timing');
    });
    place();
    return [el('div', { className: 'track' }, zone, ghost, mark), b, out];
  },

  11() {
    const goals = [['Short', 4, 1, 'yellow'], ['Medium', 13, 6, 'pink'], ['Long', 37, 21, 'red']].map(([name, size, done, c]) => ({ name, size, done, c, wins: 0 }));
    const out = say('Try to find a press where stopping feels right.');
    const rows = goals.map(g => { const b = el('b'), n = el('span'); b.style.setProperty('--c', `var(--${g.c})`); g.show = () => { b.style.transform = `scaleX(${g.done / g.size})`; n.textContent = `${g.done}/${g.size}`; }; g.show(); return el('div', { className: 'bar' }, g.name, el('div', {}, b), n); });
    return [...rows, button('Work', () => {
      const ended = goals.filter(g => { g.done++; const end = g.done === g.size; if (end) { g.done = 0; g.wins++; } g.show(); return end; });
      ended.length ? good() : tone(300, .06);
      const next = goals.filter(g => !ended.includes(g)).sort((a, b) => a.size - a.done - b.size + b.done)[0], n = next.size - next.done;
      out.textContent = `${ended.length ? ended.map(g => g.name).join(' and ') + ' goal done. ' : ''}${next.name} goal ends in ${n} ${n === 1 ? 'press' : 'presses'}.`;
      play('goals');
    }), out];
  },

  12() {
    const out = say('Both cards need 8 more washes. Which one feels closer?');
    const card = (name, size, done) => {
      const spots = Array.from({ length: size }, (_, i) => el('i', { className: i < done ? 'on' : '' })), start = done;
      const b = button(`Stamp the ${name} card`, () => {
        spots[done++].className = 'on';
        tone(200 + done * 40, .1);
        if (done === size) { b.disabled = true; good(); }
        out.textContent = done === size ? 'Free wash. It took 8 stamps, like the other card.' : `The ${name} card has ${size - done} to go.`;
        play('stamps');
      }, start);
      return [el('div', { className: 'card' }, ...spots), b];
    };
    return [...card('empty', 8, 0), ...card('started', 10, 2), out];
  },

  17() {
    let day = 0, streak = 0, ice = 2;
    const days = Array.from({ length: 14 }, (_, i) => el('i', { textContent: i + 1 })), out = say('Two weeks, two freezes. Skip a day and see what it costs.');
    const next = kind => {
      if (day === 14) { days.forEach(d => d.className = ''); day = 0; streak = 0; ice = 2; }
      let text;
      if (kind === 'hit') { streak++; tone(300 + streak * 30, .12); text = `${streak} in a row.`; }
      else if (ice) { ice--; kind = 'ice'; tone(900, .2, 'sine'); text = `Frozen. Your ${streak}-day streak is safe, with ${ice} ${ice === 1 ? 'freeze' : 'freezes'} left.`; }
      else { kind = 'gone'; tone(110, .3, 'sawtooth', .07); text = streak ? `No freezes left. ${streak} days gone. Would you come back tomorrow?` : 'Nothing left to lose, and no reason to return.'; streak = 0; }
      days[day++].className = kind;
      out.textContent = text + (day === 14 ? ' That is two weeks. The next press starts over.' : '');
      play('days');
    };
    return [el('div', { className: 'days' }, ...days), el('div', { className: 'row' }, button('Play today', () => next('hit')), button('Skip a day', () => next('skip'), true)), out];
  },

  23() {
    let floor = 0, bag = 0, home = 0;
    const out = say('The bag is at risk. What you bring home is not.'), info = el('p');
    const risk = () => Math.min(80, 8 + floor * 7), prize = () => Math.round(10 * 1.5 ** floor);
    const homeward = button('Go home', () => { home += bag; out.textContent = `You brought home ${bag} gold from floor ${floor}.`; bag = floor = 0; good(); show(); }, true);
    const show = () => { info.textContent = `Floor ${floor}. Bag ${bag}, home ${home}. The next floor pays ${prize()} with a ${risk()}% risk.`; homeward.disabled = !floor; };
    const deeper = button('One floor deeper', () => {
      if (Math.random() * 100 < risk()) { const kept = Math.floor(bag / 2); home += kept; out.textContent = `You fell on floor ${floor + 1}. Half the bag is gone and ${kept} made it home.`; bag = floor = 0; tone(110, .35, 'sawtooth', .07); }
      else { const p = prize(); bag += p; floor++; out.textContent = `+${p} gold. Deeper?`; tone(300 + floor * 60, .14); }
      show(); play('floors');
    });
    show();
    return [info, el('div', { className: 'row' }, deeper, homeward), out];
  },
};

/* Personal readout */
const names = {
  hits: ['hits', 'the hit button. That is feedback that means something', 1], chests: ['chests', 'the chests. That is bad luck insurance and a surprise', 6],
  timing: ['timing tries', 'the timing game. That is instant retry, helped by near misses', 8], goals: ['work presses', 'the three bars. Those are overlapping goals', 11],
  stamps: ['stamps', 'the stamp cards. That is a head start', 12], days: ['days', 'the streak calendar. That is a streak that forgives', 17],
  floors: ['floors', 'the dungeon. That is betting what you earned', 23],
};
function verdict() {
  const own = Math.max(0, state.punched.length - 2), minutes = Math.floor(state.seconds / 60);
  const top = Object.entries(state.plays).filter(([k]) => names[k]).sort((a, b) => b[1] - a[1])[0], v = $('verdict');
  if (own < 3 && !top) v.textContent = 'Nothing yet. Punch a few holes or play with the toys in the guide, then come back and see which mechanic worked on you.';
  else if (top && top[1] > own) v.replaceChildren(`Mostly ${names[top[0]][1]}, `, el('a', { href: `#m${names[top[0]][2]}`, textContent: `mechanic ${names[top[0]][2]}` }), '.');
  else v.replaceChildren(`Mostly the board. You opened ${own} ${own === 1 ? 'hole' : 'holes'} to see what was underneath. That is `, el('a', { href: '#m4', textContent: 'uncertain success' }), ' and ', el('a', { href: '#m13', textContent: 'an unfinished set' }), '.');
  $('stats').replaceChildren(...[[minutes || '<1', minutes === 1 ? 'minute here' : 'minutes here'], [own, 'holes punched'], ...Object.entries(state.plays).filter(([k]) => names[k]).map(([k, n]) => [n, names[k][0]])]
    .map(([n, t]) => el('div', {}, el('dt', { textContent: t }), el('dd', { textContent: n }))));
}
setInterval(() => { if (!document.hidden) { state.seconds++; if (state.seconds % 10 === 0) { save(); verdict(); } } }, 1000);
$('reset').onclick = () => {
  Object.assign(state, fresh(), { sound: state.sound, punched: [9, 14] });
  save(); drawBoard(); greet(); verdict();
  $('board').scrollIntoView();
};

/* Guide */
const colours = ['#ffffff', '#ff8db4', '#ff9a3d', '#3fd0b0', '#b7a4ff', '#ffcf1f', '#ffffff', '#ff8db4', '#ffcf1f', '#ffffff'];
function drawGuide(sections) {
  $('guide').append(...sections.map((s, i) => {
    const part = el('section', { className: 'part' });
    part.style.setProperty('--bg', colours[i % colours.length]);
    const h2 = el('h2', { textContent: s.title });
    if (!s.mechanics.length) { part.append(el('div', { className: 'plain' }, h2, el('div', { className: 'prose', innerHTML: render(s.intro) }))); return part; }
    part.append(h2, el('ul', { className: 'list' }, ...s.mechanics.map(m => el('li', {}, el('a', { href: `#m${m.n}`, textContent: `${m.n}. ${m.name}` })))));
    for (const m of s.mechanics) {
      const side = el('div', { className: 'side' }, el('h3', {}, el('span', { textContent: m.n }), m.name), el('p', { className: 'line', textContent: m.line }), el('p', { className: 'ev', textContent: `Evidence: ${m.evidence}` }));
      if (toys[m.n]) side.append(el('div', { className: 'toy' }, ...toys[m.n]()));
      side.append(el('a', { className: 'back', href: '#board', textContent: 'Back to the board' }));
      part.append(el('article', { className: 'mech', id: `m${m.n}` }, side, el('div', { className: 'prose', innerHTML: render(m.body) })));
    }
    return part;
  }));
  const seen = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { state.last = +e.target.id.slice(1); save(); } }), { rootMargin: '-45% 0px -45% 0px' });
  document.querySelectorAll('.mech').forEach(m => seen.observe(m));
}

try {
  const r = await fetch('GUIDE.md');
  if (!r.ok) throw new Error(r.status);
  const guide = parse(await r.text());
  mechanics = guide.mechanics;
  drawBoard(); greet(); verdict(); drawGuide(guide.sections);
  narrow.addEventListener('change', drawBoard);
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
} catch (e) {
  console.error(e);
  $('slip').replaceChildren(el('p', {}, 'The guide did not load. ', el('a', { href: 'GUIDE.md', textContent: 'Open it as a plain file' }), '.'));
}
