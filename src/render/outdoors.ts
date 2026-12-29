import type { LevelDef } from '../levels';
import { FLOOR_Y, HEIGHT } from '../physics';
import { box } from './items';

type Ctx = CanvasRenderingContext2D;

// Drawn well past the edges of the level so odd screen shapes are filled.
const LEFT = -2000;
const RIGHT = 3300;
const WIDE = RIGHT - LEFT;

/** Same "random" numbers every time, so the scenery does not change between visits. */
function dice(seed: number): () => number {
  return () => (seed = (seed * 48271) % 2147483647) / 2147483647;
}

function disc(c: Ctx, x: number, y: number, r: number): void {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

function poly(c: Ctx, ...points: [number, number][]): void {
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.fill();
}

function sky(c: Ctx, level: LevelDef, horizon: number): void {
  const g = c.createLinearGradient(0, 0, 0, horizon);
  g.addColorStop(0, level.wall[0]);
  g.addColorStop(1, level.wall[1]);
  c.fillStyle = g;
  c.fillRect(LEFT, -3000, WIDE, 3000 + FLOOR_Y);
}

function ground(c: Ctx, color: string): void {
  c.fillStyle = color;
  c.fillRect(LEFT, FLOOR_Y, WIDE, 3000);
}

function clouds(c: Ctx, color: string): void {
  c.fillStyle = color;
  const roll = dice(11);
  for (let x = LEFT; x < RIGHT; x += 330) {
    const cx = x + roll() * 160;
    const cy = 70 + roll() * 170;
    const s = 0.7 + roll() * 0.6;
    c.beginPath();
    c.ellipse(cx, cy, 70 * s, 17 * s, 0, 0, Math.PI * 2);
    c.ellipse(cx - 20 * s, cy - 14 * s, 30 * s, 22 * s, 0, 0, Math.PI * 2);
    c.ellipse(cx + 20 * s, cy - 20 * s, 34 * s, 28 * s, 0, 0, Math.PI * 2);
    c.fill();
  }
}

function stars(c: Ctx): void {
  c.fillStyle = '#fff3cf';
  const roll = dice(5);
  for (let i = 0; i < 260; i++) {
    const size = 1.5 + roll() * 2;
    c.globalAlpha = 0.35 + roll() * 0.6;
    c.fillRect(LEFT + roll() * WIDE, -500 + roll() * 850, size, size);
  }
  c.globalAlpha = 1;
}

/** Rolling hills made of one long wave. */
function hills(c: Ctx, color: string, y: number, height: number, length: number, shift: number): void {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(LEFT, FLOOR_Y);
  for (let x = LEFT; x <= RIGHT; x += 20) {
    c.lineTo(x, y - Math.sin(x / length + shift) * height - Math.sin(x / (length * 0.43) + shift) * height * 0.35);
  }
  c.lineTo(RIGHT, FLOOR_Y);
  c.fill();
}

/** A round tank on legs, like the ones on old city roofs. */
function waterTower(c: Ctx, x: number): void {
  c.strokeStyle = '#33294a';
  c.lineWidth = 8;
  c.beginPath();
  for (const dx of [-48, 0, 48]) {
    c.moveTo(x + dx * 0.8, 470);
    c.lineTo(x + dx, 600);
  }
  c.moveTo(x - 44, 540);
  c.lineTo(x + 44, 540);
  c.stroke();
  c.fillStyle = '#5b4460';
  c.fillRect(x - 56, 366, 112, 108);
  c.fillStyle = '#6c5270';
  for (let k = -56; k < 56; k += 28) c.fillRect(x + k, 366, 14, 108);
  c.fillStyle = '#3d3154';
  c.fillRect(x - 58, 388, 116, 6);
  c.fillRect(x - 58, 446, 116, 6);
  poly(c, [x - 66, 368], [x, 322], [x + 66, 368]);
}

function parasol(c: Ctx, x: number): void {
  c.fillStyle = '#fff4dc';
  c.fillRect(x - 4, 420, 8, FLOOR_Y - 414);
  for (let k = 0; k < 6; k++) {
    c.fillStyle = k % 2 ? '#fff4dc' : '#e2604f';
    c.beginPath(); // stripes that meet at the top
    c.moveTo(x, 404);
    c.quadraticCurveTo(x - 78 + k * 26, 412, x - 108 + k * 36, 476);
    c.lineTo(x - 72 + k * 36, 476);
    c.quadraticCurveTo(x - 52 + k * 26, 412, x, 404);
    c.fill();
  }
}

function garden(c: Ctx, level: LevelDef): void {
  sky(c, level, 560);
  c.fillStyle = '#fff2b83d';
  disc(c, 300, 130, 74);
  c.fillStyle = '#fff2b8';
  disc(c, 300, 130, 46);
  clouds(c, '#ffffff70');
  hills(c, '#6fae8c', 470, 34, 210, 0.5);
  hills(c, '#569a72', 530, 24, 150, 2);

  const roll = dice(23);
  for (let x = LEFT; x < RIGHT; x += 240) {
    const tx = x + roll() * 120;
    const s = 0.8 + roll() * 0.5;
    c.fillStyle = '#6b5142';
    c.fillRect(tx - 8, 470, 16, 130);
    c.fillStyle = '#3f8560';
    disc(c, tx, 440, 58 * s);
    disc(c, tx - 38 * s, 475, 42 * s);
    disc(c, tx + 40 * s, 472, 44 * s);
    c.fillStyle = '#4c9469';
    disc(c, tx - 14 * s, 425, 34 * s);
  }

  c.fillStyle = '#e6dcc4'; // picket fence
  c.fillRect(LEFT, 566, WIDE, 9);
  c.fillRect(LEFT, 606, WIDE, 9);
  for (let x = LEFT; x < RIGHT; x += 34) {
    poly(c, [x, FLOOR_Y], [x, 552], [x + 10, 538], [x + 20, 552], [x + 20, FLOOR_Y]);
  }

  ground(c, '#4d8f4f');
  c.fillStyle = '#ffffff12';
  for (let x = LEFT; x < RIGHT; x += 160) {
    poly(c, [x, FLOOR_Y], [x + 80, FLOOR_Y], [x + 30, HEIGHT + 900], [x - 50, HEIGHT + 900]);
  }
  c.fillStyle = '#66ab5f';
  for (let x = LEFT; x < RIGHT; x += 13) {
    poly(c, [x, FLOOR_Y + 5], [x + 5, FLOOR_Y - 5 - roll() * 7], [x + 10, FLOOR_Y + 5]);
  }
  const petals = ['#ffd0e0', '#fff4c2', '#e6d5ff'];
  for (let i = 0; i < 120; i++) {
    const x = LEFT + roll() * WIDE;
    const y = FLOOR_Y + 18 + roll() * 260;
    c.fillStyle = petals[i % 3];
    for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) disc(c, x + dx, y + dy, 3.2);
    c.fillStyle = '#e8a53a';
    disc(c, x, y, 2.6);
  }
}

