# Knock It Off: plan

You are a cat. The human has left the room. Everything on the shelves must go.

## Core loop

1. The level opens on a room with shelves, tables and breakable things.
2. Drag back from the cat and release to pounce (slingshot aiming, with a dotted path preview).
3. The cat flies, hits things, and things fall, break and hit other things.
4. The cat lands, and you aim again from where it stopped.
5. The round ends when the human comes back (timer) or you run out of pounces.
6. You get 1 to 3 stars based on the score.

## Rules

- **Pounces:** 3 to 5 per level.
- **Timer:** 45 to 60 seconds. Footsteps get louder in the last 10 seconds.
- **Points:** each object has a value, awarded when it breaks or reaches the floor.
- **Combo:** breaks within 1.5 seconds of each other raise a multiplier (x2, x3, up to x5).
- **Win:** reach the 1-star score. This unlocks the next level.

## Objects

| Object | Behaviour | Points |
|---|---|---|
| Mug | Light, breaks easily | 50 |
| Vase | Tall, tips over, breaks | 100 |
| Plant pot | Heavy, good for smashing other things | 150 |
| Book | Does not break, works as a domino | 20 |
| Yarn ball | Bouncy, rolls a long way | 30 |
| Fishbowl | Must NOT break | -200 |

## Levels in version 1

1. **Kitchen Counter:** learn to aim, mugs only
2. **Bookshelf:** domino chains
3. **Living Room:** plant pots and yarn
4. **Fishbowl:** precision, avoid the bowl
5. **The Good China:** everything at once

## Look and sound

- Flat, cosy cartoon style at night, drawn in code on canvas (no image files)
- Cat with idle, aiming (wiggle), flying and smug poses
- Shards, screen shake and score pop-ups
- Sound effects generated with Web Audio, plus a mute button

## Controls

Mouse or touch drag to aim and pounce. `R` restarts, `M` mutes, `Esc` pauses.

## Tech

- TypeScript, Vite and HTML canvas
- Matter.js for physics
- Vitest for scoring, combo, star and level-data tests
- Best scores saved in the browser (localStorage)

```
src/
  main.ts       start-up and game loop
  game.ts       state: menu, playing, paused, results
  physics.ts    Matter.js world, impacts and breaking
  round.ts      one attempt: pounces, timer, ending
  input.ts      drag to aim
  scoring.ts    points, combos, stars (no drawing code)
  levels.ts     level data
  render/       cat, objects, room, effects, UI
  audio.ts      generated sounds
  storage.ts    saved progress
```

## Build steps (one commit or more each)

1. Project setup, room and physics
2. Cat aiming and pouncing
3. Breaking, scoring and combos, with tests
4. Timer, results, menus and saved progress
5. Five levels, checked to be winnable
6. Art, effects and sound
7. Browser test with mouse and touch sizes, then README

## Not in version 1

Level editor, online leaderboard, music.

## Added after version 1

- Five more levels: The Pantry, The Study, The Greenhouse, The Aquarium, Grandma's Cabinet
- Fish biscuits (extra pounce) and bouncy cat beds, with five levels built around them: Snack Time, The Nap Room, The Attic, Laundry Day, Midnight Feast
- Eight cats unlocked with stars, three of them long-haired (looks only)
- Twenty more levels in five new places: Town, Garden, Beach, Rooftops and Snow, with outdoor backgrounds and a menu page for each place
- Four new things to knock over: gnome (120 points, sturdy), sandcastle (80, crumbles easily), lantern (90) and snowman (110)
- Six more cats for the later stars (34 to 95), four of them dressed for the garden, the beach, the snow and good luck
- Outdoors there is no door: the human walks in from the side during the last 10 seconds
- Challenges, with 25 levels built around them (60 in all): moving shelves, wind, sleeping dogs, a robot vacuum, power cuts and weak gravity, plus piggy banks (three hits) and catnip (double points)
- Five more cats (109 to 165 stars), one for each challenge place
