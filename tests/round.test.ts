import Matter from 'matter-js';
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
    // Measured from the platform each thing stands on, because some platforms move.
    const places = () =>
      round.room.items.map((it, i) => it.body.position.x - round.room.platforms[level.items[i].on].x);
    const start = places();
    run(round, 5);
    expect(round.score).toBe(0);
    expect(round.timeLeft).toBe(level.seconds);
    expect(round.room.items).toHaveLength(level.items.length);
    places().forEach((x, i) => expect(Math.abs(x - start[i])).toBeLessThan(1));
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

describe('treats', () => {
  it('give one extra pounce each, even on the last pounce', () => {
    const level: LevelDef = {
      ...base, pounces: 1, platforms: [{ x: 900, y: 400, w: 200, style: 'shelf' }],
      items: [{ kind: 'mug', x: 1000, on: 0 }], treats: [{ x: 200, y: 520 }],
    };
    const { round, events } = play(level, Array(5).fill({ x: 0, y: -12 }));
    expect(events.filter((e) => e.type === 'treat')).toHaveLength(1);
    expect(events.filter((e) => e.type === 'pounce')).toHaveLength(2);
    expect(round.treats).toHaveLength(0);
    expect(events[events.length - 1]).toMatchObject({ type: 'end', reason: 'pounces' });
  });
});