function beach(c: Ctx, level: LevelDef): void {
  const horizon = 470;
  sky(c, level, horizon);
  c.fillStyle = '#fff0c03d';
  disc(c, 690, horizon - 30, 120);
  c.fillStyle = '#fff0c0';
  disc(c, 690, horizon - 30, 72);
  clouds(c, '#ffffff4d');

  const sea = c.createLinearGradient(0, horizon, 0, 610);
  sea.addColorStop(0, '#2f7f9f');
  sea.addColorStop(1, '#4fb3b5');
  c.fillStyle = sea;
  c.fillRect(LEFT, horizon, WIDE, FLOOR_Y - horizon);
  const roll = dice(31);
  c.fillStyle = '#ffffff40';
  for (let i = 0; i < 170; i++) {
    box(c, LEFT + roll() * WIDE, horizon + 8 + roll() * 110, 24 + roll() * 60, 3, 1.5);
  }
  c.fillStyle = '#fff0c066'; // the sun on the water
  for (let i = 0; i < 9; i++) box(c, 690 - 62 + i * 4, horizon + 6 + i * 13, 124 - i * 8, 4, 2);

  for (const [x, s] of [[-420, 1], [470, 0.7], [1700, 1.1]]) {
    c.fillStyle = '#7a4a3c'; // sailing boats
    poly(c, [x - 34 * s, horizon + 2], [x + 34 * s, horizon + 2], [x + 22 * s, horizon + 16 * s], [x - 22 * s, horizon + 16 * s]);
    c.fillStyle = '#fff6e6';
    poly(c, [x - 2, horizon - 66 * s], [x - 2, horizon - 4], [x - 28 * s, horizon - 4]);
    c.fillStyle = '#ef8d6c';
    poly(c, [x + 3, horizon - 56 * s], [x + 3, horizon - 4], [x + 24 * s, horizon - 4]);
  }

  c.fillStyle = '#ffffff80'; // foam, then sand
  hills(c, '#ffffff99', 596, 6, 60, 0);
  hills(c, '#e2bd83', 604, 6, 60, 0);
  for (const x of [-700, -160, 40, 1420, 1990]) palm(c, x, x === 40 ? 0.95 : 1.15);
  parasol(c, 1150);

  ground(c, '#e9c890');
  for (let i = 0; i < 420; i++) {
    c.fillStyle = i % 3 ? '#d3ab70' : '#fff0cc';
    c.fillRect(LEFT + roll() * WIDE, FLOOR_Y + 6 + roll() * 420, 4, 3);
  }
  for (let i = 0; i < 16; i++) {
    const x = LEFT + roll() * WIDE;
    const y = FLOOR_Y + 34 + roll() * 60;
    c.fillStyle = '#ee8a70';
    c.beginPath(); // starfish
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? 5 : 13;
      c.lineTo(x + Math.cos((k * Math.PI) / 5 + i) * r, y + Math.sin((k * Math.PI) / 5 + i) * r);
    }
    c.fill();
  }
}

