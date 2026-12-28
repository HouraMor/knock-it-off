import './style.css';
import { Game } from './game';

const STEP = 1000 / 60;
const game = new Game();
let last = performance.now();
let owed = 0;

function frame(now: number): void {
  owed += Math.min(now - last, 100); // after a long gap, carry on instead of catching up
  last = now;
  // The small allowance stops 60 Hz screens from alternating between 0 and 2 steps.
  while (owed >= STEP - 0.5) {
    game.step();
    owed -= STEP;
  }
  game.draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
