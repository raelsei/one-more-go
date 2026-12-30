// Reads GUIDE.md. Handles only the Markdown that file uses.
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const inline = s => esc(s)
  .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>')
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\*(.+?)\*/g, '<em>$1</em>')
  .replace(/\((\d{1,2})\)/g, (all, n) => n >= 1 && n <= 24 ? `<a class="ref" href="#m${n}" aria-label="Mechanic ${n}">${n}</a>` : all);

const cells = row => row.replace(/^\||\|$/g, '').split('|').map(c => inline(c.trim()));

export function render(md) {
  const out = [];
  let list = '';
  const close = () => { if (list) out.push(`</${list}>`); list = ''; };
  const lines = md.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i], item = line.match(/^(-|\d+\.) (.+)/), head = line.match(/^### (.+)/);
    if (item) {
      const tag = item[1] === '-' ? 'ul' : 'ol';
      if (list !== tag) { close(); out.push(`<${tag}>`); list = tag; }
      out.push(`<li>${inline(item[2])}</li>`);
      continue;
    }
    close();
    if (head) out.push(`<h3>${inline(head[1])}</h3>`);
    else if (line.startsWith('|')) {
      const rows = [];
      while (lines[i]?.startsWith('|')) rows.push(cells(lines[i++]));
      const [top, , ...body] = rows;
      out.push('<div class="scroll" tabindex="0" role="region" aria-label="Retention table"><table><thead><tr>' + top.map(c => `<th scope="col">${c}</th>`).join('') + '</tr></thead><tbody>'
        + body.map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map(c => `<td>${c}</td>`).join('')}</tr>`).join('') + '</tbody></table></div>');
    } else if (line.trim()) out.push(`<p>${inline(line)}</p>`);
  }
  close();
  return out.join('\n');
}

export function parse(md) {
  const sections = md.split(/^## /m).slice(1).map(part => {
    const [title, ...rest] = part.split('\n');
    const [intro, ...items] = rest.join('\n').split(/^### (?=\d+\. )/m);
    const mechanics = items.map(item => {
      const [, n, name, line, evidence, body] = item.match(/^(\d+)\. (.+)\n\n\*(.+)\*\n\nEvidence: (.+)\n\n([\s\S]+)$/);
      return { n: +n, name, line, evidence, body: body.trim() };
    });
    return { title, intro: intro.trim(), mechanics };
  });
  return { sections, mechanics: sections.flatMap(s => s.mechanics) };
}

// Chance p per attempt, guaranteed on attempt number `pity`.
export function chestOdds(p, pity) {
  const averageChests = (1 - (1 - p) ** pity) / p;
  return { averageChests, realRate: 1 / averageChests, reachesPity: (1 - p) ** (pity - 1) };
}
