# One More Go

24 game mechanics that keep people playing: why each one holds, how to build it, and which numbers to start with. Taken from research and from games that do it well.

- **Play it:** [koray.dev/one-more-go](https://koray.dev/one-more-go/). It starts as a boring game about a full stop. Each time you lose you add one of nine mechanics, and you feel what it does. All 24 also have their own page with a toy or an animation.
- **Read it:** every mechanic is a Markdown file in [src/content/mechanics](src/content/mechanics), with sources.

## What is inside

| Part | Mechanics |
| --- | --- |
| The first minute | Feedback, curiosity, forgiving controls |
| One more round | Uncertain success, surprise rewards, bad luck insurance, near misses, instant retry, difficulty, losing runs |
| One more lap | Overlapping goals, head starts, sets, unfinished business, two-part days, builds |
| Back tomorrow | Streaks, daily jobs, clean slates, messages |
| For months | Skill, freedom and connection, making things, betting what you earned, other people |

After those come ten recipes (from roguelike to tower defence), prices and money, retention benchmarks and a short list of myths. Every mechanic says how strong its evidence is.

## Use it with an AI

[SKILL.md](SKILL.md) teaches a coding agent to find out why players stop and to build the mechanic that fixes it. In Claude Code, Codex, Cursor and others:

```bash
npx skills add raelsei/one-more-go
```

Without an agent, every mechanic page has a button that copies a ready request.

## Change it

The site is built with [Astro](https://astro.build) from the Markdown files. Edit one, push to `main`, and the page updates by itself. Publishing stops if a mechanic is missing one of its fields.

- `src/content/mechanics/`: one file per mechanic. `08-instant-retry.md` is number 8, at `/mechanics/instant-retry/`.
- `src/content/sections/`: the start, recipes, prices, benchmarks and myths on the home page. Writing `(8)` there links to mechanic 8.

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
