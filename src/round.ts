import type { ItemKind, LevelDef } from './levels';
import { CAT_R, MAX_SPEED, Room, type Item, type Vec } from './physics';
import { POINTS, ScoreKeeper, starsFor } from './scoring';

export type EndReason = 'time' | 'pounces' | 'cleared' | 'dog';

export type RoundEvent =
  | { type: 'break'; kind: ItemKind; at: Vec; velocity: Vec }
  | { type: 'award'; kind: ItemKind; at: Vec; points: number; multiplier: number }
  | { type: 'bump'; speed: number; at: Vec; cat: boolean }
  | { type: 'pounce' }
  | { type: 'bounce'; at: Vec }
  | { type: 'treat'; at: Vec }
  | { type: 'catnip'; at: Vec }
  | { type: 'crack'; at: Vec }
  | { type: 'wake'; at: Vec }
  | { type: 'footstep'; urgency: number }
  | { type: 'end'; reason: EndReason; score: number; stars: number };

const DT = 1 / 60;
const WARNING_SECONDS = 10;
const TREAT_R = 20;
/** Seconds of double points from one catnip. */
export const FRENZY_SECONDS = 6;

/** One attempt at a level: rules only, so it runs the same in tests and in the browser. */
export class Round {
  readonly room: Room;
  readonly keeper = new ScoreKeeper();
  pouncesLeft: number;
  timeLeft: number;
  over = false;
  started = false;
  /** Biscuits not eaten yet. */
  treats: Vec[];
  catnip: Vec[];
  /** Where the dog that woke up is. */
  awake: Vec | null = null;
  /** Seconds of double points left. */
  frenzy = 0;
  private clock = 0;
  private sincePounce = Infinity;
  private restFrames = 0;
  private events: RoundEvent[] = [];

  constructor(readonly level: LevelDef) {
    this.pouncesLeft = level.pounces;
    this.timeLeft = level.seconds;
    this.treats = [...(level.treats ?? [])];
    this.catnip = [...(level.catnip ?? [])];
    this.room = new Room(level, {
      onBreak: (item) => {
        this.events.push({
          type: 'break',
          kind: item.kind,
          at: { ...item.body.position },
          velocity: { ...item.body.velocity },
        });
        this.award(item);
      },
      onFloor: (item) => {
        if (POINTS[item.kind] > 0) this.award(item);
      },
      onCrack: (item) => this.events.push({ type: 'crack', at: { ...item.body.position } }),
      onWake: (at) => {
        if (this.over || !this.started) return;
        this.awake = at;
        this.events.push({ type: 'wake', at });
        this.end('dog');
      },
      onBounce: (at) => this.events.push({ type: 'bounce', at }),
      onBump: (speed, at, cat) => this.events.push({ type: 'bump', speed, at, cat }),
    });
  }

  get score(): number {
    return this.keeper.score;
  }

  get stars(): number {
    return starsFor(this.score, this.level.stars);
  }

  /** The cat has landed (or has been stuck for a while) and can pounce again. */
  get ready(): boolean {
    return !this.over && this.pouncesLeft > 0 && (this.restFrames > 6 || this.sincePounce > 3.5);
  }

  pounce(v: Vec): boolean {
    if (!this.ready) return false;
    const speed = Math.hypot(v.x, v.y);
    const k = speed > MAX_SPEED ? MAX_SPEED / speed : 1;
    this.room.launch({ x: v.x * k, y: v.y * k });
    this.pouncesLeft--;
    this.started = true;
    this.sincePounce = 0;
    this.restFrames = 0;
    this.events.push({ type: 'pounce' });
    return true;
  }

  /** Advance by 1/60 s. The timer starts with the first pounce. */
  step(): void {
    this.clock += DT;
    this.sincePounce += DT;
    this.frenzy = Math.max(0, this.frenzy - DT);
    this.room.step();
    const v = this.room.catVelocity;
    this.restFrames = Math.hypot(v.x, v.y) < 0.6 ? this.restFrames + 1 : 0;
    if (this.over || !this.started) return;
    this.eatTreats();

    const before = this.timeLeft;
    this.timeLeft = Math.max(0, before - DT);
    if (before <= WARNING_SECONDS && Math.floor(before * 2) !== Math.floor(this.timeLeft * 2)) {
      this.events.push({ type: 'footstep', urgency: 1 - this.timeLeft / WARNING_SECONDS });
    }

    if (this.timeLeft === 0) this.end('time');
    else if (!this.room.items.some((i) => !i.scored && POINTS[i.kind] > 0)) {
      // A short pause lets the last crash (or the last fishbowl) play out.
      if (this.sincePounce > 1 && (this.room.settled || this.sincePounce > 5)) this.end('cleared');
    } else if (
      this.pouncesLeft === 0 &&
      this.sincePounce > 1 &&
      (this.room.settled || this.sincePounce > 6)
    ) {
      this.end('pounces');
    }
  }

  drainEvents(): RoundEvent[] {
    const events = this.events;
    this.events = [];
    return events;
  }

  private eatTreats(): void {
    const cat = this.room.cat.position;
    const away = (at: Vec) => Math.hypot(at.x - cat.x, at.y - cat.y) > CAT_R + TREAT_R;
    this.catnip = this.catnip.filter((at) => {
      if (away(at)) return true;
      this.frenzy = FRENZY_SECONDS;
      this.events.push({ type: 'catnip', at });
      return false;
    });
    this.treats = this.treats.filter((at) => {
      if (away(at)) return true;
      this.pouncesLeft++;
      this.events.push({ type: 'treat', at });
      return false;
    });
  }

  private award(item: Item): void {
    if (item.scored || this.over) return;
    item.scored = true;
    const base = POINTS[item.kind];
    const award = this.keeper.hit(base > 0 && this.frenzy > 0 ? base * 2 : base, this.clock);
    this.events.push({ type: 'award', kind: item.kind, at: { ...item.body.position }, ...award });
  }

  private end(reason: EndReason): void {
    this.over = true;
    this.events.push({ type: 'end', reason, score: this.score, stars: this.stars });
  }
}
