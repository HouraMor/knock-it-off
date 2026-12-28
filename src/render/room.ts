import type { LevelDef, PlatformDef } from '../levels';
import { FLOOR_Y, HEIGHT, PLATFORM_H } from '../physics';
import { box } from './items';

type Ctx = CanvasRenderingContext2D;

const DOOR = { x: 1085, y: 360, w: 140 };
const WOOD = '#b9784f';
const WOOD_LIGHT = '#d59667';
const WOOD_DARK = '#7d4a35';

/** Everything that never moves. Extends past the edges so odd screen shapes are filled. */
export function drawRoom(c: Ctx, level: LevelDef): void {
  const wall = c.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, level.wall[0]);
  wall.addColorStop(1, level.wall[1]);
  c.fillStyle = wall;
  c.fillRect(-2000, -3000, 5300, 3000 + FLOOR_Y);

  c.fillStyle = '#ffffff08';
  for (let x = -1960; x < 3300; x += 80) c.fillRect(x, -3000, 40, 3000 + FLOOR_Y);

  drawWindow(c, 235, 70);

  c.fillStyle = WOOD_DARK;
  c.fillRect(-2000, FLOOR_Y, 5300, 3000);
  c.fillStyle = '#ffffff0d';
  for (let y = FLOOR_Y + 26; y < HEIGHT + 600; y += 30) c.fillRect(-2000, y, 5300, 2);
  c.fillStyle = '#f3dfc42e';
  c.fillRect(-2000, FLOOR_Y - 14, 5300, 14);

  // Moonlight on the floor
  c.fillStyle = '#cfe0ff14';
  c.beginPath();
  c.moveTo(260, FLOOR_Y);
  c.lineTo(420, FLOOR_Y);
  c.lineTo(520, HEIGHT);
  c.lineTo(300, HEIGHT);
  c.fill();
}

function drawWindow(c: Ctx, x: number, y: number): void {
  c.fillStyle = '#f3dfc4';
  box(c, x - 10, y - 10, 170, 190, 8);
  const sky = c.createLinearGradient(0, y, 0, y + 170);
  sky.addColorStop(0, '#101736');
  sky.addColorStop(1, '#34437c');
  c.fillStyle = sky;
  c.fillRect(x, y, 150, 170);
  c.fillStyle = '#fff3cf';
  c.beginPath();
  c.arc(x + 105, y + 48, 22, 0, Math.PI * 2);
  c.fill();
  for (const [sx, sy] of [[25, 30], [50, 75], [20, 120], [125, 110], [95, 140]]) {
    c.fillRect(x + sx, y + sy, 3, 3);
  }
  c.fillStyle = '#f3dfc4';
  c.fillRect(x + 71, y, 8, 170);
  c.fillRect(x, y + 81, 150, 8);
}

