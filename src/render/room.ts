import type { LevelDef, PlatformDef, Scene } from '../levels';
import { FLOOR_Y, HEIGHT, PLATFORM_H } from '../physics';
import { drawVacuum } from './challenges';
import { box } from './items';
import { SCENERY } from './outdoors';

type Ctx = CanvasRenderingContext2D;

const DOOR = { x: 1085, y: 360, w: 140 };
const WOOD_DARK = '#7d4a35';

interface Look {
  wood: string;
  light: string; // top edge
  dark: string; // legs, posts and brackets
  counter: string;
  panel: string;
  trim: string;
  bed: [base: string, side: string, cushion: string, seam: string];
}
const LOOKS: Record<Scene, Look> = {
  house: {
    wood: '#b9784f', light: '#d59667', dark: WOOD_DARK, counter: '#56796f', panel: '#668c81', trim: '#e8b04a',
    bed: ['#7a4f9e', '#9a6cc0', '#f7d9e8', '#e5b5cf'],
  },
  garden: {
    wood: '#a8703f', light: '#cd9560', dark: '#704a2e', counter: '#7d5a42', panel: '#936c50', trim: '#5fae6b',
    bed: ['#b8483f', '#d9665a', '#fff0d8', '#e8c9a0'],
  },
  beach: {
    wood: '#c08a58', light: '#e6b888', dark: '#7f5638', counter: '#2f7d86', panel: '#46999f', trim: '#ffe2ae',
    bed: ['#d9603f', '#f08a5c', '#fff4dc', '#f2b27e'],
  },
  roof: {
    wood: '#7f86a8', light: '#aab2d0', dark: '#4a4f72', counter: '#8a4a48', panel: '#a05c55', trim: '#6e3a3c',
    bed: ['#2f6d7a', '#4591a0', '#d8f0ee', '#a5cfd0'],
  },
  snow: {
    wood: '#8f5f45', light: '#f4fafd', dark: '#5f3f33', counter: '#7a4f3d', panel: '#8f6049', trim: '#5f3f33',
    bed: ['#a83a4a', '#c95a68', '#fdeeee', '#e8bfc4'],
  },
  harbour: {
    wood: '#8c93a3', light: '#c2c9d6', dark: '#4c5468', counter: '#b5523f', panel: '#c9654f', trim: '#7d3428',
    bed: ['#2f5f8a', '#4a80ad', '#fff4dc', '#d8c8a0'],
  },
  hill: {
    wood: '#a8703f', light: '#d9a56a', dark: '#6f4b30', counter: '#8a8f86', panel: '#a0a59b', trim: '#6b7068',
    bed: ['#8a6a2f', '#b08a42', '#fff3d0', '#e0c890'],
  },
  moon: {
    wood: '#aeb6d6', light: '#e6ebff', dark: '#5d6590', counter: '#5a628c', panel: '#6f78a5', trim: '#7fe0d0',
    bed: ['#5b46a0', '#7d66c4', '#e9e2ff', '#bcaef0'],
  },
};

