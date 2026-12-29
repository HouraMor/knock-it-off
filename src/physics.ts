import Matter from 'matter-js';
import type { ItemKind, LevelDef, PlatformDef, WindDef } from './levels';

const { Bodies, Body, Composite, Engine, Events } = Matter;

export const WIDTH = 1280;
export const HEIGHT = 720;
export const FLOOR_Y = 640;
export const PLATFORM_H = 16;
export const CAT_R = 26;
export const DOG_W = 130;
export const DOG_H = 46;
/** Fastest pounce, in pixels per 1/60 s. */
export const MAX_SPEED = 20;

const STEP_MS = 1000 / 60;
const SUBSTEPS = 2;
const SUB_MS = STEP_MS / SUBSTEPS;
/** Matter's default gravity in px/ms². */
const GRAVITY = 0.001;
/** The same, as speed gained per substep in px/substep. */
const SUB_GRAVITY = GRAVITY * SUB_MS * SUB_MS;

const CAT_ROOM = 0x1;
const CAT_ITEM = 0x2;
const CAT_CAT = 0x4;
const platformBit = (i: number) => 0x8 << i;

interface ItemSpec {
  w: number;
  h: number;
  density: number;
  /** Impact speed that breaks it; Infinity means unbreakable. */
  breakAt: number;
  friction: number;
  restitution: number;
  /** Hard hits needed to break it, if more than one. */
  hits?: number;
}

export const ITEM_SPECS: Record<ItemKind, ItemSpec> = {
  mug: { w: 34, h: 36, density: 0.001, breakAt: 7, friction: 0.2, restitution: 0.1 },
  vase: { w: 34, h: 74, density: 0.001, breakAt: 6, friction: 0.25, restitution: 0.05 },
  pot: { w: 52, h: 60, density: 0.0025, breakAt: 9, friction: 0.3, restitution: 0 },
  book: { w: 16, h: 72, density: 0.0012, breakAt: Infinity, friction: 0.2, restitution: 0 },
  yarn: { w: 36, h: 36, density: 0.0006, breakAt: Infinity, friction: 0.3, restitution: 0.75 },
  bowl: { w: 60, h: 52, density: 0.0018, breakAt: 7, friction: 0.6, restitution: 0 },
  gnome: { w: 40, h: 70, density: 0.002, breakAt: 8, friction: 0.3, restitution: 0 },
  castle: { w: 64, h: 50, density: 0.0014, breakAt: 4.5, friction: 0.5, restitution: 0 },
  lantern: { w: 30, h: 48, density: 0.001, breakAt: 6, friction: 0.2, restitution: 0.15 },
  snowman: { w: 46, h: 72, density: 0.0015, breakAt: 5.5, friction: 0.3, restitution: 0 },
  piggy: { w: 54, h: 44, density: 0.002, breakAt: 4.5, friction: 0.3, restitution: 0.2, hits: 3 },
};

export interface Item {
  kind: ItemKind;
  body: Matter.Body;
  scored: boolean;
  broken: boolean;
  /** Hard hits taken so far. */
  hits: number;
  lastHit: number;
}

export interface Vec {
  x: number;
  y: number;
}

export interface PhysicsHooks {
  onBreak(item: Item): void;
  onFloor(item: Item): void;
  /** Anything solid touching anything else; speed is the closing speed. */
  onBump(speed: number, at: Vec, cat: boolean): void;
  /** The cat bounced off a bed. */
  onBounce(at: Vec): void;
  /** Something tough took a hard hit but is still in one piece. */
  onCrack(item: Item): void;
  /** Something bumped into a sleeping dog. */
  onWake(at: Vec): void;
}

