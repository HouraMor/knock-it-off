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
  pantry: [[-11.5, -7.2], [10.5, -14.1], [-9.1, -15.4], [-14.9, -4]],
  study: [[12.5, -15.2], [-12.7, -10.1], [11.8, -11.4], [-10.8, -15.5]],
  greenhouse: [[-16.6, -9.2], [13, -9.8], [5.4, -16.1], [-12.4, -7.8]],
  aquarium: [[-10.3, -9.4], [13.3, -7.1], [-4.5, -11.1], [-10.8, -15.5], [14.9, -6.9]],
  grandma: [[16.5, -11.3], [-9.6, -15.4], [15.5, -6.1], [-17.1, -9.2], [13.8, -13.3]],
};

describe.each(LEVELS)('$name', (level) => {
  it('can be finished with three stars', () => {
    const shots: Vec[] = SOLUTIONS[level.id].map(([x, y]) => ({ x, y }));
    expect(play(level, shots).round.stars).toBe(3);
  });
});
