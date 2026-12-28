type Ctx = CanvasRenderingContext2D;

export type CatPose = 'idle' | 'aim' | 'fly' | 'smug';

const FUR = '#f2994a';
const DARK = '#c96a22';
const CREAM = '#fff0da';
const INK = '#33253a';

/** Draws the cat centred on 0,0 with its paws at y = 26, facing right. */
export function drawCat(c: Ctx, pose: CatPose, time: number, facing: number, tilt: number): void {
  c.save();
  c.scale(facing, 1);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  if (pose === 'fly') flying(c, time, tilt);
  else if (pose === 'aim') crouching(c, time);
  else sitting(c, time, pose === 'smug');
  c.restore();
}

function sitting(c: Ctx, time: number, smug: boolean): void {
  const sway = Math.sin(time * 2) * 6;
  tail(c, -16, 20, -44, 18 + sway * 0.4, -36 + sway, -14);
  c.fillStyle = FUR;
  c.beginPath();
  c.moveTo(-24, 26);
  c.bezierCurveTo(-28, 2, -10, -14, 6, -14);
  c.bezierCurveTo(18, -10, 18, 14, 17, 26);
  c.fill();
  stripes(c, -20, 8);
  c.fillStyle = CREAM;
  ellipse(c, 10, 8, 7, 12);
  ellipse(c, 13, 24, 7, 4);
  ellipse(c, 1, 24, 7, 4);
  const blink = smug || time % 3.7 < 0.13;
  head(c, 7, -22 + Math.sin(time * 2) * 0.6, blink ? 'closed' : 'open', smug, 0);
}

function crouching(c: Ctx, time: number): void {
  const wiggle = Math.sin(time * 22) * 2.5;
  tail(c, -22 + wiggle, 8, -42 + wiggle, 0, -40 - wiggle * 2, -24);
  c.fillStyle = FUR;
  c.beginPath();
  c.moveTo(-28 + wiggle, 26);
  c.bezierCurveTo(-36 + wiggle, -4, -14 + wiggle, -8, 2, 4);
  c.bezierCurveTo(18, 6, 22, 18, 22, 26);
  c.fill();
  stripes(c, -22 + wiggle, 8);
  c.fillStyle = CREAM;
  ellipse(c, 20, 23, 8, 4);
  ellipse(c, -16 + wiggle, 23, 9, 4);
  head(c, 14, -1, 'wide', false, -0.2);
}

function flying(c: Ctx, time: number, tilt: number): void {
  c.rotate(tilt);
  const flap = Math.sin(time * 18) * 3;
  tail(c, -26, 0, -44, -6, -54, 6 + flap);
  c.strokeStyle = DARK;
  c.lineWidth = 9;
  line(c, -20, 8, -36, 18 + flap);
  line(c, 14, 8, 36, 12 - flap);
  c.fillStyle = FUR;
  ellipse(c, -2, 2, 30, 15);
  stripes(c, -16, -6);
  c.strokeStyle = FUR;
  c.lineWidth = 9;
  line(c, -18, 6, -38, 10 - flap);
  line(c, 14, 4, 40, 2 + flap);
  c.fillStyle = CREAM;
  ellipse(c, 41, 2 + flap, 5, 5);
  ellipse(c, 37, 12 - flap, 5, 5);
  head(c, 22, -10, 'wide', true, 0.25);
}

function head(c: Ctx, x: number, y: number, eyes: 'open' | 'closed' | 'wide', smile: boolean, ears: number): void {
  c.save();
  c.translate(x, y);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    c.rotate(ears);
    c.fillStyle = FUR;
    triangle(c, 4, -12, 17, -27, 19, -5);
    c.fillStyle = '#f7b6a5';
    triangle(c, 9, -13, 15.5, -21, 16, -9);
    c.restore();
  }
  c.fillStyle = FUR;
  ellipse(c, 0, 0, 21, 17);
  c.strokeStyle = DARK;
  c.lineWidth = 3;
  line(c, 0, -15, 0, -9);
  line(c, -6, -14, -5, -10);
  line(c, 6, -14, 5, -10);
  c.fillStyle = CREAM;
  ellipse(c, 0, 7, 11, 7);

  c.strokeStyle = INK;
  c.lineWidth = 2;
  for (const side of [-1, 1]) {
    if (eyes === 'closed') {
      c.beginPath();
      c.arc(side * 9, -2, 4, Math.PI, 0);
      c.stroke();
    } else {
      c.fillStyle = '#d8f07a';
      ellipse(c, side * 9, -2, 5, 5.5);
      c.fillStyle = INK;
      ellipse(c, side * 9 + 1, -2, eyes === 'wide' ? 3.8 : 1.8, 4.6);
      c.fillStyle = '#fff';
      ellipse(c, side * 9 + 2, -4, 1.2, 1.2);
    }
  }
  c.fillStyle = '#e8716b';
  triangle(c, -2.5, 3, 2.5, 3, 0, 6);
  c.lineWidth = 1.6;
  c.beginPath();
  const w = smile ? 6 : 4;
  c.arc(-w / 2, 6.5, w / 2, 0, Math.PI);
  c.arc(w / 2, 6.5, w / 2, Math.PI, 0, true);
  c.stroke();
  c.strokeStyle = '#fff0daaa';
  c.lineWidth = 1.2;
  for (const side of [-1, 1]) {
    line(c, side * 12, 5, side * 27, 2);
    line(c, side * 12, 8, side * 27, 9);
  }
  c.restore();
}

function tail(c: Ctx, x: number, y: number, cx: number, cy: number, ex: number, ey: number): void {
  c.strokeStyle = FUR;
  c.lineWidth = 9;
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(cx, cy, ex, ey);
  c.stroke();
  c.fillStyle = CREAM;
  ellipse(c, ex, ey, 4.6, 4.6);
}

function stripes(c: Ctx, x: number, y: number): void {
  c.strokeStyle = DARK;
  c.lineWidth = 3;
  for (let i = 0; i < 3; i++) line(c, x + i * 7, y - i * 4, x + i * 7 + 2, y - i * 4 + 9);
}

function ellipse(c: Ctx, x: number, y: number, rx: number, ry: number): void {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
}

function line(c: Ctx, x1: number, y1: number, x2: number, y2: number): void {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}

function triangle(c: Ctx, ...p: [number, number, number, number, number, number]): void {
  c.beginPath();
  c.moveTo(p[0], p[1]);
  c.lineTo(p[2], p[3]);
  c.lineTo(p[4], p[5]);
  c.fill();
}