describe('cat beds', () => {
  const bed: LevelDef = { ...base, platforms: [{ x: 100, y: 590, w: 200, style: 'bed' }] };

  it('bounce the cat higher than it pounced, then let it settle', () => {
    const round = new Round({ ...bed, items: [{ kind: 'mug', x: 120, on: 0 }] });
    run(round, 0.5);
    round.pounce({ x: 0, y: -13 });
    const heights: number[] = [];
    let bounced = false;
    let top = 720;
    for (let i = 0; i < 60 * 6; i++) {
      round.step();
      if (round.drainEvents().some((e) => e.type === 'bounce') && !bounced) {
        heights.push(top);
        top = 720;
        bounced = true;
      }
      top = Math.min(top, round.room.cat.position.y);
    }
    heights.push(top);
    expect(bounced).toBe(true);
    expect(heights[1]).toBeLessThan(heights[0] - 40);
    expect(Math.abs(round.room.cat.position.y - (590 - CAT_R))).toBeLessThan(4);
    expect(round.ready).toBe(true);
  });

  it('are a soft landing for things that would break on the floor', () => {
    const level = (style: 'bed' | 'shelf'): LevelDef => ({
      ...base, catX: 600,
      platforms: [{ x: 100, y: 590, w: 200, style }, { x: 150, y: 200, w: 100, style: 'shelf' }],
      items: [{ kind: 'vase', x: 200, on: 1 }],
    });
    const drop = (style: 'bed' | 'shelf') => {
      const round = new Round(level(style));
      Matter.Body.setPosition(round.room.items[0].body, { x: 200, y: 300 });
      run(round, 2);
      return round.score;
    };
    expect(drop('shelf')).toBe(100);
    expect(drop('bed')).toBe(0);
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

  it.each(LEVELS)('scores each object in $name once and never after the end', (level) => {
    const { round, events } = play(level, Array(5).fill({ x: 14, y: -14 }));
    const awards = events.filter((e) => e.type === 'award');
    expect(awards.length).toBeLessThanOrEqual(level.items.length);
    const total = awards.reduce((n, e) => n + (e.type === 'award' ? e.points : 0), 0);
    expect(round.score).toBe(total);
    const final = round.score;
    run(round, 2);
    expect(round.score).toBe(final);
  });
});

describe('challenges', () => {
  const ride = { x: 300, y: 400, w: 300, style: 'shelf' as const, move: { dx: 100, seconds: 4 } };

  it('carries things and the cat on a moving shelf', () => {
    const round = new Round({ ...base, platforms: [ride], items: [{ kind: 'vase', x: 550, on: 0 }] });
    Matter.Body.setPosition(round.room.cat, { x: 350, y: 400 - CAT_R });
    run(round, 1); // a quarter of the way: furthest right
    expect(round.room.platforms[0].x).toBeCloseTo(400, 0);
    expect(Math.abs(round.room.cat.position.x - 450)).toBeLessThan(3);
    expect(Math.abs(round.room.items[0].body.position.x - 650)).toBeLessThan(3);
    expect(ride.x).toBe(300); // the level itself is not changed
  });

  it('gives a sitting cat a ride on the robot vacuum', () => {
    const round = new Round({
      ...base, catX: 400, platforms: [{ x: 200, y: 606, w: 120, style: 'vacuum', move: { dx: 200, seconds: 8 } }],
    });
    run(round, 2);
    expect(round.room.cat.position.y).toBeCloseTo(606 - CAT_R, 0);
    expect(round.room.cat.position.x).toBeGreaterThan(430);
    expect(round.ready).toBe(true);
  });

  it.each([
    { wind: [{ x: 0, y: 0, w: 1280, h: 640, gx: 0.6 }] },
    { wind: [{ x: 250, y: 0, w: 200, h: 640, gy: -1.8 }] },
    { gravity: 0.45 },
  ])('keeps the preview right with %j', (extra) => {
    const round = new Round({ ...base, ...extra });
    const v = { x: 7, y: -11 };
    const path = predictPath(round.room.cat.position, v, 40, extra);
    round.pounce(v);
    for (const p of path) {
      round.step();
      expect(Math.hypot(round.room.cat.position.x - p.x, round.room.cat.position.y - p.y)).toBeLessThan(6);
    }
  });

  it('lets the cat rest in the wind', () => {
    const round = new Round({
      ...base, wind: [{ x: 0, y: 0, w: 1280, h: 640, gx: 0.9 }],
      platforms: [{ x: 0, y: 100, w: 100, style: 'shelf' }], items: [{ kind: 'mug', x: 50, on: 0 }],
    });
    round.pounce({ x: 3, y: -8 });
    run(round, 3);
    expect(round.ready).toBe(true);
  });

  it('ends the round when the dog wakes up, and only then', () => {
    const quiet = play({ ...base, dogs: [800] }, [{ x: -4, y: -8 }]);
    expect(quiet.events.some((e) => e.type === 'wake')).toBe(false);
    const loud = play({ ...base, dogs: [500] }, [{ x: 7, y: -7 }]);
    expect(loud.events.filter((e) => e.type === 'wake')).toHaveLength(1);
    expect(loud.events.find((e) => e.type === 'end')).toMatchObject({ reason: 'dog' });
  });

  it('breaks a piggy bank on the third hard hit, and pays only then', () => {
    const level: LevelDef = {
      ...base, pounces: 5, platforms: [{ x: 300, y: 300, w: 300, style: 'shelf' }], items: [{ kind: 'piggy', x: 450, on: 0 }],
    };
    const round = new Round(level);
    round.pounce({ x: -2, y: -4 });
    const piggy = round.room.items[0];
    const paid: number[] = [];
    for (let hit = 0; hit < 3; hit++) {
      Matter.Body.setPosition(piggy.body, { x: 800, y: 300 });
      Matter.Body.setVelocity(piggy.body, { x: 0, y: 8 });
      run(round, 1.5);
      paid.push(round.score);
    }
    const events = round.drainEvents().map((e) => e.type);
    expect(events.filter((e) => e === 'break')).toHaveLength(1);
    expect(paid[0]).toBe(0);
    expect(round.score).toBe(300);
  });

  it('doubles points after catnip, but not penalties', () => {
    const level: LevelDef = {
      ...base, catnip: [{ x: 200, y: 560 }], platforms: [{ x: 600, y: 300, w: 300, style: 'shelf' }],
      items: [{ kind: 'mug', x: 650, on: 0 }, { kind: 'bowl', x: 800, on: 0 }, { kind: 'mug', x: 700, on: 0 }],
    };
    const round = new Round(level);
    round.pounce({ x: 0, y: -8 });
    run(round, 0.5);
    expect(round.frenzy).toBeGreaterThan(5);
    const [mug, bowl] = round.room.items;
    Matter.Body.setPosition(mug.body, { x: 1000, y: 300 });
    run(round, 1.5);
    expect(round.score).toBe(100);
    Matter.Body.setPosition(bowl.body, { x: 1000, y: 300 });
    run(round, 1.5);
    expect(round.score).toBe(-100);
  });
});
