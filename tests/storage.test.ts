import { expect, it } from 'vitest';
import { LEVELS } from '../src/levels';
import { Progress, parseSave } from '../src/storage';

const memory = () => {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
};

it('keeps the best result across reloads', () => {
  const store = memory();
  const p = new Progress(store);
  expect(p.record('kitchen', { score: 500, stars: 2 })).toBe(true);
  expect(p.record('kitchen', { score: 200, stars: 1 })).toBe(false);
  expect(new Progress(store).best('kitchen')).toEqual({ score: 500, stars: 2 });
});

it('unlocks the next level only after a star', () => {
  const p = new Progress(memory());
  expect(LEVELS.map((_, i) => p.unlocked(LEVELS, i))).toEqual(LEVELS.map((_, i) => i === 0));
  p.record(LEVELS[0].id, { score: 50, stars: 0 });
  expect(p.unlocked(LEVELS, 1)).toBe(false);
  p.record(LEVELS[0].id, { score: 200, stars: 1 });
  expect(p.unlocked(LEVELS, 1)).toBe(true);
});

it('survives a damaged save or blocked storage', () => {
  for (const bad of ['{oops', 'null', '[]', '{"best":{"kitchen":{"score":"x"}}}', '{"best":3}']) {
    expect(parseSave(bad)).toEqual({ best: {}, muted: false, skin: 'ginger' });
  }
  const blocked = () => { throw new Error('blocked'); };
  const p = new Progress({ getItem: blocked, setItem: blocked });
  expect(() => p.record('kitchen', { score: 500, stars: 2 })).not.toThrow();
});