function palm(c: Ctx, x: number, s: number): void {
  c.save();
  c.translate(x, FLOOR_Y);
  c.scale(s, s);
  c.lineCap = 'round';
  c.strokeStyle = '#8d6547';
  c.lineWidth = 18;
  c.beginPath();
  c.moveTo(0, 6);
  c.quadraticCurveTo(4, -170, 44, -300);
  c.stroke();
  c.fillStyle = '#3f8f6b';
  for (const a of [-2.9, -2.3, -1.6, -0.9, -0.25, 0.35, 2.75]) {
    c.save();
    c.translate(44, -302);
    c.rotate(a);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(60, -32, 124, 14);
    c.quadraticCurveTo(58, 2, 0, 0);
    c.fill();
    c.restore();
  }
  c.fillStyle = '#6d4a35';
  disc(c, 34, -290, 10);
  disc(c, 52, -286, 10);
  c.restore();
}

function roof(c: Ctx, level: LevelDef): void {
  sky(c, level, 600);
  stars(c);
  c.fillStyle = '#fff3cf26';
  disc(c, 1010, 110, 84);
  c.fillStyle = '#fff3cf';
  disc(c, 1010, 110, 50);
  c.fillStyle = '#ecdcae';
  disc(c, 994, 98, 9);
  disc(c, 1024, 124, 12);
  disc(c, 1022, 88, 6);

  const roll = dice(77);
  for (const [color, light, base, tall] of [
    ['#2c3767', '#ffd98a40', 420, 190],
    ['#1f2850', '#ffd98a8c', 510, 170],
  ] as const) {
    for (let x = LEFT; x < RIGHT; ) {
      const w = 70 + Math.floor(roll() * 5) * 18;
      const top = base - roll() * tall;
      c.fillStyle = color;
      c.fillRect(x, top, w, FLOOR_Y - top);
      if (roll() < 0.25) poly(c, [x, top + 1], [x + w / 2, top - 34], [x + w, top + 1]);
      else if (roll() < 0.3) c.fillRect(x + w / 2 - 2, top - 38, 4, 40);
      c.fillStyle = light;
      for (let wy = top + 16; wy < FLOOR_Y - 20; wy += 26) {
        for (let wx = x + 12; wx < x + w - 14; wx += 20) if (roll() < 0.38) c.fillRect(wx, wy, 9, 13);
      }
      x += w + 4;
    }
  }

  c.fillStyle = '#6a4552'; // low wall round the roof
  c.fillRect(LEFT, 596, WIDE, FLOOR_Y - 596);
  c.fillStyle = '#86586a';
  c.fillRect(LEFT, 588, WIDE, 11);
  waterTower(c, 1160);

  ground(c, '#8e4f4b');
  for (let row = 0; row < 34; row++) {
    const y = FLOOR_Y + row * 26;
    c.fillStyle = row % 2 ? '#9d5a53' : '#94534e';
    for (let x = LEFT + (row % 2) * 22; x < RIGHT; x += 44) {
      c.beginPath(); // round roof tiles
      c.moveTo(x, y);
      c.lineTo(x + 42, y);
      c.lineTo(x + 42, y + 12);
      c.quadraticCurveTo(x + 21, y + 32, x, y + 12);
      c.fill();
    }
  }
}

