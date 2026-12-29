import type { PlatformDef, WindDef } from '../levels';
import { DOG_H, DOG_W, FLOOR_Y, HEIGHT, WIDTH, type Vec } from '../physics';
import type { Round } from '../round';
import { box } from './items';

type Ctx = CanvasRenderingContext2D;

function oval(c: Ctx, x: number, y: number, rx: number, ry: number, turn = 0): void {
  c.beginPath();
  c.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  c.fill();
}

/** A dog lying on the floor. On the moon it wears a helmet. */
export function drawDog(c: Ctx, x: number, time: number, awake: boolean, helmet: boolean): void {
  const breath = awake ? 0 : Math.sin(time * 1.8 + x) * 1.6;
  c.save();
  c.translate(x, FLOOR_Y);
  c.lineCap = 'round';
  c.strokeStyle = '#8a5a3a'; // tail
  c.lineWidth = 10;
  c.beginPath();
  c.moveTo(DOG_W / 2 - 14, -14);
  c.quadraticCurveTo(DOG_W / 2 + 8, -12, DOG_W / 2 + 6, awake ? -40 : -5);
  c.stroke();
  c.fillStyle = '#a87048';
  oval(c, 14, -20 - breath / 2, 48, 21 + breath);
  c.fillStyle = '#8a5a3a';
  oval(c, 28, -29 - breath, 19, 10, 0.2);
  c.fillStyle = '#f0dcc0';
  oval(c, 46, -6, 17, 6);
  oval(c, -30, -5, 22, 5.5);

  c.translate(-38, awake ? -46 : -20 + breath / 3);
  c.fillStyle = '#a87048';
  oval(c, 0, 0, 25, 19);
  c.fillStyle = '#f0dcc0';
  oval(c, -12, 6, 15, 10);
  c.fillStyle = '#33253a';
  oval(c, -24, 1, 5, 4);
  c.fillStyle = '#7a4c30';
  if (awake) {
    oval(c, 14, -18, 8, 14, 0.5);
    c.fillStyle = '#fff';
    oval(c, -5, -7, 5.5, 6);
    c.fillStyle = '#33253a';
    oval(c, -6, -7, 2.6, 3.4);
    oval(c, -14, 13, 8, 6); // barking
    c.fillStyle = '#e8716b';
    oval(c, -14, 15, 5, 3);
  } else {
    oval(c, 14, 4, 9, 17, -0.15);
    c.strokeStyle = '#33253a';
    c.lineWidth = 2.4;
    c.beginPath();
    c.arc(-5, -5, 5, 0.2, Math.PI - 0.2);
    c.stroke();
  }
  if (helmet) {
    c.fillStyle = '#cfe8ff30';
    c.strokeStyle = '#e6f2ffcc';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(-3, -2, 33, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
  c.restore();

  if (awake) return;
  c.fillStyle = '#fff4e2';
  c.textAlign = 'center';
  for (let i = 0; i < 3; i++) {
    const t = (time * 0.45 + i / 3) % 1;
    c.globalAlpha = Math.sin(t * Math.PI) * 0.9;
    c.font = `700 ${14 + t * 14}px ui-rounded, "Arial Rounded MT Bold", sans-serif`;
    c.fillText('z', x - 48 - t * 22 + Math.sin(t * 6) * 5, FLOOR_Y - DOG_H - 6 - t * 58);
  }
  c.globalAlpha = 1;
}

export function drawVacuum(c: Ctx, p: PlatformDef, time: number): void {
  const mid = p.x + p.w / 2;
  c.fillStyle = '#20243a';
  for (const dx of [-32, 32]) oval(c, mid + dx, FLOOR_Y - 5, 8, 5);
  c.strokeStyle = '#8f98b5'; // little brush
  c.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    c.beginPath();
    c.moveTo(p.x + 14, FLOOR_Y - 9);
    c.lineTo(p.x + 2 + i * 5 + Math.sin(time * 20 + i) * 3, FLOOR_Y - 1);
    c.stroke();
  }
  c.fillStyle = '#3b4266';
  box(c, p.x, p.y + 8, p.w, 21, 10);
  c.fillStyle = '#59628f';
  box(c, p.x + 4, p.y, p.w - 8, 16, 8);
  c.fillStyle = '#7f8abb';
  box(c, p.x + 12, p.y, p.w - 24, 4, 2);
  c.fillStyle = Math.sin(time * 5) > -0.4 ? '#7fe0a0' : '#3d7a5a';
  oval(c, mid, p.y + 19, 4, 4);
}

/** Streaks that run with the wind, so you can see where it is and which way it goes. */
export function drawWind(c: Ctx, zones: readonly WindDef[], time: number): void {
  c.lineCap = 'round';
  zones.forEach((z, n) => {
    const gx = z.gx ?? 0;
    const gy = z.gy ?? 0;
    const strength = Math.hypot(gx, gy);
    const across = Math.abs(gx) > Math.abs(gy);
    const way = Math.sign(across ? gx : gy);
    const length = across ? z.w : z.h;
    const width = across ? z.h : z.w;
    c.fillStyle = '#ffffff17';
    c.fillRect(z.x, z.y, z.w, z.h);
    c.strokeStyle = '#ffffff';
    c.lineWidth = 3.5;
    const count = Math.max(5, Math.round((length * width) / 10000));
    for (let i = 0; i < count; i++) {
      const lane = ((i * 0.618 + n * 0.3) % 1) * (width - 24) + 12;
      const t = (time * (0.25 + 0.3 * strength) * (260 / length + 0.35) + i * 0.377) % 1;
      const streak = 48 + strength * 26;
      const at = way > 0 ? t * (length - streak) : length - t * (length - streak);
      c.globalAlpha = Math.sin(t * Math.PI) * 0.75;
      c.beginPath();
      for (let k = 0; k <= 6; k++) {
        const along = at + (way * streak * k) / 6;
        const wave = lane + Math.sin(k * 0.9 + t * 9 + i) * 4;
        if (across) c.lineTo(z.x + along, z.y + wave);
        else c.lineTo(z.x + wave, z.y + along);
      }
      c.stroke();
    }
  });
  c.globalAlpha = 1;
}

/** A sprig of catnip, bobbing in the air. */
export function drawCatnip(c: Ctx, time: number): void {
  c.save();
  c.translate(0, Math.sin(time * 2.2) * 4);
  c.fillStyle = '#b6f29a38';
  oval(c, 0, 0, 28 + Math.sin(time * 4) * 2, 28 + Math.sin(time * 4) * 2);
  c.rotate(Math.sin(time * 1.5) * 0.12);
  c.strokeStyle = '#2f7a45';
  c.lineWidth = 3;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0, 19);
  c.lineTo(0, -10);
  c.stroke();
  for (const [x, y, turn] of [[-9, 8, 0.5], [9, 8, -0.5], [-8, -3, 0.6], [8, -3, -0.6]]) {
    c.fillStyle = '#6fcf6a';
    oval(c, x, y, 9, 5, turn);
  }
  c.fillStyle = '#c79bf0';
  for (const [x, y] of [[0, -18], [-5, -12], [5, -12]]) oval(c, x, y, 4.5, 4.5);
  c.restore();
}

