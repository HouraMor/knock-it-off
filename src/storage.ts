import type { LevelDef } from './levels';

const KEY = 'knock-it-off';

export interface Best {
  score: number;
  stars: number;
}
interface Save {
  best: Record<string, Best>;
  muted: boolean;
  skin: string;
}

const count = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Reads a save, dropping anything that is not in the expected shape. */
export function parseSave(text: string | null): Save {
  const save: Save = { best: {}, muted: false, skin: 'ginger' };
  try {
    const raw = JSON.parse(text ?? '{}');
    save.muted = raw?.muted === true;
    if (typeof raw?.skin === 'string') save.skin = raw.skin;
    for (const [id, b] of Object.entries<any>(raw?.best ?? {})) {
      if (count(b?.score) && count(b?.stars)) {
        save.best[id] = { score: b.score, stars: Math.min(3, Math.max(0, Math.floor(b.stars))) };
      }
    }
  } catch {
    // A damaged save starts fresh.
  }
  return save;
}

export class Progress {
  private save: Save;

  constructor(private readonly store: Pick<Storage, 'getItem' | 'setItem'> | null) {
    let text: string | null = null;
    try {
      text = store?.getItem(KEY) ?? null;
    } catch {
      // Storage blocked: play without saving.
    }
    this.save = parseSave(text);
  }

  best(id: string): Best | undefined {
    return this.save.best[id];
  }

  /** Keeps the better result. Returns true for a new best score. */
  record(id: string, result: Best): boolean {
    const old = this.save.best[id];
    if (old && old.score >= result.score) return false;
    if (!old && result.score <= 0) return false;
    this.save.best[id] = { score: result.score, stars: Math.max(result.stars, old?.stars ?? 0) };
    this.write();
    return true;
  }

  /** A level opens once the one before it has a star. */
  unlocked(levels: readonly LevelDef[], index: number): boolean {
    return index === 0 || (this.best(levels[index - 1].id)?.stars ?? 0) > 0;
  }

  get muted(): boolean {
    return this.save.muted;
  }
  set muted(value: boolean) {
    this.save.muted = value;
    this.write();
  }

  get skin(): string {
    return this.save.skin;
  }
  set skin(id: string) {
    this.save.skin = id;
    this.write();
  }

  private write(): void {
    try {
      this.store?.setItem(KEY, JSON.stringify(this.save));
    } catch {
      // Storage full or blocked.
    }
  }
}
