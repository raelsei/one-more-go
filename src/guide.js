import { getCollection } from 'astro:content';

export const base = import.meta.env.BASE_URL;

// File names carry the number and the address: 08-instant-retry.md is mechanic 8 at /mechanics/instant-retry/.
export const mechanics = (await getCollection('mechanics'))
  .map(entry => ({ ...entry.data, entry, n: +entry.id.slice(0, 2), slug: entry.id.slice(3), href: `${base}mechanics/${entry.id.slice(3)}/` }))
  .sort((a, b) => a.n - b.n);

// Turns "(8)" in the text into a link to mechanic 8.
export const linkNumbers = html => html.replace(/\((\d{1,2})\)/g, (all, n) => {
  const m = mechanics[n - 1];
  return m ? `<a class="ref" href="${m.href}" aria-label="Mechanic ${n}: ${m.name}">${n}</a>` : all;
});

// Pages around the mechanics: 3-prices-and-money.md is at /prices-and-money/.
export const sections = (await getCollection('sections'))
  .map(entry => ({ ...entry.data, entry, slug: entry.id.slice(2), href: `${base}${entry.id.slice(2)}/` }))
  .sort((a, b) => a.entry.id.localeCompare(b.entry.id));