function snow(c: Ctx, level: LevelDef): void {
  sky(c, level, 560);
  const roll = dice(41);
  for (const [color, base, tall, step] of [
    ['#7f9cc0', 560, 270, 420],
    ['#6582ab', 590, 180, 300],
  ] as const) {
    for (let x = LEFT; x < RIGHT; x += step) {
      const px = x + roll() * 120;
      const h = tall * (0.75 + roll() * 0.35);
      const half = h * 1.05;
      c.fillStyle = color;
      poly(c, [px - half, base + 60], [px, base - h], [px + half, base + 60]);
      c.fillStyle = '#b4cbe0'; // dimmer than mugs and snowmen, which must stand out
      const k = 0.3 * h; // snow cap
      const e = (k * half) / (h + 60);
      poly(c, [px, base - h], [px + e, base - h + k], [px + e * 0.45, base - h + k * 0.72],
        [px, base - h + k * 1.05], [px - e * 0.5, base - h + k * 0.7], [px - e, base - h + k]);
    }
  }
  hills(c, '#c9dfec', 560, 16, 170, 1);
  for (let x = LEFT; x < RIGHT; x += 118) {
    const px = x + roll() * 80;
    const s = 0.75 + roll() * 0.65;
    c.fillStyle = '#5d4a48';
    c.fillRect(px - 6, 600, 12, 30);
    for (let i = 0; i < 3; i++) {
      const y = 606 - i * 44 * s;
      const w = (56 - i * 13) * s;
      c.fillStyle = '#2f6a63';
      poly(c, [px - w, y], [px, y - 74 * s], [px + w, y]);
      c.fillStyle = '#eaf4fa';
      poly(c, [px - w * 0.42, y - 43 * s], [px, y - 74 * s], [px + w * 0.42, y - 43 * s], [px, y - 52 * s]);
    }
  }
  hills(c, '#dcebf4', 618, 8, 110, 0);

  ground(c, '#e9f3f9');
  c.fillStyle = '#c7dcea';
  for (let i = 0; i < 150; i++) {
    box(c, LEFT + roll() * WIDE, FLOOR_Y + 14 + roll() * 420, 30 + roll() * 70, 4, 2);
  }
}

