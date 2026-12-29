import type { Outfit, Skin } from '../skins';

type Ctx = CanvasRenderingContext2D;

export type CatPose = 'idle' | 'aim' | 'fly' | 'smug';

const INK = '#33253a';

/** Draws the cat centred on 0,0 with its paws at y = 26, facing right. */
export function drawCat(c: Ctx, skin: Skin, pose: CatPose, time: number, facing: number, tilt: number): void {
  c.save();
  c.scale(facing, 1);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  if (pose === 'fly') flying(c, skin, time, tilt);
  else if (pose === 'aim') crouching(c, skin, time);
  else sitting(c, skin, time, pose === 'smug');
  c.restore();
}

function sitting(c: Ctx, skin: Skin, time: number, smug: boolean): void {
  const sway = Math.sin(time * 2) * 6;
  tail(c, skin, time, -16, 20, -44, 18 + sway * 0.4, -36 + sway, -14);
  if (skin.longHair) {
    c.fillStyle = skin.fur;
    fluff(c, -4, 8, 22, 15, 11, 7, time);
  }
  body(c, skin, -20, 8, () => {
    c.moveTo(-24, 26);
    c.bezierCurveTo(-28, 2, -10, -14, 6, -14);
    c.bezierCurveTo(18, -10, 18, 14, 17, 26);
  });
  c.fillStyle = skin.chest;
  if (skin.longHair) fluff(c, 10, 4, 8, 10, 7, 5, time);
  else ellipse(c, 10, 8, 7, 12);
  c.fillStyle = skin.paws;
  ellipse(c, 13, 24, 7, 4);
  ellipse(c, 1, 24, 7, 4);
  const blink = smug || time % 3.7 < 0.13;
  head(c, skin, time, 7, -22 + Math.sin(time * 2) * 0.6, blink ? 'closed' : 'open', smug, 0);
}

function crouching(c: Ctx, skin: Skin, time: number): void {
  const wiggle = Math.sin(time * 22) * 2.5;
  tail(c, skin, time, -22 + wiggle, 8, -42 + wiggle, 0, -40 - wiggle * 2, -24);
  if (skin.longHair) {
    c.fillStyle = skin.fur;
    fluff(c, -8 + wiggle, 12, 26, 11, 11, 7, time);
  }
  body(c, skin, -22 + wiggle, 8, () => {
    c.moveTo(-28 + wiggle, 26);
    c.bezierCurveTo(-36 + wiggle, -4, -14 + wiggle, -8, 2, 4);
    c.bezierCurveTo(18, 6, 22, 18, 22, 26);
  });
  c.fillStyle = skin.paws;
  ellipse(c, 20, 23, 8, 4);
  ellipse(c, -16 + wiggle, 23, 9, 4);
  head(c, skin, time, 14, -1, 'wide', false, -0.2);
}

function flying(c: Ctx, skin: Skin, time: number, tilt: number): void {
  c.rotate(tilt);
  const flap = Math.sin(time * 18) * 3;
  tail(c, skin, time * 4, -26, 0, -44, -6, -54, 6 + flap);
  c.strokeStyle = skin.pattern === 'tabby' ? skin.mark : skin.fur;
  c.lineWidth = 9;
  line(c, -20, 8, -36, 18 + flap);
  line(c, 14, 8, 36, 12 - flap);
  if (skin.longHair) {
    c.fillStyle = skin.fur;
    fluff(c, -6, 3, 27, 13, 12, 9, time * 5);
  }
  body(c, skin, -16, -6, () => c.ellipse(-2, 2, 30, 15, 0, 0, Math.PI * 2));
  c.strokeStyle = skin.fur;
  c.lineWidth = 9;
  line(c, -18, 6, -38, 10 - flap);
  line(c, 14, 4, 40, 2 + flap);
  c.fillStyle = skin.paws;
  ellipse(c, 41, 2 + flap, 5, 5);
  ellipse(c, 37, 12 - flap, 5, 5);
  head(c, skin, time * 3, 22, -10, 'wide', true, 0.25);
}

