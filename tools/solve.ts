/**
 * Plays a level many times to see which scores are possible, for setting the star scores.
 * Usage: npm run solve -- <level number> [tries per pounce]
 */
import { LEVELS } from '../src/levels';
import { MAX_SPEED, type Vec } from '../src/physics';
import { Round } from '../src/round';

const level = LEVELS[Number(process.argv[2] ?? 1) - 1];
const tries = Number(process.argv[3] ?? 35);
const deadline = Date.now() + 50_000;

function play(shots: Vec[]): Round {
  const round = new Round(level);
  let next = 0;
  for (let f = 0; f < 60 * 70 && !round.over; f++) {
    if (round.ready) {
      if (next >= shots.length) {
        if (round.room.settled) break;
      } else round.pounce(shots[next++]);
    }
    round.step();
  }
  return round;
}

let seed = 7;
const random = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
const shot = (): Vec => {
  const angle = -Math.PI * (0.08 + 0.84 * random());
  const speed = MAX_SPEED * (0.55 + 0.45 * random());
  return { x: +(Math.cos(angle) * speed).toFixed(1), y: +(Math.sin(angle) * speed).toFixed(1) };
};

const randomScores = Array.from({ length: 25 }, () =>
  play(Array.from({ length: level.pounces }, shot)).score,
).sort((a, b) => a - b);

const best: Vec[] = [];
let bestScore = 0;
let tested = 0;
for (let p = 0; p < level.pounces; p++) {
  let pick: Vec | null = null;
  let pickScore = -Infinity;
  for (let i = 0; i < tries && Date.now() < deadline; i++) {
    const s = shot();
    const score = play([...best, s]).score;
    tested++;
    if (score > pickScore) [pick, pickScore] = [s, score];
  }
  if (!pick) break;
  best.push(pick);
  bestScore = pickScore;
}
console.log(
  JSON.stringify({
    level: level.id,
    random: { low: randomScores[2], median: randomScores[12], high: randomScores[22] },
    bestScore,
    tested,
    best,
  }),
);
