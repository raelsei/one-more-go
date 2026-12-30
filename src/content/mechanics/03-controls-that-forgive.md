---
name: "Controls that forgive"
line: "When a player says \"but I pressed it!\", they are right."
sees: 'Players say "but I pressed it!"'
words: 'controls, jump, input, unfair, clumsy, frustrating'
evidence: Craft
part: The first minute
---

**Why it holds:** Players who blame themselves try again. Players who blame the game close it. Small hidden allowances make mistakes feel fair.

**How to build it:**
- Allow a jump for a moment after the player leaves the ledge.
- Remember a button pressed slightly early and use it when it becomes valid.
- Make the player's hurt box smaller than the art, and pickups larger.

**Start with:** 100 ms of late jump, 100 ms of button memory, a hurt box 20% smaller than the art.

**What the evidence says:** Celeste does this on purpose. You can jump just after leaving a ledge, and wall jump from 2 pixels away, or about 5 for the harder super wall jump ([Maddy Thorson](https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html)). Response time matters too: high latency lowered both performance and experience ([2023 experiment](https://doi.org/10.1145/3611070)).

**When it fails:** Players notice the help. They should think "I did it", not "the game let me".
