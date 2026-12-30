import { $ } from './shared.js';
const rows = [...$('complaints').children];
$('ask').oninput = e => {
  const words = e.target.value.toLowerCase().split(/\s+/).filter(Boolean);
  let n = 0;
  for (const row of rows) if (!(row.hidden = !words.every(w => row.dataset.words.includes(w)))) n++;
  $('found').textContent = !words.length ? '' : n ? `${n} ${n === 1 ? 'match' : 'matches'}` : 'Nothing with that word. Try a shorter one.';
};
