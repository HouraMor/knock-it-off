import type { Scene } from '../levels';
import { FLOOR_Y } from '../physics';
import { box } from './items';

type Ctx = CanvasRenderingContext2D;

const SKIN = '#e8b592';
const INK = '#33253a';
/** Indoors the human stands in the doorway instead: see drawDoor. */
export type Outdoors = Exclude<Scene, 'house'>;

const CLOTHES: Record<Outdoors, { coat: string; trim: string; legs: string; shoes: string }> = {
  garden: { coat: '#4f7f5c', trim: '#f0dfb4', legs: '#51618a', shoes: '#b8483f' },
  beach: { coat: '#e2604f', trim: '#ffe2ae', legs: SKIN, shoes: '#2f7d86' },
  roof: { coat: '#8c6bb5', trim: '#e3d3f5', legs: '#5a6796', shoes: '#f0b7c4' },
  snow: { coat: '#b8404e', trim: '#fdeeee', legs: '#3f4a6b', shoes: '#4a3330' },
  harbour: { coat: '#f0bc3e', trim: '#fff0c0', legs: '#3f5573', shoes: '#c2553f' },
  hill: { coat: '#c97a3d', trim: '#ffe6b8', legs: '#5d6b48', shoes: '#5a4030' },
  moon: { coat: '#e8ecf8', trim: '#f08a5c', legs: '#d3d9ea', shoes: '#8f98b5' },
};

/** The human, walking in from the right with feet at the ground. `stride` is 0 when standing. */
export function drawHuman(c: Ctx, scene: Outdoors, x: number, stride: number): void {
  const look = CLOTHES[scene];
  c.save();
  c.translate(x, FLOOR_Y - Math.abs(stride) * 4);
  c.lineCap = c.lineJoin = 'round';

  for (const side of [-1, 1]) {
    const foot = side * (15 + stride * 14);
    c.strokeStyle = look.legs;
    c.lineWidth = 17;
    c.beginPath();
    c.moveTo(side * 13, -100);
    c.lineTo(foot, -10);
    c.stroke();
    c.fillStyle = look.shoes;
    box(c, foot - 20, -12, 31, 13, 6);
  }

  c.strokeStyle = look.coat; // hands on hips
  c.lineWidth = 15;
  c.beginPath();
  c.moveTo(-22, -186);
  c.lineTo(-52, -148);
  c.lineTo(-27, -122);
  c.moveTo(22, -186);
  c.lineTo(52, -148);
  c.lineTo(27, -122);
  c.stroke();
  c.fillStyle = look.coat;
  const hem = scene === 'beach' ? -88 : -62;
  c.beginPath();
  c.moveTo(-24, -196);
  c.quadraticCurveTo(0, -206, 24, -196);
  c.lineTo(36, hem);
  c.lineTo(-36, hem);
  c.fill();
  c.fillStyle = look.trim;
  c.fillRect(-31, -124, 62, 9);
  c.fillRect(-3, -198, 6, 74);
  c.fillStyle = SKIN;
  for (const side of [-1, 1]) {
    c.beginPath();
    c.arc(side * 28, -121, 8, 0, Math.PI * 2);
    c.fill();
  }

  c.fillRect(-8, -212, 16, 18);
  c.fillStyle = '#6b4636'; // hair
  c.beginPath();
  c.arc(3, -233, 27, 0, Math.PI * 2);
  c.fill();
  if (scene === 'roof') {
    c.beginPath(); // just out of bed
    c.arc(8, -262, 11, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = SKIN;
  c.beginPath();
  c.ellipse(-3, -228, 22, 23, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = INK;
  for (const ex of [-14, 3]) {
    c.beginPath();
    c.arc(ex, -229, 2.8, 0, Math.PI * 2);
    c.fill();
  }
  c.strokeStyle = INK; // not impressed
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-20, -239);
  c.lineTo(-10, -235);
  c.moveTo(-1, -235);
  c.lineTo(9, -239);
  c.moveTo(-12, -213);
  c.quadraticCurveTo(-5, -219, 2, -213);
  c.stroke();

  if (scene === 'garden' || scene === 'beach' || scene === 'hill') {
    c.fillStyle = '#ecc878'; // straw hat
    c.beginPath();
    c.ellipse(0, -247, 43, 8, 0, 0, Math.PI * 2);
    c.fill();
    box(c, -22, -272, 44, 27, 12);
    c.fillStyle = look.coat;
    c.fillRect(-22, -255, 44, 7);
  } else if (scene === 'snow') {
    c.fillStyle = '#3f6f8f'; // woolly hat
    c.beginPath();
    c.arc(1, -242, 27, Math.PI, 0);
    c.fill();
    c.fillStyle = '#fdf6ee';
    box(c, -29, -247, 60, 11, 5);
    c.beginPath();
    c.arc(1, -271, 9, 0, Math.PI * 2);
    c.fill();
  }
  if (scene === 'harbour') {
    c.fillStyle = '#f0bc3e'; // rain hat
    c.beginPath();
    c.arc(0, -246, 25, Math.PI, 0);
    c.fill();
    c.beginPath();
    c.ellipse(4, -245, 38, 7, 0.08, 0, Math.PI * 2);
    c.fill();
  } else if (scene === 'moon') {
    c.fillStyle = '#cfe8ff38';
    c.strokeStyle = '#f2f6ff';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(0, -233, 40, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
  c.restore();
}
