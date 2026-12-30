import { el, calm, pct, state, save, tone, good, play } from './shared.js';
import { chestOdds } from './odds.js';

/* Toys. Keyed by mechanic number, listed in playable.js. Each returns the nodes that go inside its panel. */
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

state.last = +document.querySelector('[data-mechanic]').dataset.mechanic;
save();
document.querySelectorAll('[data-toy]').forEach(box => box.append(...toys[box.dataset.toy]()));