/** The room: Matter.js bodies, one-way platforms for the cat, and breaking. No drawing. */
export class Room {
  readonly cat: Matter.Body;
  items: Item[] = [];
  private readonly engine = Engine.create();
  /** Where the platforms are now. Some of them move. */
  readonly platforms: PlatformDef[];
  private readonly shelves: Matter.Body[];
  private readonly dogs = new Set<Matter.Body>();
  private readonly wind: WindDef[];
  private time = 0;
  private readonly solid: boolean[];
  private readonly dropping: boolean[];
  private readonly floor: Matter.Body;
  private readonly byBody = new Map<Matter.Body, Item>();
  private pending = new Set<Item>();
  private live = false;
  private readonly beds = new Set<Matter.Body>();
  private landing = 0; // speed of the cat's latest landing on a bed
  private bounced = false;

  constructor(private readonly level: LevelDef, private readonly hooks: PhysicsHooks) {
    this.platforms = level.platforms.map((p) => ({ ...p }));
    this.wind = level.wind ?? [];
    this.engine.gravity.scale = GRAVITY * (level.gravity ?? 1);
    this.solid = level.platforms.map(() => false);
    this.dropping = level.platforms.map(() => false);

    const room = { isStatic: true, friction: 0.6, collisionFilter: { category: CAT_ROOM, mask: -1 } };
    this.floor = Bodies.rectangle(WIDTH / 2, FLOOR_Y + 100, WIDTH + 400, 200, room);
    const walls = [
      Bodies.rectangle(-100, HEIGHT / 2, 200, HEIGHT * 3, room),
      Bodies.rectangle(WIDTH + 100, HEIGHT / 2, 200, HEIGHT * 3, room),
      Bodies.rectangle(WIDTH / 2, -100, WIDTH + 400, 200, room),
    ];
    this.shelves = level.platforms.map((p, i) =>
      Bodies.rectangle(p.x + p.w / 2, p.y + PLATFORM_H / 2, p.w, PLATFORM_H, {
        isStatic: true,
        friction: 0.6,
        collisionFilter: { category: platformBit(i), mask: -1 },
      }),
    );
    this.shelves.forEach((body, i) => {
      if (level.platforms[i].style === 'bed') this.beds.add(body);
    });
    for (const x of level.dogs ?? []) {
      this.dogs.add(Bodies.rectangle(x, FLOOR_Y - DOG_H / 2, DOG_W, DOG_H, room));
    }
    for (const def of level.items) this.addItem(def.kind, def.x, level.platforms[def.on].y);

    this.cat = Bodies.circle(level.catX, FLOOR_Y - CAT_R, CAT_R, {
      density: 0.009,
      friction: 0.25,
      frictionAir: 0,
      restitution: 0.1,
      inertia: Infinity,
      collisionFilter: { category: CAT_CAT, mask: CAT_ROOM | CAT_ITEM },
    });
    Composite.add(this.engine.world, [
      this.floor,
      ...walls,
      ...this.shelves,
      ...this.dogs,
      ...this.items.map((i) => i.body),
      this.cat,
    ]);
    Events.on(this.engine, 'collisionStart', (e) => {
      if (this.live) for (const pair of e.pairs) this.collide(pair);
    });

    // Let everything settle before scoring starts.
    for (let i = 0; i < 30; i++) this.step();
    this.live = true;
  }

  step(): void {
    for (let i = 0; i < SUBSTEPS; i++) {
      if (this.live) this.movePlatforms();
      this.updatePlatforms();
      this.blow();
      Engine.update(this.engine, SUB_MS);
      if (this.landing > 0) this.bounce();
      for (const item of this.pending) {
        Composite.remove(this.engine.world, item.body);
        this.byBody.delete(item.body);
      }
      if (this.pending.size) {
        this.items = this.items.filter((i) => !i.broken);
        this.pending.clear();
      }
    }
  }

  launch(v: Vec): void {
    const bottom = this.cat.position.y + CAT_R;
    // Aiming downwards drops the cat through the shelf it is standing on.
    if (v.y > 2) {
      this.platforms.forEach((p, i) => {
        if (this.solid[i] && Math.abs(bottom - p.y) < 8) this.dropping[i] = true;
      });
    }
    this.bounced = false;
    Body.setVelocity(this.cat, v);
  }

