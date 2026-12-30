---
title: Prices and money
sees: 'Players are either broke or have more money than they can spend.'
---

Every game with coins, wood or experience points is a set of taps and drains. A tap adds something: a sale, a quest, a monster. A drain takes it away for good: repairs, rent, upgrades, a used potion. When the taps run faster than the drains, money stops meaning anything. When the drains win, players feel stuck.

**Do it in this order:**

1. **Write the table.** List every tap and every drain, with how much each moves in a minute of normal play. Most money problems are visible here, before anyone plays.
2. **Price in minutes, not in coins.** Decide that the next pickaxe should take six minutes to earn. Then the price is six times what a player earns in a minute at that point. When income changes, prices follow.
3. **Let prices grow faster than income.** The usual rule is `price = first price × growth^owned`. AdVenture Capitalist grows the price of its first business by 7% each time ([Anthony Pecorella](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i)). At 7%, a price doubles every 10 purchases. At 15%, every 5.
4. **Give every price a rival.** One thing to buy is a queue. Two good things and money for one of them is a choice.
5. **Keep a drain that never runs dry.** Upgrades end. Repairs, rent, bait and rare looks do not.

**Start with:** something to buy every 2 to 3 minutes in the first quarter of an hour, and every 10 to 15 minutes later. Players should be able to afford about half of what they want.

### When one choice beats all the others

Put every weapon, card or crop in one table with what it costs and what it gives. If one gives more for the same cost, players will find it and stop using the rest. Lower what it gives or raise what it costs. A choice between two effects should cost a little more than either effect alone, because the choice is worth something too.

If you can record games, record two numbers for each item: how often it is picked when offered, and how often it is in a winning run. The makers of Slay the Spire balanced their cards that way ([Game Developer](https://www.gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)). Rarely picked means nobody wants it. Nearly always in winning runs means it is too strong.

### Let a script play first

Ask your AI for this before you tune by hand:

```text
Read the prices, rewards and upgrade costs in my game. Write a small script that plays two players for 10 hours: one who always buys the cheapest useful thing, and one who saves for the most expensive.

Print a table with one row for every 10 minutes: money, income per minute, what was bought and how long the player waited for it. Mark every wait over 15 minutes, every stretch where nothing is worth buying, and every item neither player ever buys.

Do not change any numbers yet. Tell me the three you would change first, and why.
```

A script finds dead ends and useless items. It cannot tell you if saving up is exciting. For that, watch someone play.
