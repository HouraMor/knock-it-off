import type { Vec } from './physics';

const MIN_PULL = 25;
const MAX_PULL = 200;

/** Drag anywhere, slingshot style: the pounce goes the opposite way. Result is 0 to 1 long. */
export class Aim {
  private pointer: number | null = null;
  private start: Vec = { x: 0, y: 0 };
  private now: Vec = { x: 0, y: 0 };

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly toWorld: (e: PointerEvent) => Vec,
    private readonly canAim: () => boolean,
    private readonly onRelease: (pull: Vec) => void,
  ) {
    canvas.addEventListener('pointerdown', (e) => {
      if (this.pointer !== null || e.button !== 0 || !this.canAim()) return;
      this.pointer = e.pointerId;
      canvas.setPointerCapture(e.pointerId);
      canvas.classList.add('aiming');
      this.start = this.now = this.toWorld(e);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerId === this.pointer) this.now = this.toWorld(e);
    });
    canvas.addEventListener('pointerup', (e) => {
      if (e.pointerId !== this.pointer) return;
      this.now = this.toWorld(e);
      const pull = this.pull;
      this.cancel();
      if (pull) this.onRelease(pull);
    });
    canvas.addEventListener('pointercancel', (e) => {
      if (e.pointerId === this.pointer) this.cancel();
    });
  }

  cancel(): void {
    this.pointer = null;
    this.canvas.classList.remove('aiming');
  }

  get active(): boolean {
    return this.pointer !== null;
  }

  get pull(): Vec | null {
    if (this.pointer === null) return null;
    const x = this.start.x - this.now.x;
    const y = this.start.y - this.now.y;
    const len = Math.hypot(x, y);
    if (len < MIN_PULL) return null;
    const k = Math.min(len, MAX_PULL) / MAX_PULL / len;
    return { x: x * k, y: y * k };
  }
}
