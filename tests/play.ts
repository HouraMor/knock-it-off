import type { LevelDef } from '../src/levels';
import type { Vec } from '../src/physics';
import { Round, type RoundEvent } from '../src/round';

/** Plays a list of pounces, each as soon as the cat is ready. */
export function play(level: LevelDef, shots: Vec[]): { round: Round; events: RoundEvent[] } {
  const round = new Round(level);
  const events: RoundEvent[] = [];
  let next = 0;
  for (let f = 0; f < 60 * 70 && !round.over; f++) {
    if (round.ready && next < shots.length) round.pounce(shots[next++]);
    round.step();
    events.push(...round.drainEvents());
  }
  return { round, events };
}