/** Fills the body shape, then paints the coat pattern inside it. */
function body(c: Ctx, skin: Skin, x: number, y: number, shape: () => void): void {
  c.save();
  c.beginPath();
  shape();
  c.fillStyle = skin.fur;
  c.fill();
  c.clip();
  c.strokeStyle = c.fillStyle = skin.mark;
  c.lineWidth = 3;
  switch (skin.pattern) {
    case 'tabby':
      for (let i = 0; i < 3; i++) line(c, x + i * 7, y - i * 4, x + i * 7 + 2, y - i * 4 + 9);
      break;
    case 'calico':
      ellipse(c, x + 3, y + 1, 10, 9);
      c.fillStyle = skin.tail;
      ellipse(c, x + 20, y - 7, 9, 7);
      ellipse(c, x + 9, y + 16, 7, 6);
      break;
    case 'spots':
      for (const [sx, sy] of [[0, 0], [9, -6], [18, -10], [4, 9], [14, 3], [24, -2], [10, 14]]) rosette(c, x + sx, y + sy);
      break;
    case 'wrinkles':
      c.lineWidth = 1.6;
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.arc(x + 6 + i * 6, y - i * 2 - 2, 10, 0.5, 1.7);
        c.stroke();
      }
      break;
    case 'stars':
      for (const [sx, sy, r] of [[2, 2, 1.8], [10, -4, 1.3], [8, 11, 1.2], [18, 3, 1.8], [22, -9, 1.2], [0, 14, 1.4]]) {
        ellipse(c, x + sx, y + sy, r, r);
      }
      break;
  }
  c.restore();
}

function head(
  c: Ctx, skin: Skin, time: number, x: number, y: number,
  eyes: 'open' | 'closed' | 'wide', smile: boolean, tilt: number,
): void {
  const bald = skin.pattern === 'wrinkles';
  c.save();
  c.translate(x, y);
  if (skin.longHair) {
    c.fillStyle = skin.fur;
    fluff(c, 0, 4, 22, 16, 12, 6, time);
  }
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    c.rotate(tilt);
    if (bald) c.scale(1.25, 1.2);
    c.fillStyle = skin.pattern === 'calico' && side < 0 ? skin.tail : skin.ears;
    triangle(c, 4, -12, 17, -27, 19, -5);
    c.fillStyle = '#f7b6a5';
    triangle(c, 9, -13, 15.5, -21, 16, -9);
    if (skin.longHair) {
      c.strokeStyle = skin.chest; // ear tufts
      c.lineWidth = 2;
      line(c, 10, -11, 15, -19);
      line(c, 13, -10, 18, -16);
      if (skin.pattern === 'tabby') {
        c.strokeStyle = skin.ears; // lynx tips
        line(c, 17, -26, 19, -31);
      }
    }
    c.restore();
  }

  c.save();
  c.beginPath();
  c.ellipse(0, 0, 21, 17, 0, 0, Math.PI * 2);
  c.fillStyle = skin.fur;
  c.fill();
  c.clip();
  c.strokeStyle = c.fillStyle = skin.mark;
  switch (skin.pattern) {
    case 'tabby':
      c.lineWidth = 3;
      line(c, 0, -15, 0, -9);
      line(c, -6, -14, -5, -10);
      line(c, 6, -14, 5, -10);
      break;
    case 'spots':
      c.lineWidth = 2.6;
      line(c, -3, -15, -2, -9);
      line(c, 3, -15, 2, -9);
      for (const side of [-1, 1]) {
        ellipse(c, side * 9, -12, 2, 1.6);
        line(c, side * 16, -1, side * 21, -3);
        line(c, side * 16, 4, side * 21, 5);
      }
      break;
    case 'points':
      ellipse(c, 0, 5, 14, 13);
      break;
    case 'calico':
      ellipse(c, 14, -9, 13, 12);
      c.fillStyle = skin.tail;
      ellipse(c, -16, -10, 12, 10);
      break;
    case 'wrinkles':
      c.lineWidth = 1.5;
      for (const [r, top] of [[7, -8], [10, -8], [13, -8]]) {
        c.beginPath();
        c.arc(0, top + r - 3, r, -2.1, -1.04);
        c.stroke();
      }
      break;
    case 'stars':
      ellipse(c, 0, -11, 2, 2);
      ellipse(c, -7, -10, 1.2, 1.2);
      ellipse(c, 7, -10, 1.2, 1.2);
      break;
  }
  c.restore();

  if (skin.pattern !== 'points') {
    c.fillStyle = skin.chest;
    ellipse(c, 0, 7, 11, 7);
    if (skin.pattern === 'tuxedo') triangle(c, -4, 4, 4, 4, 0, -10);
  }

  // Dark faces need lighter line work for closed eyes.
  const dark = skin.rim !== undefined;
  c.lineWidth = 2;
  for (const side of [-1, 1]) {
    if (eyes === 'closed') {
      c.strokeStyle = dark || skin.pattern === 'points' ? '#fff4e2' : INK;
      c.beginPath();
      c.arc(side * 9, -2, 4, Math.PI, 0);
      c.stroke();
    } else {
      c.fillStyle = skin.eyes;
      ellipse(c, side * 9, -2, 5, 5.5);
      c.fillStyle = INK;
      ellipse(c, side * 9 + 1, -2, eyes === 'wide' ? 3.8 : 1.8, 4.6);
      c.fillStyle = '#fff';
      ellipse(c, side * 9 + 2, -4, 1.2, 1.2);
    }
  }
  c.fillStyle = '#e8716b';
  triangle(c, -2.5, 3, 2.5, 3, 0, 6);
  c.strokeStyle = skin.pattern === 'points' ? '#fff4e2' : INK;
  c.lineWidth = 1.6;
  c.beginPath();
  const w = smile ? 6 : 4;
  c.arc(-w / 2, 6.5, w / 2, 0, Math.PI);
  c.arc(w / 2, 6.5, w / 2, Math.PI, 0, true);
  c.stroke();
  if (!bald) {
    c.strokeStyle = '#fff0daaa';
    c.lineWidth = 1.2;
    for (const side of [-1, 1]) {
      line(c, side * 12, 5, side * 27, 2);
      line(c, side * 12, 8, side * 27, 9);
    }
  }
  if (skin.wears) outfit(c, skin.wears);
  c.restore();
}

