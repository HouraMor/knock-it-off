import type { LevelDef } from '../levels';
import { FLOOR_Y, HEIGHT, MAX_SPEED, WIDTH, predictPath, type Vec } from '../physics';
import type { Round } from '../round';
import type { Skin } from '../skins';
import { drawCat, type CatPose } from './cat';
import { Darkness, drawCatnip, drawDog, drawFrenzy, drawWind } from './challenges';
import type { Effects } from './effects';
import { drawHuman, type Outdoors } from './human';
import { drawItem, drawTreat } from './items';
import { drawSnowfall } from './outdoors';
import { drawDoor, drawPlatform, drawPosts, drawRoom } from './room';

/** Where the human stops outdoors. */
const HUMAN_X = 1165;
/** Side of a square that holds the cat in any pose. */
const CAT_BOX = 160;

/** Fits the 1280 x 720 room into the window and draws each frame. */
export class View {
  private readonly c: CanvasRenderingContext2D;
  private readonly backdrop = document.createElement('canvas');
  private backdropFor = '';
  private scale = 1;
  private left = 0;
  private top = 0;
  private facing = 1;
  private humanX = Infinity;
  private readonly darkness = new Darkness();
  private readonly sprite = document.createElement('canvas');

  constructor(private readonly canvas: HTMLCanvasElement, private readonly calm: boolean) {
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

  draw(round: Round, effects: Effects, skin: Skin, pull: Vec | null, time: number): void {
    const { c } = this;
    this.paintBackdrop(round.level);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(this.backdrop, 0, 0);

    const shake = effects.shake;
    this.place(c, (Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    const scene = round.level.scene ?? 'house';
    const near = Math.max(0, 1 - round.timeLeft / 10);
    if (scene === 'house') drawDoor(c, near, round.over);
    drawPosts(c, round.level);
    if (round.level.wind) drawWind(c, round.level.wind, this.calm ? 0.4 : time);
    for (const p of round.room.platforms) drawPlatform(c, p, scene, time);
    for (const x of round.level.dogs ?? []) {
      drawDog(c, x, time, round.awake?.x === x, scene === 'moon');
    }
    if (scene !== 'house') this.drawHuman(scene, near, round.over, time);

    for (const item of round.room.items) {
      c.save();
      c.translate(item.body.position.x, item.body.position.y);
      c.rotate(item.body.angle);
      drawItem(c, item.kind, item.body.id, time, item.hits);
      c.restore();
    }

    for (const at of round.treats) {
      c.save();
      c.translate(at.x, at.y);
      drawTreat(c, time + at.x);
      c.restore();
    }

    for (const at of round.catnip) {
      c.save();
      c.translate(at.x, at.y);
      drawCatnip(c, time + at.x);
      c.restore();
    }
    if (round.level.dark) this.darkness.draw(c, round);

    if (pull) this.drawPath(round.room.cat.position, pull, round.level);
    if (round.frenzy > 0) drawFrenzy(c, round.room.cat.position, round.frenzy, time);
    this.drawCat(round, skin, pull, time);
    if (scene === 'snow') drawSnowfall(c, this.calm ? 0 : time);
    effects.draw(c);
  }

  /** Outdoors there is no door: the human walks in from the side as time runs out. */
  private drawHuman(scene: Outdoors, near: number, over: boolean, time: number): void {
    const away = (this.canvas.width - this.left) / this.scale + 80; // just out of sight
    if (!over) {
      this.humanX = away - near * (away - HUMAN_X - 50);
      if (near === 0) return;
    } else {
      this.humanX = Math.min(this.humanX, away);
      this.humanX = this.calm ? HUMAN_X : this.humanX + (HUMAN_X - this.humanX) * 0.08;
    }
    const walking = !this.calm && (!over || this.humanX > HUMAN_X + 4);
    drawHuman(this.c, scene, this.humanX, walking ? Math.sin(time * (over ? 13 : 7)) : 0);
  }

  private drawCat(round: Round, skin: Skin, pull: Vec | null, time: number): void {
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
    if (skin.rim) this.drawWithRim(skin, skin.rim, pose, time, tilt);
    else drawCat(c, skin, pose, time, this.facing, tilt);
    c.restore();
  }

  /** Drawn to a small canvas first, so the glow follows the outline of the whole cat. */
  private drawWithRim(skin: Skin, rim: string, pose: CatPose, time: number, tilt: number): void {
    const size = Math.ceil(CAT_BOX * this.scale);
    this.sprite.width = this.sprite.height = size; // also clears it
    const s = this.sprite.getContext('2d')!;
    s.scale(size / CAT_BOX, size / CAT_BOX);
    s.translate(CAT_BOX / 2, CAT_BOX / 2);
    drawCat(s, skin, pose, time, this.facing, tilt);
    this.c.shadowColor = rim;
    this.c.shadowBlur = 5 * this.scale;
    this.c.drawImage(this.sprite, -CAT_BOX / 2, -CAT_BOX / 2, CAT_BOX, CAT_BOX);
  }

  private drawPath(from: Vec, pull: Vec, level: LevelDef): void {
    const { c } = this;
    const path = predictPath(from, { x: pull.x * MAX_SPEED, y: pull.y * MAX_SPEED }, 42, level);
    c.fillStyle = '#fff4e2';
    c.strokeStyle = '#33253a'; // keeps the dots visible against a bright sky
    c.lineWidth = 1.5;
    for (let i = 3; i < path.length; i += 3) {
      c.globalAlpha = 1 - i / 50;
      c.beginPath();
      c.arc(path[i].x, path[i].y, 6 - i / 12, 0, Math.PI * 2);
      c.fill();
      c.stroke();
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
