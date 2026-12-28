import type { ItemKind } from '../levels';

type Ctx = CanvasRenderingContext2D;

export const SHARD_COLORS: Record<ItemKind, string[]> = {
  mug: ['#fbf3e4', '#e8d9c0', '#6fb7c9'],
  vase: ['#ef6f6c', '#c94f55', '#ffd9b8'],
  pot: ['#c8693d', '#96482a', '#4a3026', '#5fae6b'],
  book: ['#fff'],
  yarn: ['#fff'],
  bowl: ['#bfe9f5', '#7cc7e0', '#ffffff'],
};

const BOOKS = ['#d9574f', '#3f8f86', '#e8b04a', '#6b6fc4', '#c77fa8'];

/** Draws an item centred on 0,0, matching the sizes in ITEM_SPECS. */
export function drawItem(c: Ctx, kind: ItemKind, id: number, time: number): void {
  switch (kind) {
    case 'mug':
      c.strokeStyle = '#e8d9c0';
      c.lineWidth = 5;
      c.beginPath();
      c.arc(14, 1, 8, -1.3, 1.3);
      c.stroke();
      c.fillStyle = '#fbf3e4';
      box(c, -17, -18, 30, 36, 5);
      c.fillStyle = '#6fb7c9';
      c.fillRect(-17, -3, 30, 8);
      c.fillStyle = '#4a3026';
      c.fillRect(-14, -18, 24, 3);
      break;
    case 'vase':
      c.fillStyle = '#ef6f6c';
      c.beginPath();
      c.moveTo(-10, -37);
      c.lineTo(10, -37);
      c.bezierCurveTo(4, -22, 17, -14, 17, 6);
      c.bezierCurveTo(17, 22, 10, 30, 11, 37);
      c.lineTo(-11, 37);
      c.bezierCurveTo(-10, 30, -17, 22, -17, 6);
      c.bezierCurveTo(-17, -14, -4, -22, -10, -37);
      c.fill();
      c.fillStyle = '#ffd9b8';
      c.fillRect(-16.5, 0, 33, 5);
      c.fillRect(-15.5, 11, 31, 3);
      c.fillStyle = '#c94f55';
      box(c, -12, -38, 24, 5, 2);
      break;
    case 'pot': {
      c.strokeStyle = '#4c9559';
      c.lineWidth = 3;
      for (const [x, y, r] of [[-20, -48, -0.7], [0, -60, 0], [20, -48, 0.7]] as const) {
        c.beginPath();
        c.moveTo(0, -22);
        c.quadraticCurveTo(x * 0.2, y * 0.8, x, y);
        c.stroke();
        c.save();
        c.translate(x, y);
        c.rotate(r);
        c.fillStyle = '#5fae6b';
        c.beginPath();
        c.ellipse(0, 0, 8, 15, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
      c.fillStyle = '#c8693d';
      c.beginPath();
      c.moveTo(-23, -18);
      c.lineTo(23, -18);
      c.lineTo(17, 30);
      c.lineTo(-17, 30);
      c.fill();
      c.fillStyle = '#e07f4f';
      box(c, -26, -30, 52, 14, 3);
      break;
    }
    case 'book':
      c.fillStyle = BOOKS[id % BOOKS.length];
      box(c, -8, -36, 16, 72, 2);
      c.fillStyle = '#fff4e2cc';
      c.fillRect(-8, -26, 16, 3);
      c.fillRect(-4, -14, 8, 22);
      c.fillRect(-8, 24, 16, 3);
      break;
    case 'yarn':
      c.fillStyle = '#e889b5';
      c.beginPath();
      c.arc(0, 0, 18, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#b9578a';
      c.lineWidth = 2;
      for (let i = -1; i <= 1; i++) {
        c.beginPath();
        c.ellipse(0, 0, 17, 4 + Math.abs(i) * 7, 0.7, i < 0 ? Math.PI : 0, i < 0 ? 0 : Math.PI);
        c.stroke();
        c.beginPath();
        c.ellipse(0, 0, 17, 5 + Math.abs(i) * 6, -0.8, i < 0 ? Math.PI : 0, i < 0 ? 0 : Math.PI);
        c.stroke();
      }
      break;
    case 'bowl': {
      const glass = () => {
        c.beginPath();
        c.moveTo(-20, -26);
        c.bezierCurveTo(-38, -4, -30, 18, -17, 26);
        c.lineTo(17, 26);
        c.bezierCurveTo(30, 18, 38, -4, 20, -26);
        c.closePath();
      };
      c.save();
      glass();
      c.fillStyle = '#dff6ff40';
      c.fill();
      c.clip();
      c.fillStyle = '#58b7dbcc';
      c.fillRect(-34, -12, 68, 40);
      c.fillStyle = '#f0d9a0';
      c.fillRect(-34, 20, 68, 8);
      const swim = Math.sin(time * 1.4 + id);
      const face = Math.cos(time * 1.4 + id) >= 0 ? 1 : -1;
      c.translate(swim * 11, 4 + Math.sin(time * 2.3) * 2);
      c.scale(face, 1);
      c.fillStyle = '#ffb02e';
      c.beginPath();
      c.ellipse(0, 0, 9, 6, 0, 0, Math.PI * 2);
      c.moveTo(-6, 0);
      c.lineTo(-15, -6);
      c.lineTo(-15, 6);
      c.fill();
      c.fillStyle = '#33253a';
      c.beginPath();
      c.arc(4, -1, 1.6, 0, Math.PI * 2);
      c.fill();
      c.restore();
      glass();
      c.strokeStyle = '#e6f8ffcc';
      c.lineWidth = 2.5;
      c.stroke();
      break;
    }
  }
}

/** A fish-shaped biscuit, bobbing in the air. */
export function drawTreat(c: Ctx, time: number): void {
  c.save();
  c.translate(0, Math.sin(time * 2.5) * 4);
  c.fillStyle = '#ffe08a2e';
  c.beginPath();
  c.arc(0, 0, 27 + Math.sin(time * 4) * 2, 0, Math.PI * 2);
  c.fill();
  c.rotate(Math.sin(time * 1.7) * 0.15);
  c.scale(1.2, 1.2);
  c.fillStyle = '#e8b060';
  c.strokeStyle = '#9c6428';
  c.lineWidth = 2.5;
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(-9, 0);
  c.quadraticCurveTo(4, -17, 19, 0);
  c.quadraticCurveTo(4, 17, -9, 0);
  c.lineTo(-19, -9);
  c.lineTo(-16, 0);
  c.lineTo(-19, 9);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = '#9c6428';
  for (const [x, y] of [[11, -2], [2, -3], [3, 4], [-4, 0]]) {
    c.beginPath();
    c.arc(x, y, 1.7, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

export function box(c: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.fill();
}
