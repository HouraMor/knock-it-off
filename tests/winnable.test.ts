import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/levels';
import type { Vec } from '../src/physics';
import { play } from './play';

// Found with `npm run solve`. If you change physics or a level, run it again.
const SOLUTIONS: Record<string, [number, number][]> = {
  kitchen: [[16.5, -10.5], [-11.1, -14.5], [-10.2, -5.1], [2.4, -19.3]],
  bookshelf: [[16.5, -10.5], [-11.1, -14.5], [-3, -14], [10.8, -16.8]],
  'living-room': [[9.3, -9.2], [-6.6, -16.3], [-3.5, -16.2], [10.1, -13.5]],
  fishbowl: [[12.5, -15.2], [-6.6, -16.3], [18.7, -7.1], [-14.2, -8.6]],
  'good-china': [[16.5, -10.5], [5.8, -14.2], [-9, -10.1], [6.3, -17.8], [-12.4, -7.3]],
};

describe.each(LEVELS)('$name', (level) => {
  it('can be finished with three stars', () => {
    const shots: Vec[] = SOLUTIONS[level.id].map(([x, y]) => ({ x, y }));
    expect(play(level, shots).round.stars).toBe(3);
  });
});
