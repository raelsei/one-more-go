# One More Go

24 game mechanics that keep people playing: why each one holds, how to build it, and which numbers to start with. Taken from research and from games that do it well.

- **Play it:** [koray.dev/one-more-go](https://koray.dev/one-more-go/). Punch a hole, get a mechanic. Seven of them are playable and the other 17 are animated.
- **Read it:** every mechanic is a Markdown file in [src/content/mechanics](src/content/mechanics), with sources.

## What is inside

| Part | Mechanics |
| --- | --- |
| The first minute | Feedback, curiosity, forgiving controls |
| One more round | Uncertain success, surprise rewards, bad luck insurance, near misses, instant retry, difficulty, losing runs |
| One more lap | Overlapping goals, head starts, sets, unfinished business, two-part days, builds |
| Back tomorrow | Streaks, daily jobs, clean slates, messages |
| For months | Skill, freedom and connection, making things, betting what you earned, other people |

After those come three recipes (roguelike, shop or farm, mobile puzzle), retention benchmarks and a short list of myths. Every mechanic says how strong its evidence is.

## Change it

The site is built with [Astro](https://astro.build) from the Markdown files. Edit one, push to `main`, and the page updates by itself. Publishing stops if a mechanic is missing one of its fields.

- `src/content/mechanics/`: one file per mechanic. `08-instant-retry.md` is number 8, at `/mechanics/instant-retry/`.
- `src/content/sections/`: the start, recipes, benchmarks and myths on the home page. Writing `(8)` there links to mechanic 8.

```bash
npm install
```

```bash
npm run dev
```

```bash
npm test
```

Found a better source or a wrong number? Open an issue with a link.

## License

[MIT](LICENSE). The fonts in `src/fonts/` are under the [Open Font License](public/OFL.txt).