/** A dark ring with a gap, like the spots on a leopard. */
function rosette(c: Ctx, x: number, y: number): void {
  c.lineWidth = 2.2;
  c.beginPath();
  c.arc(x, y, 2.7, x, x + 4.6);
  c.stroke();
}

/** Drawn with the head, so it moves with it in every pose. */
function outfit(c: Ctx, kind: Outfit): void {
  switch (kind) {
    case 'gnome':
      c.fillStyle = '#d9483f';
      c.beginPath();
      c.moveTo(-12, -12);
      c.quadraticCurveTo(-6, -22, -3, -33);
      c.quadraticCurveTo(6, -24, 12, -12);
      c.quadraticCurveTo(0, -17, -12, -12);
      c.fill();
      c.strokeStyle = '#b2362f';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-12, -12);
      c.quadraticCurveTo(0, -17, 12, -12);
      c.stroke();
      break;
    case 'captain':
      c.fillStyle = '#ffffff';
      ellipse(c, 0, -22, 15, 7);
      c.fillStyle = '#2b4a7d';
      c.fillRect(-11, -20, 22, 6);
      c.fillStyle = '#1d3357';
      ellipse(c, 0, -13.5, 12, 2.6);
      c.fillStyle = '#ffd36b';
      ellipse(c, 0, -19, 3, 3);
      break;
    case 'scarf':
      c.strokeStyle = '#d9483f';
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(-14, 15);
      c.quadraticCurveTo(0, 23, 14, 15);
      c.stroke();
      line(c, -8, 19, -11, 32);
      c.strokeStyle = '#fff0da';
      c.lineWidth = 2.5;
      line(c, -13.5, 27, -7, 28.5);
      line(c, 3, 16, 4, 22);
      break;
    case 'bell':
      c.strokeStyle = '#d9483f';
      c.lineWidth = 4.5;
      c.beginPath();
      c.moveTo(-13, 14);
      c.quadraticCurveTo(0, 21, 13, 14);
      c.stroke();
      c.fillStyle = '#fff3c4';
      ellipse(c, 1, 21, 5.5, 5.5);
      c.strokeStyle = '#a8741c';
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(1, 21, 5.5, 0, Math.PI * 2);
      c.stroke();
      line(c, 1, 22, 1, 26);
      break;
    case 'pirate':
      c.fillStyle = '#c2453d'; // bandana
      c.beginPath();
      c.moveTo(-20, -7);
      c.quadraticCurveTo(0, -29, 20, -7);
      c.quadraticCurveTo(0, -15, -20, -7);
      c.fill();
      triangle(c, -18, -9, -30, -12, -25, -1);
      c.fillStyle = '#ffffff';
      for (const [x, y] of [[-8, -13], [0, -15.5], [8, -13]]) ellipse(c, x, y, 1.5, 1.5);
      c.strokeStyle = c.fillStyle = INK;
      c.lineWidth = 2;
      line(c, -16, -8, 19, 0);
      ellipse(c, 9, -2, 6.5, 6);
      break;
    case 'goggles':
      c.strokeStyle = '#6b4636';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(-20, -9);
      c.quadraticCurveTo(0, -20, 20, -9);
      c.stroke();
      for (const side of [-1, 1]) {
        c.fillStyle = '#e8b04a';
        ellipse(c, side * 8, -15, 7.5, 6.5);
        c.fillStyle = '#9fe0f0';
        ellipse(c, side * 8, -15, 5, 4.2);
        c.fillStyle = '#ffffffc0';
        ellipse(c, side * 8 - 1.5, -16.5, 1.6, 1.2);
      }
      break;
    case 'puppy':
      c.fillStyle = '#8a5a3a'; // floppy ears on a hairband
      c.strokeStyle = '#d9483f';
      c.lineWidth = 3.5;
      c.beginPath();
      c.moveTo(-18, -11);
      c.quadraticCurveTo(0, -23, 18, -11);
      c.stroke();
      for (const side of [-1, 1]) {
        c.beginPath();
        c.ellipse(side * 21, -5, 7, 15, side * -0.35, 0, Math.PI * 2);
        c.fill();
      }
      break;
    case 'helmet':
      c.fillStyle = '#cfe8ff2e';
      c.strokeStyle = '#ffffffd9';
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(0, -3, 31, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.strokeStyle = '#ffffff';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(0, -3, 24, -2.5, -1.9);
      c.stroke();
      break;
  }
}