/** Sparkles round the cat while points count double. */
export function drawFrenzy(c: Ctx, at: Vec, left: number, time: number): void {
  c.save();
  c.translate(at.x, at.y - 8);
  c.globalAlpha = Math.min(1, left);
  c.fillStyle = '#b6f29a30';
  oval(c, 0, 0, 52, 52);
  for (let i = 0; i < 7; i++) {
    const a = time * 2.4 + (i * Math.PI * 2) / 7;
    const r = 46 + Math.sin(time * 5 + i * 2) * 6;
    const s = 3.5 + Math.sin(time * 8 + i) * 1.5;
    c.fillStyle = i % 2 ? '#c79bf0' : '#b6f29a';
    c.save();
    c.translate(Math.cos(a) * r, Math.sin(a) * r);
    c.rotate(Math.PI / 4);
    c.fillRect(-s, -s, s * 2, s * 2);
    c.restore();
  }
  c.restore();
}

// The dark reaches this far past the room, for wide and tall screens.
const MARGIN = 2000;
/** A quarter of full size is plenty for something this soft. */
const DETAIL = 0.25;

/** The dark of a power cut, with light around the cat and anything that glows. */
export class Darkness {
  private readonly canvas = document.createElement('canvas');
  private readonly glow = document.createElement('canvas');

  /** Made once and used again every frame, because new canvases are slow. */
  private prepare(): void {
    this.canvas.width = (WIDTH + MARGIN * 2) * DETAIL;
    this.canvas.height = (HEIGHT + MARGIN * 2) * DETAIL;
    this.glow.width = this.glow.height = 96;
    const g = this.glow.getContext('2d')!;
    const fade = g.createRadialGradient(48, 48, 12, 48, 48, 48);
    fade.addColorStop(0, '#000');
    fade.addColorStop(1, '#0000');
    g.fillStyle = fade;
    g.fillRect(0, 0, 96, 96);
  }

  /** Starts with the first pounce and ends when the human finds the switch. */
  draw(c: Ctx, round: Round): void {
    if (!round.started || round.over) return;
    if (this.glow.width !== 96) this.prepare();
    const d = this.canvas.getContext('2d')!;
    d.setTransform(DETAIL, 0, 0, DETAIL, MARGIN * DETAIL, MARGIN * DETAIL);
    const depth = Math.min(1, (round.level.seconds - round.timeLeft) / 0.8) * 0.95;
    d.globalAlpha = 1;
    d.globalCompositeOperation = 'copy'; // replaces the last frame
    d.fillStyle = `rgba(6, 8, 22, ${depth})`;
    d.fillRect(-MARGIN, -MARGIN, WIDTH + MARGIN * 2, HEIGHT + MARGIN * 2);
    d.globalCompositeOperation = 'destination-out';
    const light = ({ x, y }: Vec, r: number, power: number) => {
      d.globalAlpha = power;
      d.drawImage(this.glow, x - r, y - r, r * 2, r * 2);
    };
    light(round.room.cat.position, 190, 1);
    for (const item of round.room.items) if (item.kind === 'lantern') light(item.body.position, 125, 0.9);
    for (const at of [...round.treats, ...round.catnip]) light(at, 60, 0.9);
    if (round.timeLeft < 10) light({ x: 1155, y: FLOOR_Y - 10 }, 120, 1 - round.timeLeft / 10);
    c.drawImage(this.canvas, -MARGIN, -MARGIN, WIDTH + MARGIN * 2, HEIGHT + MARGIN * 2);
  }
}
