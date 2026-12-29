import { Sound } from './audio';
import { Aim } from './input';
import { CHAPTERS, LEVELS, chapterOf } from './levels';
import { MAX_SPEED } from './physics';
import { drawCat } from './render/cat';
import { Effects } from './render/effects';
import { View } from './render/view';
import { Round, type EndReason, type RoundEvent } from './round';
import { SKINS, newlyUnlocked, skinFor, totalStars, type Skin } from './skins';
import { Progress } from './storage';

type Screen = 'menu' | 'cats' | 'playing' | 'paused' | 'results';

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const STAR = '<path d="M12 2l3 6.6 7.2.9-5.3 5 1.4 7.1L12 18l-6.3 3.600 1.4-7.1-5.3-5L9 8.6z"/>';
const PAW =
  '<path d="M12 11c3 0 6 3.5 6 6.500 0 2-1.5 3-3 3-1.200 0-2-.5-3-.5s-1.800.5-3 .5c-1.5 0-3-1-3-3C6 14.5 9 11 12 11z"/><circle cx="4.5" cy="11" r="2.2"/><circle cx="9" cy="6" r="2.4"/><circle cx="15" cy="6" r="2.4"/><circle cx="19.5" cy="11" r="2.2"/>';
const SPEAKER = '<path d="M4 9v6h4l5 4V5L8 9z"/>';
const WAVES = '<path d="M15 8.5a5 5 0 0 1 0 7M17.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2"/>';
const CROSS = '<path d="M16 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="2"/>';

const svg = (inner: string, cls = '') =>
  `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true">${inner}</svg>`;
const starRow = (n: number) =>
  `<span class="stars" role="img" aria-label="${n} of 3 stars">${[0, 1, 2]
    .map((i) => svg(STAR, i < n ? 'on' : ''))
    .join('')}</span>`;

const REASONS: Record<EndReason, string> = {
  time: 'The human is back.',
  pounces: 'Out of pounces.',
  cleared: 'There is nothing left to knock off.',
  dog: 'You woke the dog.',
};

export class Game {
  private screen: Screen = 'menu';
  private index = 0;
  private round = new Round(LEVELS[0]);
  private effects: Effects;
  private readonly progress: Progress;
  private readonly sound = new Sound();
  private readonly view: View;
  private readonly aim: Aim;
  private readonly calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private time = 0;
  private resultsIn = 0;
  private hudKey = '';
  private skin: Skin;

