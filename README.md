# Fun or Hook?

What keeps people playing, and when does it turn into a hook? This project checks 20 common game mechanics against published research, and says how to use each one without exploiting players.

## The short answer

- **Most engaging mechanics are not shown to be addictive.** For 14 of the 20 we found no addiction study at all. Four more have studies, but about enjoyment, motivation or performance.
- **Two deserve care.** Near-misses ("So Close") have conflicting evidence. Random rewards ("The Surprise Reward") are linked to problem gambling when they are sold for money.

"No study found" means our search did not find one. It does not prove the mechanic is harmless.

## All 20

| # | Mechanic | Evidence | Keep it fair |
| --- | --- | --- | --- |
| 1 | Risk and Reward | Design craft | Leave the safe route worth taking, and show the danger before the choice. |
| 2 | Press Your Luck | Design craft | Never let the pot be money, or anything bought with money. |
| 3 | The Combo Meter | Tested, not for addiction | More feedback is not always better. Stop before extreme. |
| 4 | Perfect Timing | Design craft | Offer a wider window as an accessibility option. |
| 5 | Pick One of Three | Tested, not for addiction | Pick the number by playtesting. Do not sell rerolls. |
| 6 | Synergy | Design craft | Let players find the combos in play, not in a shop. |
| 7 | Hard Counters | Design craft | Do not sell the counter to a problem you created. |
| 8 | One Resource, Two Uses | Design craft | Refill it through play, never through a purchase. |
| 9 | Telegraphed Danger | Design craft | Give each cue both a visual and a sound. |
| 10 | The Power Spike | Design craft | Let players earn the spike rather than buy it. |
| 11 | The Comeback | Tested, not for addiction | Tell players the help exists. |
| 12 | The Closing Space | Design craft | Do not start the next match automatically. |
| 13 | So Close | Disputed | Show true progress in a skill game. Never fake it, and never put a purchase on that screen. |
| 14 | Instant Retry | Design craft | Make quitting as quick as retrying. |
| 15 | The Surprise Reward | Linked to harm | Never sell the roll. Publish the odds, including the guarantee. |
| 16 | Race Your Ghost | Tested, not for addiction | Let players switch the ghost off. |
| 17 | The Hidden Shortcut | Design craft | Hide a delight, not something players need. |
| 18 | Tension and Release | Design craft | Save the game at every rest. |
| 19 | Tools That Open the World | Design craft | Mark seen places on the map, so a break does not cost progress. |
| 20 | Systems That Collide | Design craft | Leave harmless exploits in. |

The findings, sources and game examples are in [`mechanics.js`](mechanics.js), and easier to read on the page.

## What research says about gaming addiction

- **It is a recognised condition, and it is not the same as playing a lot.** The WHO defines [gaming disorder](https://www.who.int/standards/classifications/frequently-asked-questions/gaming-disorder) by loss of control, gaming taking priority over other things, and continuing despite harm, normally over at least 12 months.
- **It affects a small share of people, and nobody knows the exact number.** A [meta-analysis of 53 studies](https://doi.org/10.1177/0004867420962851) estimated 3.05%, or 1.96% in the better-sampled studies, with a range of 0.19% to 17.12%. The choice of questionnaire explained 77% of the variation. A [preregistered set of four surveys](https://doi.org/10.1176/appi.ajp.2016.16020224) put it between 0.3% and 1.0%.
- **Play time alone says little.** With real play data from [38,935 players](https://doi.org/10.1098/rsos.220411), researchers found little to no evidence that time spent playing changes well-being.
- **Paid random rewards are the clearest concern.** Loot box spending correlates with problem gambling at [r = 0.26 across 15 studies](https://doi.org/10.1080/14459795.2021.1914705). It is still unclear whether loot boxes cause the problem or attract people who already have it.
- **Limiting hours is not a proven fix.** After China capped play time for minors in 2019, [data covering 7 billion hours](https://doi.org/10.1038/s41562-023-01669-8) showed no credible drop in heavy play.

## What regulators target

They target how games charge, more than how they play:

- In January 2025 the US FTC announced a [$20 million settlement](https://www.pcgamer.com/games/rpg/ftc-says-genshin-impact-deceived-children-and-orders-its-publisher-to-pay-a-usd20-million-fine-and-stop-selling-loot-boxes-to-kids) with the maker of Genshin Impact. It bars selling loot boxes to under-16s without a parent's consent.
- On 11 November 2026 the European Commission [proposed the Digital Fairness Act](https://www.gamedeveloper.com/business/european-union-proposes-digital-fairness-act-which-could-have-major-effects-on-game-development). According to press reports it would ban paid loot boxes for minors and require published odds. It is a proposal, not law.

## Use it

Open `index.html` in a browser. There is nothing to install or build.

The page includes a chest calculator. With a 5% chance and a guarantee on chest 30, the real rate is 6.4%, and 22.6% of jackpots come from the guarantee.

```sh
node --test
```

## How it was checked

Studies were read mainly as abstracts, not full papers, and the search was not a systematic review. Game examples were checked against Wikipedia, press coverage and a Valve talk; the two without a source (Pokémon and Trackmania) are marked. Checked on 31 December 2026.

Found a study we missed, or a mistake? Open an issue or edit `mechanics.js` with a link to the source.

## License

[MIT](LICENSE). This is not medical advice.
