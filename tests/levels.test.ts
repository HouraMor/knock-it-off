import { describe, expect, it } from 'vitest';
import { CHAPTERS, LEVELS, chapterOf } from '../src/levels';
import { DOG_H, DOG_W, FLOOR_Y, ITEM_SPECS, PLATFORM_H, WIDTH } from '../src/physics';

it('has unique level ids', () => {
  expect(new Set(LEVELS.map((l) => l.id)).size).toBe(LEVELS.length);
});

it('puts every level in exactly one chapter, in order', () => {
  expect(CHAPTERS.reduce((n, c) => n + c.size, 0)).toBe(LEVELS.length);
  expect([0, 14, 15, 18, 19, 34, 35, LEVELS.length - 1].map(chapterOf)).toEqual([0, 0, 1, 1, 2, 5, 6, 10]);
  const scenes = CHAPTERS.map((c) => new Set(LEVELS.slice(c.from, c.from + c.size).map((l) => l.scene ?? 'house')));
  expect(scenes.map((s) => [...s])).toEqual([['house'], ['house'], ['garden'], ['beach'], ['roof'], ['snow'],
    ['harbour'], ['hill'], ['house'], ['house'], ['moon']]);
});

describe.each(LEVELS)('$name', (level) => {
  it('gives moving platforms room, so they never run into anything', () => {
    // The space a platform and the things on it can reach.
    const reach = level.platforms.map((p, i) => {
      const dx = Math.abs(p.move?.dx ?? 0);
      const dy = Math.abs(p.move?.dy ?? 0);
      const tall = Math.max(0, ...level.items.filter((it) => it.on === i).map((it) => ITEM_SPECS[it.kind].h));
      return { moves: !!p.move, l: p.x - dx, r: p.x + p.w + dx, t: p.y - tall - dy, b: p.y + PLATFORM_H + dy };
    });
    reach.forEach((a, i) => {
      if (!a.moves) return;
      expect(a.l >= 0 && a.r <= WIDTH && a.t >= 0 && a.b <= FLOOR_Y, `platform ${i} leaves the room`).toBe(true);
      reach.forEach((b, k) => {
        const hit = k !== i && a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
        expect(hit, `platform ${i} runs into platform ${k}`).toBe(false);
      });
      for (const x of level.dogs ?? []) {
        expect(a.b > FLOOR_Y - DOG_H && a.l < x + DOG_W / 2 && a.r > x - DOG_W / 2, 'runs into a dog').toBe(false);
      }
    });
    for (const x of level.dogs ?? []) expect(Math.abs(level.catX - x)).toBeGreaterThan(DOG_W / 2 + 40);
  });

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
    for (const t of [...(level.treats ?? []), ...(level.catnip ?? [])]) {
      expect(t.x > 30 && t.x < WIDTH - 30 && t.y > 30 && t.y < FLOOR_Y - 30).toBe(true);
      for (const it of level.items) {
        const s = ITEM_SPECS[it.kind];
        const p = level.platforms[it.on];
        const clear = Math.abs(t.x - it.x) > s.w / 2 + 18 + Math.abs(p.move?.dx ?? 0) ||
          t.y < p.y - s.h - 18 - Math.abs(p.move?.dy ?? 0) || t.y > p.y + 18 + Math.abs(p.move?.dy ?? 0);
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
