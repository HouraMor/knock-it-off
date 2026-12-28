import { describe, expect, it } from 'vitest';
import { COMBO_WINDOW, ScoreKeeper, starsFor } from '../src/scoring';

describe('ScoreKeeper', () => {
  it('raises the multiplier for quick hits, up to x5', () => {
    const k = new ScoreKeeper();
    const got = [0, 1, 2, 3, 4, 5].map((t) => k.hit(50, t).multiplier);
    expect(got).toEqual([1, 2, 3, 4, 5, 5]);
    expect(k.score).toBe(50 * (1 + 2 + 3 + 4 + 5 + 5));
    expect(k.bestCombo).toBe(5);
  });

  it('starts again after a pause', () => {
    const k = new ScoreKeeper();
    k.hit(50, 0);
    expect(k.hit(50, COMBO_WINDOW).multiplier).toBe(2);
    expect(k.hit(50, COMBO_WINDOW * 2 + 0.01).multiplier).toBe(1);
  });

  it('never multiplies a penalty, and a penalty ends the combo', () => {
    const k = new ScoreKeeper();
    k.hit(100, 0);
    k.hit(100, 0.1);
    expect(k.hit(-200, 0.2)).toEqual({ points: -200, multiplier: 1 });
    expect(k.hit(50, 0.3).multiplier).toBe(1);
    expect(k.score).toBe(100 + 200 - 200 + 50);
  });
});

it('gives stars at the exact threshold', () => {
  const t = [100, 200, 300];
  expect([-50, 99, 100, 200, 299, 300].map((s) => starsFor(s, t))).toEqual([0, 0, 1, 2, 2, 3]);
});
