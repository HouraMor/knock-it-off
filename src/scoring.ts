import type { ItemKind } from './levels';

export const POINTS: Record<ItemKind, number> = {
  mug: 50,
  vase: 100,
  pot: 150,
  book: 20,
  yarn: 30,
  bowl: -200,
  gnome: 120,
  castle: 80,
  lantern: 90,
  snowman: 110,
  piggy: 300,
};

export const COMBO_WINDOW = 1.5; // seconds
export const MAX_MULTIPLIER = 5;

export interface Award {
  points: number;
  multiplier: number;
}

/** Adds up points. Hits close together raise the multiplier; penalties reset it. */
export class ScoreKeeper {
  score = 0;
  bestCombo = 0;
  private multiplier = 0;
  private lastHit = -Infinity;

  hit(base: number, time: number): Award {
    if (base < 0) {
      this.score += base;
      this.multiplier = 0;
      this.lastHit = -Infinity;
      return { points: base, multiplier: 1 };
    }
    const chained = time - this.lastHit <= COMBO_WINDOW;
    this.multiplier = chained ? Math.min(this.multiplier + 1, MAX_MULTIPLIER) : 1;
    this.lastHit = time;
    this.bestCombo = Math.max(this.bestCombo, this.multiplier);
    const points = base * this.multiplier;
    this.score += points;
    return { points, multiplier: this.multiplier };
  }
}

export function starsFor(score: number, thresholds: readonly number[]): number {
  return thresholds.filter((t) => score >= t).length;
}