function harbour(c: Ctx, level: LevelDef): void {
  const horizon = 500;
  sky(c, level, horizon);
  clouds(c, '#ffffff4d');
  const sea = c.createLinearGradient(0, horizon, 0, FLOOR_Y);
  sea.addColorStop(0, '#3f7690');
  sea.addColorStop(1, '#2b5670');
  c.fillStyle = sea;
  c.fillRect(LEFT, horizon, WIDE, FLOOR_Y - horizon);

  const roll = dice(61);
  const paint = ['#b86a5a', '#5f8f9a', '#c9a05c', '#6d7ea8', '#7f9f78'];
  for (const x of [-1300, -350, 420, 1500, 2500]) {
    c.fillStyle = '#46587a'; // cargo ship
    poly(c, [x - 230, 470], [x + 250, 470], [x + 215, 524], [x - 200, 524]);
    c.fillStyle = '#b85b4f';
    poly(c, [x - 208, 512], [x + 223, 512], [x + 215, 524], [x - 200, 524]);
    for (let k = 0; k < 9; k++) {
      const high = 1 + Math.floor(roll() * 3);
      for (let n = 0; n < high; n++) {
        c.fillStyle = paint[Math.floor(roll() * paint.length)];
        c.fillRect(x - 200 + k * 38, 452 - n * 19, 36, 18);
      }
    }
    c.fillStyle = '#e4e6e4';
    c.fillRect(x + 158, 410, 54, 60);
    c.fillStyle = '#46587a';
    for (let k = 0; k < 3; k++) c.fillRect(x + 165 + k * 15, 420, 9, 9);
  }
  c.fillStyle = '#ffffff30';
  for (let i = 0; i < 140; i++) box(c, LEFT + roll() * WIDE, horizon + 30 + roll() * 90, 24 + roll() * 50, 3, 1.5);

  for (const x of [-900, 40, 1190, 2100]) {
    c.strokeStyle = '#5a6a8a80'; // cranes
    c.lineWidth = 11;
    c.beginPath();
    c.moveTo(x - 50, 620);
    c.lineTo(x - 24, 190);
    c.moveTo(x + 50, 620);
    c.lineTo(x + 24, 190);
    c.moveTo(x - 38, 420);
    c.lineTo(x + 38, 420);
    c.moveTo(x - 190, 190);
    c.lineTo(x + 130, 190);
    c.stroke();
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(x - 185, 188);
    c.lineTo(x, 110);
    c.lineTo(x + 125, 188);
    c.stroke();
  }

  ground(c, '#8a8f98');
  c.fillStyle = '#737985';
  c.fillRect(LEFT, FLOOR_Y, WIDE, 8);
  c.fillStyle = '#e3b53f';
  for (let x = LEFT; x < RIGHT; x += 60) poly(c, [x, 654], [x + 32, 654], [x + 22, 666], [x - 10, 666]);
  c.fillStyle = '#ffffff12';
  for (let y = 700; y < 1500; y += 60) c.fillRect(LEFT, y, WIDE, 3);
}

function hill(c: Ctx, level: LevelDef): void {
  sky(c, level, 560);
  clouds(c, '#ffffff66');
  hills(c, '#a9b98a', 450, 50, 260, 1.2);
  for (const [x, y, s] of [[-700, 430, 1], [250, 410, 0.8], [980, 425, 1.05], [1650, 420, 0.9], [2400, 420, 1]]) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.fillStyle = '#efe4cc'; // windmill
    poly(c, [-30, 120], [-19, -60], [19, -60], [30, 120]);
    c.fillStyle = '#a5594a';
    poly(c, [-25, -58], [0, -92], [25, -58]);
    c.fillStyle = '#7a5b48';
    box(c, -8, 40, 16, 24, 6);
    c.translate(0, -58);
    c.rotate(0.4);
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      c.fillStyle = '#7a5b48';
      c.fillRect(-2.5, 0, 5, 96);
      c.fillStyle = '#fbf3dfcc';
      c.fillRect(3, 24, 17, 70);
    }
    c.restore();
  }
  hills(c, '#c2b066', 530, 30, 190, 2.4);
  hills(c, '#b39a4e', 590, 16, 130, 0.4);
  const roll = dice(83);
  for (let i = 0; i < 9; i++) {
    const x = LEFT + (i + roll()) * (WIDE / 9); // kites
    const y = 90 + roll() * 200;
    c.strokeStyle = '#ffffff80';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(x, y + 26);
    c.quadraticCurveTo(x - 50, y + 150, x - 120, 560);
    c.stroke();
    c.fillStyle = ['#e2604f', '#4591a0', '#8c6bb5'][i % 3];
    poly(c, [x, y - 28], [x + 19, y - 4], [x, y + 28], [x - 19, y - 4]);
    c.fillStyle = '#ffffff50';
    poly(c, [x, y - 28], [x + 19, y - 4], [x, y - 4]);
  }
  ground(c, '#9a8a45');
  c.fillStyle = '#c9b65f';
  for (let x = LEFT; x < RIGHT; x += 11) {
    const h = 6 + roll() * 12;
    poly(c, [x, FLOOR_Y + 5], [x + 7 + h * 0.4, FLOOR_Y - h], [x + 7, FLOOR_Y + 5]); // grass bent by the wind
  }
  for (let i = 0; i < 260; i++) {
    c.fillStyle = i % 4 ? '#b5a354' : '#e58f5a';
    disc(c, LEFT + roll() * WIDE, FLOOR_Y + 16 + roll() * 420, i % 4 ? 2 : 3.5);
  }
}