/** The door the human comes through. `glow` is 0 to 1; `open` shows who is there. */
export function drawDoor(c: Ctx, glow: number, open: boolean): void {
  const { x, y, w } = DOOR;
  const h = FLOOR_Y - y;
  c.fillStyle = '#f3dfc4';
  c.fillRect(x - 10, y - 10, w + 20, h + 10);
  if (open) {
    c.fillStyle = '#ffe3a1';
    c.fillRect(x, y, w, h);
    c.fillStyle = '#4b3550';
    c.beginPath(); // a tired human in a dressing gown
    c.arc(x + 70, y + 58, 24, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(x + 48, y + 88);
    c.lineTo(x + 92, y + 88);
    c.lineTo(x + 108, y + 235);
    c.lineTo(x + 32, y + 235);
    c.fill();
    c.fillRect(x + 46, y + 230, 16, h - 230);
    c.fillRect(x + 78, y + 230, 16, h - 230);
    c.strokeStyle = '#4b3550';
    c.lineWidth = 13;
    c.lineCap = c.lineJoin = 'round';
    c.beginPath(); // hands on hips
    c.moveTo(x + 50, y + 98);
    c.lineTo(x + 20, y + 135);
    c.lineTo(x + 46, y + 160);
    c.moveTo(x + 90, y + 98);
    c.lineTo(x + 120, y + 135);
    c.lineTo(x + 94, y + 160);
    c.stroke();
    const beam = c.createLinearGradient(x, 0, x - 420, 0);
    beam.addColorStop(0, '#ffe3a14d');
    beam.addColorStop(1, '#ffe3a100');
    c.fillStyle = beam;
    c.beginPath();
    c.moveTo(x, FLOOR_Y);
    c.lineTo(x + w, FLOOR_Y);
    c.lineTo(x - 60, HEIGHT + 60);
    c.lineTo(x - 420, HEIGHT + 60);
    c.fill();
    return;
  }
  c.fillStyle = '#8a5a48';
  c.fillRect(x, y, w, h);
  c.fillStyle = '#7a4d3e';
  box(c, x + 18, y + 20, w - 36, 100, 6);
  box(c, x + 18, y + 140, w - 36, 110, 6);
  c.fillStyle = '#e8b04a';
  c.beginPath();
  c.arc(x + 18, y + 145, 7, 0, Math.PI * 2);
  c.fill();
  if (glow > 0) {
    c.save();
    c.globalAlpha = glow;
    c.shadowColor = c.fillStyle = '#ffe3a1';
    c.shadowBlur = 30;
    c.fillRect(x + 4, FLOOR_Y - 7, w - 8, 7);
    c.restore();
  }
}

/** A plump cat bed standing on the floor. */
function drawBed(c: Ctx, p: PlatformDef): void {
  const h = FLOOR_Y - p.y;
  c.fillStyle = '#7a4f9e';
  box(c, p.x, p.y + 6, p.w, h - 6, 20);
  c.fillStyle = '#9a6cc0';
  box(c, p.x + 5, p.y + 22, p.w - 10, h - 28, 11);
  c.fillStyle = '#f7d9e8';
  box(c, p.x + 10, p.y, p.w - 20, 22, 11);
  c.fillStyle = '#e5b5cf';
  for (let x = p.x + 36; x < p.x + p.w - 24; x += 30) c.fillRect(x, p.y + 5, 3, 11);
}

export function drawPlatform(c: Ctx, p: PlatformDef): void {
  if (p.style === 'bed') return drawBed(c, p);
  const under = p.y + PLATFORM_H;
  if (p.style === 'counter') {
    c.fillStyle = '#56796f';
    c.fillRect(p.x + 10, under, p.w - 20, FLOOR_Y - under);
    const doors = Math.max(2, Math.round((p.w - 20) / 125));
    const dw = (p.w - 20) / doors;
    for (let i = 0; i < doors; i++) {
      c.fillStyle = '#668c81';
      box(c, p.x + 18 + i * dw, under + 12, dw - 16, FLOOR_Y - under - 30, 6);
      c.fillStyle = '#e8b04a';
      c.fillRect(p.x + 10 + (i + 0.5) * dw - 12, under + 24, 24, 5);
    }
  } else if (p.style === 'table') {
    c.fillStyle = WOOD_DARK;
    c.fillRect(p.x + 18, under, 14, FLOOR_Y - under);
    c.fillRect(p.x + p.w - 32, under, 14, FLOOR_Y - under);
    c.fillRect(p.x + 18, under, p.w - 36, 16);
  } else {
    c.fillStyle = WOOD_DARK;
    for (const bx of [p.x + 30, p.x + p.w - 42]) {
      c.beginPath();
      c.moveTo(bx, under);
      c.lineTo(bx + 12, under);
      c.lineTo(bx + 12, under + 26);
      c.fill();
    }
  }
  c.fillStyle = WOOD;
  box(c, p.x, p.y, p.w, PLATFORM_H, 4);
  c.fillStyle = WOOD_LIGHT;
  c.fillRect(p.x + 3, p.y, p.w - 6, 4);
}
