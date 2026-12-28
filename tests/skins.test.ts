import { expect, it } from 'vitest';
import { LEVELS } from '../src/levels';
import { SKINS, newlyUnlocked, skinFor, totalStars } from '../src/skins';
import { Progress } from '../src/storage';

it('has one free cat, and every other cat can be earned', () => {
  expect(new Set(SKINS.map((s) => s.id)).size).toBe(SKINS.length);
  expect(SKINS.filter((s) => s.stars === 0)).toHaveLength(1);
  SKINS.slice(1).forEach((s, i) => expect(s.stars).toBeGreaterThan(SKINS[i].stars));
  expect(SKINS[SKINS.length - 1].stars).toBeLessThanOrEqual(LEVELS.length * 3);
});

it('falls back to the first cat when the choice is locked or unknown', () => {
  expect(skinFor('persian', 6).id).toBe('persian');
  expect(skinFor('persian', 5).id).toBe('ginger');
  expect(skinFor('dog', 30).id).toBe('ginger');
});

it('reports each cat once, when its star count is reached', () => {
  expect(newlyUnlocked(2, 3).map((s) => s.id)).toEqual(['tuxedo']);
  expect(newlyUnlocked(3, 3)).toEqual([]);
  expect(newlyUnlocked(5, 9).map((s) => s.id)).toEqual(['persian', 'siamese']);
});

it('counts stars across levels and remembers the chosen cat', () => {
  const data = new Map<string, string>();
  const store = {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
  const p = new Progress(store);
  p.record('kitchen', { score: 900, stars: 3 });
  p.record('study', { score: 900, stars: 2 });
  p.record('removed-level', { score: 900, stars: 3 });
  p.skin = 'tuxedo';
  expect(totalStars(p, LEVELS)).toBe(5);
  expect(new Progress(store).skin).toBe('tuxedo');
});

it('spreads the cats over the whole game, with a few stars to spare for the last one', () => {
  const costs = SKINS.map((s) => s.stars);
  costs.slice(1).forEach((n, i) => expect(n - costs[i]).toBeLessThanOrEqual(15));
  expect(costs[costs.length - 1]).toBeGreaterThan(LEVELS.length * 3 * 0.8);
  expect(costs[costs.length - 1]).toBeLessThanOrEqual(LEVELS.length * 3 - 5);
});