function moon(c: Ctx, level: LevelDef): void {
  sky(c, level, 600);
  stars(c);
  const roll = dice(19);
  c.fillStyle = '#ffffff';
  for (let i = 0; i < 160; i++) disc(c, LEFT + roll() * WIDE, roll() * 560, 0.8 + roll() * 1.2);

  c.save(); // the Earth
  c.fillStyle = '#7fc4ff26';
  disc(c, 1060, 150, 96);
  c.beginPath();
  c.arc(1060, 150, 76, 0, Math.PI * 2);
  c.clip();
  c.fillStyle = '#3f86c4';
  c.fillRect(960, 60, 200, 200);
  c.fillStyle = '#5fae6b';
  for (const [x, y, rx, ry, a] of [[1030, 120, 34, 20, 0.5], [1056, 170, 18, 32, -0.3], [1108, 130, 22, 30, 0.4], [1010, 200, 26, 12, 0]]) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#ffffffb0';
  for (const [x, y, w] of [[1010, 100, 70], [1060, 146, 80], [1000, 176, 60], [1070, 204, 54]]) box(c, x, y, w, 8, 4);
  c.fillStyle = '#06102a66';
  disc(c, 1112, 190, 92);
  c.restore();

  hills(c, '#4a5078', 560, 40, 230, 0.7);
  hills(c, '#6a7198', 604, 18, 140, 2);
  c.save(); // rocket
  c.translate(120, 604);
  c.fillStyle = '#d65f55';
  poly(c, [-34, 0], [-18, -52], [-18, -8]);
  poly(c, [34, 0], [18, -52], [18, -8]);
  c.fillStyle = '#e8ecf8';
  c.beginPath();
  c.moveTo(-20, -8);
  c.quadraticCurveTo(-28, -90, 0, -146);
  c.quadraticCurveTo(28, -90, 20, -8);
  c.fill();
  c.fillStyle = '#d65f55';
  c.beginPath();
  c.moveTo(-13, -112);
  c.quadraticCurveTo(-7, -134, 0, -146);
  c.quadraticCurveTo(7, -134, 13, -112);
  c.fill();
  c.fillStyle = '#3f86c4';
  disc(c, 0, -78, 9);
  c.restore();

  ground(c, '#8d94b8');
  c.fillStyle = '#a6adcf';
  c.fillRect(LEFT, FLOOR_Y, WIDE, 7);
  for (let i = 0; i < 70; i++) {
    const x = LEFT + roll() * WIDE;
    const y = FLOOR_Y + 26 + roll() * 420;
    const r = 14 + roll() * 34;
    c.fillStyle = '#787fa5';
    c.beginPath();
    c.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#6a7097';
    c.beginPath();
    c.ellipse(x + 2, y + 2, r * 0.8, r * 0.2, 0, 0, Math.PI * 2);
    c.fill();
  }
}

export const SCENERY = { garden, beach, roof, snow, harbour, hill, moon };

/** Drifting snow, worked out from the time alone. It never touches anything. */
export function drawSnowfall(c: Ctx, time: number): void {
  c.fillStyle = '#ffffffcc';
  const roll = dice(97);
  c.beginPath();
  for (let i = 0; i < 90; i++) {
    const speed = 34 + roll() * 40;
    const r = 1.6 + roll() * 2.4;
    const x = -160 + roll() * 1600 + Math.sin(time * 0.8 + i) * 18;
    const y = ((roll() * 700 + time * speed) % 700) - 40;
    c.moveTo(x + r, y);
    c.arc(x, y, r, 0, Math.PI * 2);
  }
  c.fill();
}