  constructor() {
    let store: Storage | null = null;
    try {
      store = window.localStorage;
    } catch {
      // Storage blocked: play without saving.
    }
    this.progress = new Progress(store);
    this.skin = skinFor(this.progress.skin, this.stars);
    this.sound.muted = this.progress.muted;
    this.effects = new Effects(this.calm);

    const canvas = el<HTMLCanvasElement>('game');
    this.view = new View(canvas, this.calm);
    this.aim = new Aim(
      canvas,
      this.view.toWorld,
      () => this.screen === 'playing' && this.round.ready,
      (pull) => this.round.pounce({ x: pull.x * MAX_SPEED, y: pull.y * MAX_SPEED }),
    );

    el('pause').addEventListener('click', () => this.pause());
    el('mute').addEventListener('click', () => this.toggleMute());
    el('overlay').addEventListener('click', (e) => this.onButton(e));
    window.addEventListener('pointerdown', () => this.sound.wake(), true);
    window.addEventListener('keydown', (e) => this.onKey(e));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.pause();
    });
    this.showMute();
    while (this.progress.unlocked(LEVELS, this.index + 1) && this.index + 1 < LEVELS.length) this.index++;
    this.round = new Round(LEVELS[this.index]);
    this.showMenu();
  }

  private get stars(): number {
    return totalStars(this.progress, LEVELS);
  }

  /** One fixed step of 1/60 s. */
  step(): void {
    if (this.screen === 'paused') return;
    this.time += 1 / 60;
    this.round.step();
    this.effects.step();
    for (const event of this.round.drainEvents()) this.react(event);
    if (this.resultsIn > 0 && --this.resultsIn === 0) this.showResults();
  }

  draw(): void {
    this.view.draw(this.round, this.effects, this.skin, this.round.ready ? this.aim.pull : null, this.time);
    if (this.screen === 'cats') this.drawCats();
    else if (this.screen !== 'menu') this.updateHud();
  }

  private react(event: RoundEvent): void {
    switch (event.type) {
      case 'break':
        this.effects.shatter(event.kind, event.at, event.velocity);
        this.sound.break(event.kind);
        break;
      case 'award':
        this.effects.award(event.at, event.points, event.multiplier);
        if (event.points > 0) this.sound.chime(event.multiplier);
        break;
      case 'bump':
        this.sound.thud(event.speed);
        break;
      case 'pounce':
        el('hint').hidden = true;
        this.sound.pounce();
        if (this.skin.longHair) {
          this.effects.shed(this.round.room.cat.position, [this.skin.fur, this.skin.tail, this.skin.chest]);
        }
        break;
      case 'bounce':
        this.sound.bounce();
        break;
      case 'treat':
        this.effects.treat(event.at);
        this.sound.treat();
        break;
      case 'catnip':
        this.effects.treat(event.at, 'Double points!', '#b6f29a');
        this.sound.catnip();
        break;
      case 'crack':
        this.sound.crack();
        break;
      case 'wake':
        this.sound.bark();
        break;
      case 'footstep':
        this.sound.footstep(event.urgency);
        break;
      case 'end':
        this.aim.cancel();
        this.lastReason = event.reason;
        this.resultsIn = 75;
        if (event.stars > 0) this.sound.win(event.stars);
        else this.sound.sad();
        break;
    }
  }
  private lastReason: EndReason = 'time';

  private start(index: number): void {
    this.index = index;
    this.round = new Round(LEVELS[index]);
    this.effects = new Effects(this.calm);
    this.resultsIn = 0;
    this.aim.cancel();
    this.screen = 'playing';
    el('overlay').innerHTML = '';
    el('hud').hidden = false;
    el('hint').textContent = LEVELS[index].hint;
    el('hint').hidden = false;
  }

  private pause(): void {
    if (this.screen !== 'playing' || this.round.over) return;
    this.aim.cancel();
    this.screen = 'paused';
    this.panel(`
      <h2>Paused</h2>
      <p>${LEVELS[this.index].name}</p>
      <div class="actions">
        <button type="button" class="main" data-do="resume">Resume</button>
        <button type="button" data-do="retry">Restart</button>
        <button type="button" data-do="menu">Levels</button>
      </div>`);
  }

  private resume(): void {
    this.screen = 'playing';
    el('overlay').innerHTML = '';
  }

  private showMenu(): void {
    this.screen = 'menu';
    this.aim.cancel();
    this.resultsIn = 0;
    if (this.round.started) {
      this.round = new Round(LEVELS[this.index]);
      this.effects = new Effects(this.calm);
    }
    el('hud').hidden = true;
    el('hint').hidden = true;
    const current = chapterOf(this.index);
    const tabs = CHAPTERS.map(({ name, from, size }, i) => {
      const won = totalStars(this.progress, LEVELS.slice(from, from + size));
      return `<button type="button" data-chapter="${i}" aria-pressed="${i === current}">
        ${name} <small>${won}/${size * 3}</small></button>`;
    }).join('');
    const { from, size } = CHAPTERS[current];
    const rows = LEVELS.slice(from, from + size).map((level, k) => {
      const i = from + k;
      const open = this.progress.unlocked(LEVELS, i);
      const best = this.progress.best(level.id);
      return `<li><button type="button" data-level="${i}" ${open ? '' : 'disabled'}>
        <span>${i + 1}</span><span>${level.name}</span>
        ${open ? starRow(best?.stars ?? 0) : '<small>Locked</small>'}
      </button></li>`;
    }).join('');
    this.panel(`
      <h1>Knock It Off</h1>
      <p>You are a cat. The human has left the room.</p>
      <nav class="chapters" aria-label="Places">${tabs}</nav>
      <ol class="levels${size > 5 ? ' many' : ''}">${rows}</ol>
      <div class="actions"><button type="button" data-do="cats">Choose your cat</button></div>`);
  }

  /** Turns the menu to another place, which also shows behind the panel. */
  private showChapter(chapter: number): void {
    this.index = CHAPTERS[chapter].from;
    this.round = new Round(LEVELS[this.index]);
    this.effects = new Effects(this.calm);
    this.showMenu();
    el('overlay').querySelector<HTMLButtonElement>(`[data-chapter="${chapter}"]`)?.focus({ preventScroll: true });
  }

  private showCats(): void {
    this.screen = 'cats';
    el('hud').hidden = true;
    el('hint').hidden = true;
    const stars = this.stars;
    const cards = SKINS.map((skin) => {
      const open = skin.stars <= stars;
      const chosen = skin === this.skin;
      return `<li><button type="button" data-skin="${skin.id}" aria-pressed="${chosen}" ${open ? '' : 'disabled'}>
        <canvas width="200" height="180" data-cat="${skin.id}" aria-hidden="true"></canvas>
        <span>${skin.name}</span>
        <small>${chosen ? 'Playing now' : open ? 'Choose' : `${skin.stars - stars} more star${skin.stars - stars === 1 ? '' : 's'}`}</small>
      </button></li>`;
    }).join('');
    this.panel(`
      <h2>Choose your cat</h2>
      <p>You have ${stars} of ${LEVELS.length * 3} stars.</p>
      <ul class="cats">${cards}</ul>
      <div class="actions"><button type="button" class="main" data-do="menu">Levels</button></div>`);
  }

  private drawCats(): void {
    el('overlay').querySelectorAll<HTMLCanvasElement>('[data-cat]').forEach((canvas, i) => {
      const c = canvas.getContext('2d')!;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, canvas.width, canvas.height);
      c.setTransform(2, 0, 0, 2, 106, 114);
      drawCat(c, SKINS[i], 'idle', this.time + i * 1.3, 1, 0);
    });
  }

  private chooseCat(id: string): void {
    this.progress.skin = id;
    this.skin = skinFor(id, this.stars);
    this.showCats();
    el('overlay').querySelector<HTMLButtonElement>(`[data-skin="${id}"]`)?.focus({ preventScroll: true });
  }

  private showResults(): void {
    this.screen = 'results';
    const { score, stars, level } = this.round;
    const starsBefore = this.stars;
    const isBest = this.progress.record(level.id, { score, stars });
    const best = this.progress.best(level.id);
    const fresh = newlyUnlocked(starsBefore, this.stars);
    const hasNext = this.index + 1 < LEVELS.length;
    const canNext = hasNext && this.progress.unlocked(LEVELS, this.index + 1);
    const target = level.stars[stars];
    const note = target
      ? `${target - score} more points for ${stars === 0 ? 'a star' : `star ${stars + 1}`}.`
      : hasNext
        ? 'Three stars. Good cat.'
        : 'Three stars on the last level. Good cat.';
    this.panel(`
      <h2>${REASONS[this.lastReason]}</h2>
      ${starRow(stars)}
      <p class="total">${score}</p>
      <p>${isBest ? 'New best score.' : best ? `Best score: ${best.score}.` : ''} ${note}</p>
      ${fresh.length ? `<p class="fresh">New cat${fresh.length > 1 ? 's' : ''}: ${fresh.map((s) => s.name).join(', ')}</p>` : ''}
      <div class="actions">
        ${canNext ? '<button type="button" class="main" data-do="next">Next level</button>' : ''}
        <button type="button" class="${canNext ? '' : 'main'}" data-do="retry">Try again</button>
        ${fresh.length ? '<button type="button" data-do="cats">Choose your cat</button>' : ''}
        <button type="button" data-do="menu">Levels</button>
      </div>`);
  }

  private panel(html: string): void {
    el('overlay').innerHTML = `<div class="panel">${html}</div>`;
    el('overlay').querySelector<HTMLButtonElement>('.main')?.focus({ preventScroll: true });
  }

  private onButton(e: Event): void {
    const button = (e.target as Element).closest('button');
    if (!button) return;
    if (button.dataset.level) this.start(Number(button.dataset.level));
    else if (button.dataset.chapter) this.showChapter(Number(button.dataset.chapter));
    else if (button.dataset.skin) this.chooseCat(button.dataset.skin);
    else if (button.dataset.do === 'cats') this.showCats();
    else if (button.dataset.do === 'resume') this.resume();
    else if (button.dataset.do === 'retry') this.start(this.index);
    else if (button.dataset.do === 'next') this.start(this.index + 1);
    else if (button.dataset.do === 'menu') this.showMenu();
  }

  private onKey(e: KeyboardEvent): void {
    this.sound.wake();
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') {
      if (this.screen === 'paused') this.resume();
      else if (this.screen === 'cats') this.showMenu();
      else this.pause();
    } else if (e.key.toLowerCase() === 'm') this.toggleMute();
    else if (e.key.toLowerCase() === 'r' && this.screen !== 'menu' && this.screen !== 'cats') this.start(this.index);
  }

  private toggleMute(): void {
    this.sound.muted = this.progress.muted = !this.progress.muted;
    this.showMute();
  }

  private showMute(): void {
    const muted = this.progress.muted;
    const button = el('mute');
    button.innerHTML = svg(SPEAKER + (muted ? CROSS : WAVES));
    button.setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off');
  }

  /** Only touches the page when a number has changed. */
  private updateHud(): void {
    const { score, stars, pouncesLeft, level } = this.round;
    const seconds = Math.ceil(this.round.timeLeft);
    const key = [score, stars, pouncesLeft, level.id, seconds].join();
    if (key === this.hudKey) return;
    this.hudKey = key;
    el('score').textContent = String(score);
    el('hud-stars').innerHTML = starRow(stars);
    el('timer').textContent = String(seconds);
    el('timer').classList.toggle('late', seconds <= 10);
    const paws = el('pounces');
    paws.innerHTML = Array.from({ length: Math.max(level.pounces, pouncesLeft) }, (_, i) =>
      svg(PAW, i < pouncesLeft ? '' : 'used'),
    ).join('');
    paws.setAttribute('role', 'img');
    paws.setAttribute('aria-label', `${pouncesLeft} pounces left`);
  }
}