/** Everything that never moves. Extends past the edges so odd screen shapes are filled. */
export function drawRoom(c: Ctx, level: LevelDef): void {
  if (level.scene && level.scene !== 'house') return SCENERY[level.scene](c, level);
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
function drawBed(c: Ctx, p: PlatformDef, [base, side, cushion, seam]: Look['bed']): void {
  const h = FLOOR_Y - p.y;
  c.fillStyle = base;
  box(c, p.x, p.y + 6, p.w, h - 6, 20);
  c.fillStyle = side;
  box(c, p.x + 5, p.y + 22, p.w - 10, h - 28, 11);
  c.fillStyle = cushion;
  box(c, p.x + 10, p.y, p.w - 20, 22, 11);
  c.fillStyle = seam;
  for (let x = p.x + 36; x < p.x + p.w - 24; x += 30) c.fillRect(x, p.y + 5, 3, 11);
}

/** Outdoors there is no wall to hang shelves on, so they stand on posts. */
export function drawPosts(c: Ctx, level: LevelDef): void {
  const scene = level.scene ?? 'house';
  if (scene === 'house') return;
  c.fillStyle = LOOKS[scene].dark;
  c.globalAlpha = 0.6;
  for (const p of level.platforms) {
    if (p.style !== 'shelf' || p.move) continue;
    for (const x of [p.x + 18, p.x + p.w - 28]) {
      c.fillRect(x, p.y + PLATFORM_H, 10, FLOOR_Y - p.y - PLATFORM_H);
    }
  }
  c.globalAlpha = 1;
}

/** Moving shelves hang from above. On the moon small jets hold them up instead. */
function drawRopes(c: Ctx, p: PlatformDef, jets: boolean): void {
  for (const x of [p.x + 22, p.x + p.w - 22]) {
    if (jets) {
      c.fillStyle = '#5d6590';
      box(c, x - 9, p.y + PLATFORM_H - 2, 18, 12, 3);
      c.fillStyle = '#7fe0d08c';
      c.beginPath();
      c.moveTo(x - 6, p.y + PLATFORM_H + 10);
      c.lineTo(x + 6, p.y + PLATFORM_H + 10);
      c.lineTo(x, p.y + PLATFORM_H + 30);
      c.fill();
    } else {
      c.strokeStyle = '#33253a99';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(x, p.y);
      c.lineTo(x, -3000);
      c.stroke();
      c.fillStyle = '#e8b04a';
      c.beginPath();
      c.arc(x, p.y - 1, 6, 0, Math.PI * 2);
      c.fill();
    }
  }
}

function drawChimney(c: Ctx, p: PlatformDef, look: Look): void {
  const left = p.x + 10;
  const right = p.x + p.w - 10;
  const top = p.y + PLATFORM_H;
  c.fillStyle = look.trim;
  c.fillRect(left, top, right - left, FLOOR_Y - top);
  for (let y = top + 3, row = 0; y < FLOOR_Y; y += 18, row++) {
    for (let x = left - (row % 2) * 20, i = row; x < right; x += 40, i++) {
      const from = Math.max(left, x);
      c.fillStyle = i % 3 ? look.counter : look.panel;
      c.fillRect(from, y, Math.min(right, x + 37) - from, Math.min(15, FLOOR_Y - y));
    }
  }
}

export function drawPlatform(c: Ctx, p: PlatformDef, scene: Scene, time: number): void {
  const look = LOOKS[scene];
  if (p.style === 'vacuum') return drawVacuum(c, p, time);
  if (p.move) drawRopes(c, p, scene === 'moon');
  if (p.style === 'bed') return drawBed(c, p, look.bed);
  const under = p.y + PLATFORM_H;
  if (p.style === 'counter' && scene === 'roof') drawChimney(c, p, look);
  else if (p.style === 'counter') {
    c.fillStyle = look.counter;
    c.fillRect(p.x + 10, under, p.w - 20, FLOOR_Y - under);
    const doors = Math.max(2, Math.round((p.w - 20) / 125));
    const dw = (p.w - 20) / doors;
    for (let i = 0; i < doors; i++) {
      c.fillStyle = look.panel;
      box(c, p.x + 18 + i * dw, under + 12, dw - 16, FLOOR_Y - under - 30, 6);
      c.fillStyle = look.trim;
      c.fillRect(p.x + 10 + (i + 0.5) * dw - 12, under + 24, 24, 5);
    }
  } else if (p.style === 'table') {
    c.fillStyle = look.dark;
    c.fillRect(p.x + 18, under, 14, FLOOR_Y - under);
    c.fillRect(p.x + p.w - 32, under, 14, FLOOR_Y - under);
    c.fillRect(p.x + 18, under, p.w - 36, 16);
  } else {
    c.fillStyle = look.dark;
    for (const bx of [p.x + 30, p.x + p.w - 42]) {
      c.beginPath();
      c.moveTo(bx, under);
      c.lineTo(bx + 12, under);
      c.lineTo(bx + 12, under + 26);
      c.fill();
    }
  }
  c.fillStyle = look.wood;
  box(c, p.x, p.y, p.w, PLATFORM_H, 4);
  c.fillStyle = look.light;
  c.fillRect(p.x + 3, p.y, p.w - 6, 4);
}
