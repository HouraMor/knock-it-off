import type { ItemKind } from '../levels';
import { FLOOR_Y, type Vec } from '../physics';
import { SHARD_COLORS } from './items';

interface Shard {
  x: number; y: number; vx: number; vy: number;
  angle: number; spin: number; size: number; color: string; life: number;
}
interface Tuft {
  x: number; y: number; vx: number; vy: number; angle: number; size: number; color: string; age: number;
}
interface Popup {
  x: number; y: number; text: string; color: string; size: number; age: number;
}

/** Shards, score pop-ups and screen shake. Decoration only: never affects play. */
export class Effects {
  shake = 0;
  private shards: Shard[] = [];
  private popups: Popup[] = [];
  private tufts: Tuft[] = [];

  constructor(private readonly calm: boolean) {}

  shatter(kind: ItemKind, at: Vec, velocity: Vec): void {
    const colors = SHARD_COLORS[kind];
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 1 + Math.random() * 5;
      this.shards.push({
        x: at.x + Math.cos(a) * 12,
        y: at.y + Math.sin(a) * 14,
        vx: Math.cos(a) * s + velocity.x * 0.5,
        vy: Math.sin(a) * s - 2.5,
        angle: a,
        spin: (Math.random() - 0.5) * 0.4,
        size: 4 + Math.random() * 8,
        color: colors[i % colors.length],
        life: 2.2 + Math.random(),
      });
    }
    this.shards = this.shards.slice(-240);
    if (!this.calm) this.shake = Math.min(12, this.shake + (kind === 'pot' ? 8 : 4));
  }

  /** Loose hair that drifts down behind a long-haired cat. */
  shed(at: Vec, colors: string[]): void {
    for (let i = 0; i < (this.calm ? 3 : 9); i++) {
      this.tufts.push({
        x: at.x + (Math.random() - 0.5) * 44,
        y: at.y + (Math.random() - 0.5) * 34,
        vx: (Math.random() - 0.5) * 2.4,
        vy: -Math.random() * 1.6,
        angle: Math.random() * Math.PI * 2,
        size: 3 + Math.random() * 4,
        color: colors[i % colors.length],
        age: 0,
      });
    }
    this.tufts = this.tufts.slice(-60);
  }

  award(at: Vec, points: number, multiplier: number): void {
    const bad = points < 0;
    this.popups.push({
      x: Math.min(1200, Math.max(80, at.x)),
      y: Math.min(FLOOR_Y - 40, at.y - 20),
      text: bad ? `${points}` : multiplier > 1 ? `+${points}  x${multiplier}` : `+${points}`,
      color: bad ? '#ff8f7a' : multiplier > 1 ? '#ffc94d' : '#fff4e2',
      size: 26 + multiplier * 5,
      age: 0,
    });
  }

  treat(at: Vec, text = '+1 pounce', color = '#ffe08a'): void {
    this.popups.push({
      x: Math.min(1160, Math.max(120, at.x)), y: Math.max(70, at.y), text, color, size: 34, age: 0,
    });
  }

  step(): void {
    const dt = 1 / 60;
    this.shake = this.shake < 0.3 ? 0 : this.shake * 0.88;
    for (const s of this.shards) {
      s.life -= dt;
      s.vy += 0.28;
      s.x += s.vx;
      s.y += s.vy;
      s.angle += s.spin;
      if (s.y > FLOOR_Y - s.size / 3) {
        s.y = FLOOR_Y - s.size / 3;
        s.vy *= -0.3;
        s.vx *= 0.7;
        s.spin *= 0.6;
      }
    }
    this.shards = this.shards.filter((s) => s.life > 0);
    for (const t of this.tufts) {
      t.age += dt;
      t.vx *= 0.97;
      t.vy += (0.7 - t.vy) * 0.03;
      t.x += t.vx + Math.sin(t.age * 3 + t.size) * 0.5;
      t.y = Math.min(FLOOR_Y - 2, t.y + t.vy);
      t.angle += 0.01;
    }
    this.tufts = this.tufts.filter((t) => t.age < 2.8);
    for (const p of this.popups) p.age += dt;
    this.popups = this.popups.filter((p) => p.age < 1.2);
  }

  draw(c: CanvasRenderingContext2D): void {
    for (const s of this.shards) {
      c.save();
      c.globalAlpha = Math.min(1, s.life * 2);
      c.translate(s.x, s.y);
      c.rotate(s.angle);
      c.fillStyle = s.color;
      c.beginPath();
      c.moveTo(-s.size / 2, s.size / 2);
      c.lineTo(s.size / 2, s.size / 3);
      c.lineTo(0, -s.size / 2);
      c.fill();
      c.restore();
    }
    c.lineCap = 'round';
    c.lineWidth = 2.6;
    for (const t of this.tufts) {
      c.save();
      c.globalAlpha = 0.75 * Math.min(1, (2.8 - t.age) * 1.5);
      c.translate(t.x, t.y);
      c.rotate(t.angle);
      c.strokeStyle = t.color;
      c.beginPath();
      for (const row of [-1, 0, 1]) {
        // three short strands lying side by side
        c.moveTo(-t.size, row * 1.8);
        c.quadraticCurveTo(0, row * 1.8 - t.size * 0.7, t.size, row * 2.2);
      }
      c.stroke();
      c.restore();
    }
    c.textAlign = 'center';
    c.lineJoin = 'round';
    for (const p of this.popups) {
      c.globalAlpha = Math.min(1, (1.2 - p.age) * 3);
      c.font = `700 ${p.size}px ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", sans-serif`;
      const y = p.y - 50 * (1 - (1 - p.age / 1.2) ** 3);
      c.strokeStyle = '#33253a';
      c.lineWidth = 6;
      c.strokeText(p.text, p.x, y);
      c.fillStyle = p.color;
      c.fillText(p.text, p.x, y);
    }
    c.globalAlpha = 1;
  }
}
