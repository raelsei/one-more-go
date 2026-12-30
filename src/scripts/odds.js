// Chance p per attempt, guaranteed on attempt number `pity`.
export function chestOdds(p, pity) {
  const averageChests = (1 - (1 - p) ** pity) / p;
  return { averageChests, realRate: 1 / averageChests, reachesPity: (1 - p) ** (pity - 1) };
}
