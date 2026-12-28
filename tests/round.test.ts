import { describe, expect, it } from 'vitest';
import { LEVELS, type LevelDef } from '../src/levels';
import { CAT_R, FLOOR_Y, predictPath } from '../src/physics';
import { Round } from '../src/round';
import { play } from './play';

const base: LevelDef = {
  id: 'test', name: 'Test', hint: '', wall: ['#000', '#000'], pounces: 3, seconds: 45,
  stars: [10, 20, 30], catX: 200, platforms: [], items: [],
};
const run = (round: Round, seconds: number) => {
  for (let i = 0; i < seconds * 60; i++) round.step();
};

describe('a level before the first pounce', () => {
  it.each(LEVELS)('$name stands still, scores nothing and keeps the timer stopped', (level) => {
    const round = new Round(level);
    const start = round.room.items.map((i) => i.body.position.x);
    run(round, 5);
    expect(round.score).toBe(0);
    expect(round.timeLeft).toBe(level.seconds);
    expect(round.room.items).toHaveLength(level.items.length);
    round.room.items.forEach((item, i) =>
      expect(Math.abs(item.body.position.x - start[i])).toBeLessThan(1),
    );
  });
});

describe('pouncing', () => {
  it('follows the previewed path', () => {
    const round = new Round(base);
    const v = { x: 9, y: -14 };
    const path = predictPath(round.room.cat.position, v, 40);
    round.pounce(v);
    for (const p of path) {
      round.step();
      expect(Math.hypot(round.room.cat.position.x - p.x, round.room.cat.position.y - p.y)).toBeLessThan(4);
    }
  });

  it('is refused in mid-air and when none are left', () => {
    const round = new Round(LEVELS[0]);
    run(round, 0.5);
    expect(round.pounce({ x: 0, y: -12 })).toBe(true);
    round.step();
    expect(round.pounce({ x: 0, y: -12 })).toBe(false);
    expect(round.pouncesLeft).toBe(LEVELS[0].pounces - 1);
  });

  it('jumps up through a shelf, lands on it, and can drop back down', () => {
    const level: LevelDef = {
      ...base,
      platforms: [{ x: 50, y: 400, w: 300, style: 'shelf' }],
      items: [{ kind: 'bowl', x: 90, on: 0 }, { kind: 'mug', x: 320, on: 0 }],
    };
    const round = new Round(level);
    run(round, 0.5);
    round.pounce({ x: 0, y: -15 });
    run(round, 3);
    expect(Math.abs(round.room.cat.position.y - (400 - CAT_R))).toBeLessThan(3);
    round.pounce({ x: 0, y: 5 });
    run(round, 2);
    expect(Math.abs(round.room.cat.position.y - (FLOOR_Y - CAT_R))).toBeLessThan(3);
  });
});

describe('the end of a round', () => {
  it('comes when the time is up, with footsteps first', () => {
    const level: LevelDef = {
      ...base, platforms: [{ x: 900, y: 400, w: 200, style: 'shelf' }],
      items: [{ kind: 'mug', x: 1000, on: 0 }],
    };
    const { events } = play(level, [{ x: 0, y: -5 }]);
    expect(events.some((e) => e.type === 'footstep')).toBe(true);
    expect(events[events.length - 1]).toMatchObject({ type: 'end', reason: 'time', stars: 0 });
  });

  it('comes when the pounces run out', () => {
    const level: LevelDef = {
      ...base, platforms: [{ x: 900, y: 400, w: 200, style: 'shelf' }],
      items: [{ kind: 'mug', x: 1000, on: 0 }],
    };
    const { events } = play(level, Array(3).fill({ x: 0, y: -5 }));
    expect(events[events.length - 1]).toMatchObject({ type: 'end', reason: 'pounces' });
  });

  it('scores each object once and never scores after the end', () => {
    for (const level of LEVELS) {
      const { round, events } = play(level, Array(5).fill({ x: 14, y: -14 }));
      const awards = events.filter((e) => e.type === 'award');
      expect(awards.length).toBeLessThanOrEqual(level.items.length);
      const total = awards.reduce((n, e) => n + (e.type === 'award' ? e.points : 0), 0);
      expect(round.score).toBe(total);
      const final = round.score;
      run(round, 2);
      expect(round.score).toBe(final);
    }
  });
});