  get catVelocity(): Vec {
    return Body.getVelocity(this.cat);
  }

  /** True once nothing worth waiting for is moving. */
  get settled(): boolean {
    return (
      Body.getSpeed(this.cat) < 0.5 &&
      this.items.every((i) => i.scored || Body.getSpeed(i.body) < 0.5)
    );
  }

  private addItem(kind: ItemKind, x: number, surface: number): void {
    const s = ITEM_SPECS[kind];
    const options = {
      density: s.density,
      friction: s.friction,
      restitution: s.restitution,
      frictionAir: kind === 'yarn' ? 0.004 : 0.001,
      collisionFilter: { category: CAT_ITEM, mask: -1 },
    };
    const y = surface - s.h / 2;
    const body =
      kind === 'yarn'
        ? Bodies.circle(x, y, s.w / 2, options)
        : Bodies.rectangle(x, y, s.w, s.h, options);
    const item: Item = { kind, body, scored: false, broken: false, hits: 0, lastHit: -1 };
    this.items.push(item);
    this.byBody.set(body, item);
  }

  /** Moving platforms carry whatever stands on them, so nothing slides off by itself. */
  private movePlatforms(): void {
    this.time += SUB_MS / 1000;
    this.platforms.forEach((p, i) => {
      const { move, x: homeX, y: homeY } = this.level.platforms[i];
      if (!move) return;
      const swing = Math.sin((this.time * Math.PI * 2) / move.seconds);
      const by = { x: homeX + (move.dx ?? 0) * swing - p.x, y: homeY + (move.dy ?? 0) * swing - p.y };
      const riders = this.items.filter(
        ({ body }) =>
          Math.abs(body.bounds.max.y - p.y) < 4 && body.position.x > p.x - 5 && body.position.x < p.x + p.w + 5,
      ).map((item) => item.body);
      if (this.solid[i] && this.standsOn(p)) riders.push(this.cat);
      for (const body of riders) Body.translate(body, by);
      Body.translate(this.shelves[i], by);
      p.x += by.x;
      p.y += by.y;

      // The robot vacuum picks up a cat that is sitting in its way.
      const { x, y } = this.cat.position;
      const sitting = y > FLOOR_Y - CAT_R - 3 && Body.getSpeed(this.cat) < 1;
      if (p.style === 'vacuum' && sitting && x > p.x && x < p.x + p.w) {
        Body.setPosition(this.cat, { x, y: p.y - CAT_R });
        Body.setVelocity(this.cat, { x: 0, y: 0 });
        this.dropping[i] = false;
      }
    });
  }

  private standsOn(p: { x: number; y: number; w: number }): boolean {
    const { x, y } = this.cat.position;
    return Math.abs(y + CAT_R - p.y) < 4 && x > p.x - CAT_R && x < p.x + p.w + CAT_R;
  }

  /** Wind only moves the cat while it is in the air. */
  private blow(): void {
    if (!this.wind.length || this.cat.position.y + CAT_R > FLOOR_Y - 3) return;
    if (this.platforms.some((p, i) => this.solid[i] && this.standsOn(p))) return;
    const { gx, gy } = windAt(this.wind, this.cat.position);
    this.cat.force.x += this.cat.mass * GRAVITY * gx;
    this.cat.force.y += this.cat.mass * GRAVITY * gy;
  }

  /** The cat jumps up through shelves and lands on top of them. */
  private updatePlatforms(): void {
    const { x, y } = this.cat.position;
    let mask = CAT_ROOM | CAT_ITEM;
    this.platforms.forEach((p, i) => {
      if (y > p.y || x < p.x - CAT_R || x > p.x + p.w + CAT_R) this.dropping[i] = false;
      const above = y + CAT_R <= p.y + 2;
      this.solid[i] = !this.dropping[i] && y < p.y && (this.solid[i] || above);
      if (this.solid[i]) mask |= platformBit(i);
    });
    this.cat.collisionFilter.mask = mask;
  }

