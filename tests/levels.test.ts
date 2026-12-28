import { describe, expect, it } from 'vitest';
import { CHAPTERS, LEVELS, chapterOf } from '../src/levels';
import { FLOOR_Y, ITEM_SPECS, WIDTH } from '../src/physics';

it('has unique level ids', () => {
  expect(new Set(LEVELS.map((l) => l.id)).size).toBe(LEVELS.length);
});

it('puts every level in exactly one chapter, in order', () => {
  expect(CHAPTERS.reduce((n, c) => n + c.size, 0)).toBe(LEVELS.length);
  expect([0, 14, 15, 18, 19, LEVELS.length - 1].map(chapterOf)).toEqual([0, 0, 1, 1, 2, 5]);
  const scenes = CHAPTERS.map((c) => new Set(LEVELS.slice(c.from, c.from + c.size).map((l) => l.scene ?? 'house')));
  expect(scenes.map((s) => [...s])).toEqual([['house'], ['house'], ['garden'], ['beach'], ['roof'], ['snow']]);
});

describe.each(LEVELS)('$name', (level) => {
  it('has 3 to 5 pounces, 45 to 60 seconds and rising star scores', () => {
    expect(level.pounces).toBeGreaterThanOrEqual(3);
    expect(level.pounces).toBeLessThanOrEqual(5);
    expect(level.seconds).toBeGreaterThanOrEqual(45);
    expect(level.seconds).toBeLessThanOrEqual(60);
    expect(level.stars[0]).toBeGreaterThan(0);
    expect(level.stars[1]).toBeGreaterThan(level.stars[0]);
    expect(level.stars[2]).toBeGreaterThan(level.stars[1]);
  });

  it('floats treats in free space inside the room', () => {
    for (const t of level.treats ?? []) {
      expect(t.x > 30 && t.x < WIDTH - 30 && t.y > 30 && t.y < FLOOR_Y - 30).toBe(true);
      for (const it of level.items) {
        const s = ITEM_SPECS[it.kind];
        const p = level.platforms[it.on];
        const clear = Math.abs(t.x - it.x) > s.w / 2 + 18 || t.y < p.y - s.h - 18 || t.y > p.y + 18;
        expect(clear, `treat at ${t.x},${t.y} touches ${it.kind} at ${it.x}`).toBe(true);
      }
    }
  });

  it('keeps platforms in the room and items on platforms without overlaps', () => {
    for (const p of level.platforms) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x + p.w).toBeLessThanOrEqual(WIDTH);
      expect(p.y).toBeLessThan(FLOOR_Y);
    }
    level.platforms.forEach((p, i) => {
      const items = level.items.filter((it) => it.on === i).sort((a, b) => a.x - b.x);
      let right = p.x;
      for (const it of items) {
        const half = ITEM_SPECS[it.kind].w / 2;
        expect(it.x - half).toBeGreaterThanOrEqual(right);
        right = it.x + half;
      }
      expect(right).toBeLessThanOrEqual(p.x + p.w);
    });
  });
});
