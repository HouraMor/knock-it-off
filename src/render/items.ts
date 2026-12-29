import type { ItemKind } from '../levels';

type Ctx = CanvasRenderingContext2D;

export const SHARD_COLORS: Record<ItemKind, string[]> = {
  mug: ['#fbf3e4', '#e8d9c0', '#6fb7c9'],
  vase: ['#ef6f6c', '#c94f55', '#ffd9b8'],
  pot: ['#c8693d', '#96482a', '#4a3026', '#5fae6b'],
  book: ['#fff'],
  yarn: ['#fff'],
  bowl: ['#bfe9f5', '#7cc7e0', '#ffffff'],
  gnome: ['#d9483f', '#4a78b8', '#fbf3e4', '#f0bd98'],
  castle: ['#e2b46c', '#c9964f', '#f4d49a'],
  lantern: ['#ffd36b', '#d9483f', '#fff0b8'],
  snowman: ['#ffffff', '#dcebf5', '#c3d9e8'],
  piggy: ['#f29bb0', '#d97a92', '#ffd36b', '#ffe9a8'],
};

const BOOKS = ['#d9574f', '#3f8f86', '#e8b04a', '#6b6fc4', '#c77fa8'];

/** Draws an item centred on 0,0, matching the sizes in ITEM_SPECS. */
export function drawItem(c: Ctx, kind: ItemKind, id: number, time: number, hits = 0): void {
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
    case 'gnome':
      c.fillStyle = '#4a78b8'; // coat
      box(c, -18, -2, 36, 34, 9);
      c.fillStyle = '#3a2d3a';
      box(c, -18, 27, 16, 8, 3);
      box(c, 2, 27, 16, 8, 3);
      c.fillStyle = '#33425f';
      c.fillRect(-18, 15, 36, 5);
      c.fillStyle = '#ffd36b';
      c.fillRect(-4, 14, 8, 7);
      c.fillStyle = '#f0bd98'; // face
      box(c, -12, -16, 24, 16, 7);
      c.fillStyle = '#ffffff'; // beard
      c.beginPath();
      c.moveTo(-14, -7);
      c.quadraticCurveTo(-13, 11, 0, 14);
      c.quadraticCurveTo(13, 11, 14, -7);
      c.quadraticCurveTo(0, 1, -14, -7);
      c.fill();
      c.fillStyle = '#33253a';
      c.fillRect(-7, -11, 3, 4);
      c.fillRect(4, -11, 3, 4);
      c.fillStyle = '#e08f78';
      c.beginPath();
      c.arc(0, -6, 3.6, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#d9483f'; // hat
      c.beginPath();
      c.moveTo(-17, -13);
      c.quadraticCurveTo(-7, -22, -2, -36);
      c.quadraticCurveTo(8, -24, 17, -13);
      c.fill();
      break;
    case 'castle':
      c.fillStyle = '#e2b46c';
      c.fillRect(-30, -4, 60, 29);
      c.fillRect(-32, -16, 18, 41);
      c.fillRect(14, -16, 18, 41);
      c.fillRect(-10, -14, 20, 20);
      c.fillStyle = '#f4d49a'; // battlements
      for (const x of [-32, -20, 14, 26]) c.fillRect(x, -22, 6, 8);
      for (const x of [-10, -2, 6]) c.fillRect(x, -19, 4, 6);
      c.fillStyle = '#a87538';
      c.beginPath();
      c.arc(0, 14, 7, Math.PI, 0);
      c.lineTo(7, 25);
      c.lineTo(-7, 25);
      c.fill();
      c.fillRect(-25, -6, 4, 9);
      c.fillRect(21, -6, 4, 9);
      c.fillStyle = '#c9964f';
      c.fillRect(-32, 8, 18, 2);
      c.fillRect(14, 8, 18, 2);
      c.strokeStyle = '#7d4a35';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, -18);
      c.lineTo(0, -36);
      c.stroke();
      c.fillStyle = '#e2574c';
      c.beginPath();
      c.moveTo(1, -36);
      c.lineTo(15, -31);
      c.lineTo(1, -26);
      c.fill();
      break;
    case 'lantern':
      c.fillStyle = `rgba(255, 211, 107, ${0.2 + Math.sin(time * 3 + id) * 0.05})`;
      c.beginPath();
      c.arc(0, 0, 32, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#7a2f35';
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(0, -20, 7, Math.PI, 0);
      c.stroke();
      c.fillStyle = '#e8574a';
      box(c, -15, -17, 30, 35, 11);
      c.fillStyle = '#ffd36b';
      box(c, -8, -15, 16, 31, 8);
      c.fillStyle = '#fff3c4';
      box(c, -3, -9, 6, 19, 3);
      c.fillStyle = '#7a2f35';
      box(c, -10, -21, 20, 6, 2);
      box(c, -10, 17, 20, 7, 2);
      break;
    case 'snowman':
      c.strokeStyle = '#7d5a45'; // twig arms
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(-14, 0);
      c.lineTo(-27, -10);
      c.moveTo(14, 0);
      c.lineTo(27, -10);
      c.stroke();
      c.fillStyle = '#dcebf5';
      c.beginPath();
      c.arc(0, 15, 21, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(-2, 13, 18.5, 0, Math.PI * 2);
      c.arc(0, -13, 14, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#d9483f'; // scarf
      box(c, -13, -4, 26, 6, 3);
      box(c, 5, -2, 6, 15, 2);
      c.fillStyle = '#33253a';
      box(c, -14, -26, 28, 4, 2);
      c.fillRect(-9, -36, 18, 11);
      for (const [x, y] of [[-5, -16], [5, -16], [0, 9], [0, 18]]) {
        c.beginPath();
        c.arc(x, y, 1.9, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = '#f08a3c';
      c.beginPath();
      c.moveTo(-1, -13);
      c.lineTo(11, -10);
      c.lineTo(-1, -8);
      c.fill();
      break;
    case 'piggy':
      c.fillStyle = '#d97a92';
      for (const x of [-16, 10]) box(c, x, 12, 9, 10, 3);
      c.strokeStyle = '#d97a92';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(-26, -2, 5, 0.5, 5);
      c.stroke();
      c.fillStyle = '#f29bb0';
      c.beginPath();
      c.ellipse(0, 0, 25, 19, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#d97a92';
      c.beginPath();
      c.moveTo(6, -16);
      c.lineTo(17, -23);
      c.lineTo(18, -10);
      c.fill();
      box(c, 19, -5, 9, 13, 4);
      c.fillStyle = '#7d3a4e';
      c.fillRect(-9, -18, 14, 3.5); // coin slot
      for (const [x, y, r] of [[13, -5, 2.4], [24, -1, 1.3], [24, 4, 1.3]]) {
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
      }
      c.strokeStyle = '#7d3a4e';
      c.lineWidth = 2;
      c.lineJoin = 'round';
      for (const crack of [[-6, -14, -1, -7, -8, -1, -2, 6], [-20, 2, -13, 5, -14, 11, -7, 14]].slice(0, hits)) {
        c.beginPath();
        for (let i = 0; i < crack.length; i += 2) c.lineTo(crack[i], crack[i + 1]);
        c.stroke();
      }
      break;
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
