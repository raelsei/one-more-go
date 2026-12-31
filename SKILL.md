---
name: one-more-go
description: Find out why players stop and build the mechanic that keeps them. Use when a game is boring, repetitive, too hard or too easy, when people quit early or do not come back, when rewards, prices, upgrades or the economy feel wrong, or when planning the loop of a new game.
---

# One more go

Turn "people stop playing" into one named mechanic at a time.

1. **Look first.** Play or read the loop: what the player does every second, every minute and every session, and where it ends. Find the real numbers in the code: win rate, time between rewards, seconds from losing to trying again, prices and income. Say which ones you measured and which ones you guessed.
2. **Find the cause.** Each file in `src/content/mechanics/` and `src/content/sections/` has a `sees:` line that describes a problem as a user would say it. A `words:` line below it has other words for the same thing. Run `grep -rE '^(sees|words):' src/content/` in this skill's folder and pick the one that explains most of what is wrong.
3. **Check the basics.** `03-controls-that-forgive`, `08-instant-retry` and `01-feedback-that-means-something` come before rewards, streaks and daily jobs. No reward saves a game that is not good to touch. For a new game, start from the closest recipe in `src/content/sections/2-recipes.md`.
4. **Read that one file** and apply it. "How to build it" has the parts, "Start with" the first numbers and "When it fails" the usual mistake. The label `evidence` says how sure it is: tell the user when it is only craft.
5. **Change one thing.** Put its numbers where the user can find and change them. Make it possible to switch the change off.
6. **Prove it.** Measure the same number again. For prices, use the script in `src/content/sections/3-prices-and-money.md`. Whether it is fun needs a person: tell the user exactly what to watch for, and never claim that players will like it.
7. Tell the user what you changed in plain words, and name the next mechanic you would try.

For light, effects, animation and camera use [name-the-look](https://github.com/raelsei/name-the-look). For maps, levels, enemies and characters use [walk-this-way](https://github.com/raelsei/walk-this-way). For sound, interface and accessibility use [loud-and-clear](https://github.com/raelsei/loud-and-clear).