  /** The first bounce after a pounce is a big one; later ones fade so the cat can settle. */
  private bounce(): void {
    const up = this.bounced ? this.landing * 0.45 : Math.min(MAX_SPEED, this.landing * 1.3);
    this.landing = 0;
    this.bounced = true;
    Body.setVelocity(this.cat, { x: this.catVelocity.x, y: -up });
    this.hooks.onBounce({ ...this.cat.position });
  }

  private collide(pair: Matter.Pair): void {
    const { bodyA, bodyB, collision } = pair;
    const va = Body.getVelocity(bodyA);
    const vb = Body.getVelocity(bodyB);
    const n = collision.normal;
    const speed = Math.abs((va.x - vb.x) * n.x + (va.y - vb.y) * n.y);
    const hasCat = bodyA === this.cat || bodyB === this.cat;
    this.strike(bodyA, bodyB, speed);
    this.strike(bodyB, bodyA, speed);
    if (speed > 2 && (this.dogs.has(bodyA) || this.dogs.has(bodyB))) {
      this.hooks.onWake({ ...(this.dogs.has(bodyA) ? bodyA : bodyB).position });
    }
    if (hasCat && speed > 5 && (this.beds.has(bodyA) || this.beds.has(bodyB))) {
      this.landing = speed;
      return;
    }
    if (speed > 2) {
      const small = bodyA.isStatic ? bodyB : bodyA;
      this.hooks.onBump(speed, { ...small.position }, hasCat);
    }
  }

  private strike(target: Matter.Body, other: Matter.Body, speed: number): void {
    const item = this.byBody.get(target);
    if (!item || item.broken) return;
    if (this.beds.has(other)) return; // a soft landing
    let force = speed;
    if (other === this.cat) force *= 0.55; // paws are soft
    else if (!other.isStatic) force *= Math.min(1.5, Math.max(0.5, other.mass / target.mass));
    const spec = ITEM_SPECS[item.kind];
    if (force >= spec.breakAt) {
      if (this.time - item.lastHit < 0.2) return; // still the same knock
      item.lastHit = this.time;
      if (++item.hits < (spec.hits ?? 1)) {
        this.hooks.onCrack(item);
        return;
      }
      item.broken = true;
      this.pending.add(item);
      this.hooks.onBreak(item);
    } else if (other === this.floor && !spec.hits) {
      this.hooks.onFloor(item);
    }
  }
}

function windAt(wind: readonly WindDef[], { x, y }: Vec): { gx: number; gy: number } {
  let gx = 0;
  let gy = 0;
  for (const w of wind) {
    if (x < w.x || x > w.x + w.w || y < w.y || y > w.y + w.h) continue;
    gx += w.gx ?? 0;
    gy += w.gy ?? 0;
  }
  return { gx, gy };
}

/** Where a pounce would go if nothing were in the way. One point per 1/60 s. */
export function predictPath(
  from: Vec, v: Vec, steps: number, { wind = [], gravity = 1 }: Pick<LevelDef, 'wind' | 'gravity'> = {},
): Vec[] {
  const points: Vec[] = [];
  let { x, y } = from;
  let vx = v.x / SUBSTEPS;
  let vy = v.y / SUBSTEPS;
  for (let i = 0; i < steps; i++) {
    for (let s = 0; s < SUBSTEPS; s++) {
      const air = windAt(wind, { x, y });
      vx += SUB_GRAVITY * air.gx;
      vy += SUB_GRAVITY * (gravity + air.gy);
      x += vx;
      y += vy;
    }
    if (y > FLOOR_Y - CAT_R || x < CAT_R || x > WIDTH - CAT_R || y < CAT_R) break;
    points.push({ x, y });
  }
  return points;
}
