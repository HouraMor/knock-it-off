import type { LevelDef } from '../levels';
import { FLOOR_Y, HEIGHT, MAX_SPEED, WIDTH, predictPath, type Vec } from '../physics';
import type { Round } from '../round';
import { drawCat, type CatPose } from './cat';
import type { Effects } from './effects';
import { drawItem } from './items';
import { drawDoor, drawPlatform, drawRoom } from './room';

/** Fits the 1280 x 720 room into the window and draws each frame. */
export class View {
  private readonly c: CanvasRenderingContext2D;
  private readonly backdrop = document.createElement('canvas');
  private backdropFor = '';
  private scale = 1;
  private left = 0;
  private top = 0;
  private facing = 1;

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.c = canvas.getContext('2d')!;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  toWorld = (e: PointerEvent): Vec => {
    const r = this.canvas.getBoundingClientRect();
    const dpr = this.canvas.width / r.width;
    return {
      x: ((e.clientX - r.left) * dpr - this.left) / this.scale,
      y: ((e.clientY - r.top) * dpr - this.top) / this.scale,
    };
  };

  draw(round: Round, effects: Effects, pull: Vec | null, time: number): void {
    const { c } = this;
    this.paintBackdrop(round.level);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(this.backdrop, 0, 0);

    const shake = effects.shake;
    this.place(c, (Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    drawDoor(c, Math.max(0, 1 - round.timeLeft / 10), round.over);
    for (const p of round.level.platforms) drawPlatform(c, p);

    for (const item of round.room.items) {
      c.save();
      c.translate(item.body.position.x, item.body.position.y);
      c.rotate(item.body.angle);
      drawItem(c, item.kind, item.body.id, time);
      c.restore();
    }

    if (pull) this.drawPath(round.room.cat.position, pull);
    this.drawCat(round, pull, time);
    effects.draw(c);
  }

  private drawCat(round: Round, pull: Vec | null, time: number): void {
    const { c } = this;
    const at = round.room.cat.position;
    const v = round.room.catVelocity;
    const speed = Math.hypot(v.x, v.y);
    let pose: CatPose = 'idle';
    let tilt = 0;
    if (pull) {
      pose = 'aim';
      if (Math.abs(pull.x) > 0.05) this.facing = Math.sign(pull.x);
    } else if (speed > 2.5) {
      pose = 'fly';
      if (Math.abs(v.x) > 0.5) this.facing = Math.sign(v.x);
      tilt = Math.max(-1.1, Math.min(1.1, Math.atan2(v.y, Math.abs(v.x) + 2)));
    } else if (round.over) pose = 'smug';
    c.save();
    c.translate(at.x, at.y);
    drawCat(c, pose, time, this.facing, tilt);
    c.restore();
  }

  private drawPath(from: Vec, pull: Vec): void {
    const { c } = this;
    const path = predictPath(from, { x: pull.x * MAX_SPEED, y: pull.y * MAX_SPEED }, 42);
    c.fillStyle = '#fff4e2';
    for (let i = 3; i < path.length; i += 3) {
      c.globalAlpha = 1 - i / 50;
      c.beginPath();
      c.arc(path[i].x, path[i].y, 6 - i / 12, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
  }

  private place(c: CanvasRenderingContext2D, dx = 0, dy = 0): void {
    c.setTransform(this.scale, 0, 0, this.scale, this.left + dx * this.scale, this.top + dy * this.scale);
  }

  private paintBackdrop(level: LevelDef): void {
    const key = `${level.id} ${this.canvas.width}x${this.canvas.height}`;
    if (key === this.backdropFor) return;
    this.backdropFor = key;
    this.backdrop.width = this.canvas.width;
    this.backdrop.height = this.canvas.height;
    const c = this.backdrop.getContext('2d')!;
    this.place(c);
    drawRoom(c, level);
  }

  private resize(): void {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = (this.canvas.width = Math.max(1, Math.round(this.canvas.clientWidth * dpr)));
    const h = (this.canvas.height = Math.max(1, Math.round(this.canvas.clientHeight * dpr)));
    this.scale = Math.min(w / WIDTH, h / HEIGHT);
    this.left = (w - WIDTH * this.scale) / 2;
    // Spare height goes mostly above the room, but the floor stays off the very bottom.
    this.top = Math.min((h - HEIGHT * this.scale) * 0.6, h - FLOOR_Y * this.scale);
  }
}
