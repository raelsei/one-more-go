---
name: "Instant retry"
line: "Every second between losing and trying again is an exit door."
sees: 'People quit on the game over screen.'
words: 'restart, respawn, loading, death, slow, quit'
evidence: Craft
part: One more round
---

**Why it holds:** The new attempt starts while the rhythm is still in the player's hands. Losing becomes information instead of punishment.

**How to build it:**
- One button, new attempt, in under a second.
- Do not reload the scene. Reset the state in memory.
- In longer runs, turn the loss into progress: new dialogue or a small permanent gain.
- Show a trace of the last attempt, so players can race their own ghost.

**Start with:** 800 ms from losing to being in control. Death animations can always be skipped.

**What the evidence says:** The Super Meat Boy team chose quick restarts and short levels to keep a hard game from being frustrating ([Wikipedia](https://en.wikipedia.org/wiki/Super_Meat_Boy)). God Mode in Hades starts at 20% damage resistance and adds 2% per death, up to 80%, so every loss makes the next try easier ([Inverse](https://www.inverse.com/gaming/hades-god-mode-interview)). Players who raced a slightly improved version of themselves performed better without losing motivation ([2018](https://doi.org/10.1145/3173574.3173982)).

**When it fails:** There is nothing to learn between one attempt and the next.