function tail(
  c: Ctx, skin: Skin, time: number,
  x: number, y: number, cx: number, cy: number, ex: number, ey: number,
): void {
  if (skin.longHair) {
    // A plume: overlapping tufts that get bigger towards the tip.
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const u = 1 - t;
      c.fillStyle = i === 6 ? skin.tailTip : skin.tail;
      const r = i === 6 ? 7 : 6 + 5 * Math.sin(t * Math.PI * 0.8);
      fluff(
        c,
        u * u * x + 2 * u * t * cx + t * t * ex,
        u * u * y + 2 * u * t * cy + t * t * ey,
        r, r, 7, 4, time + i,
      );
    }
    return;
  }
  c.strokeStyle = skin.tail;
  c.lineWidth = skin.pattern === 'wrinkles' ? 4.5 : 9;
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(cx, cy, ex, ey);
  c.stroke();
  c.fillStyle = skin.tailTip;
  const tip = c.lineWidth / 2;
  ellipse(c, ex, ey, tip, tip);
}

/** An ellipse with soft, swaying locks of hair around the edge. */
function fluff(
  c: Ctx, x: number, y: number, rx: number, ry: number,
  locks: number, length: number, time: number,
): void {
  const step = (Math.PI * 2) / locks;
  c.beginPath();
  for (let i = 0; i <= locks; i++) {
    const a = i * step;
    const px = x + Math.cos(a) * rx;
    const py = y + Math.sin(a) * ry;
    if (i === 0) {
      c.moveTo(px, py);
      continue;
    }
    const long = length * (0.75 + 0.25 * Math.sin(i * 2.4));
    const tip = a - step * 0.35 + Math.sin(time * 2.2 + i * 0.9) * 0.05;
    const mid = a - step * 0.8;
    c.quadraticCurveTo(
      x + Math.cos(mid) * (rx + long * 0.7),
      y + Math.sin(mid) * (ry + long * 0.7),
      x + Math.cos(tip) * (rx + long),
      y + Math.sin(tip) * (ry + long) + long * 0.25, // hair hangs down a little
    );
    c.lineTo(px, py);
  }
  c.fill();
  // A stroke in the same colour rounds off the points, so hair looks soft, not spiky.
  c.save();
  c.strokeStyle = c.fillStyle;
  c.lineWidth = 3.5;
  c.stroke();
  c.restore();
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
