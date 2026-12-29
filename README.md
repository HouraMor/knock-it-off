# Knock It Off

A browser game about a cat, some shelves, and everything on them.

![A ginger cat pounces between shelves, smashing vases and mugs for a x5 combo, until the human opens the door](docs/gameplay.gif)

Drag back and let go to pounce. Knock things off before the human comes back. Breaking things quickly one after another multiplies your points, up to x5. Leave the fishbowls alone.

Fish biscuits give you an extra pounce. Cat beds bounce you higher, and things that fall on them do not break.

There are 60 levels in eleven places. The garden, beach, rooftops and snow each have their own things to knock over: gnomes, sandcastles, lanterns and snowmen.

![Four outdoor levels: a garden with gnomes, a beach at sunset, chimneys at night and snowmen in the mountains](docs/outdoors.jpg)

The last five places change how you play:

| Place | Challenge |
|---|---|
| Harbour | Shelves move, so timing matters |
| Windy Hill | Wind bends your jump, or lifts you up |
| Dog House | Wake a sleeping dog and the round is over. The robot vacuum gives rides |
| Power Cut | The lights go out with your first pounce. Play from memory |
| Moon | Weak gravity, and a bit of everything else |

Piggy banks take three hard hits and pay 300 points. Catnip doubles your points for six seconds.

![Four challenge levels: moving shelves at the harbour, an updraft on the hill, a room lit only by lanterns, and the moon](docs/challenges.jpg)

Stars also unlock new cats, nineteen in all, from a tuxedo to a very fluffy Maine Coon to a golden Lucky Cat. Cats only change how you look, not how you play.

<img src="docs/cats.png" width="720" alt="The nineteen cats, from Ginger to Astrocat">

| Control | Action |
|---|---|
| Drag and release (mouse or touch) | Pounce the opposite way, like a slingshot |
| Aim downwards while on a shelf | Drop through it |
| `Esc` | Pause |
| `R` | Restart the level |
| `M` | Sound on or off |

## Run it

Needs Node 22.12 or newer.

```sh
npm install
npm run dev      # play at the address it prints
npm test         # rules, levels and "can this be won" checks
npm run build    # finished game in dist/
```

## Change or add a level

Levels are plain data in `src/levels.ts`. `scene` picks the background (drawn in `src/render/outdoors.ts`), `move`, `wind`, `dogs`, `dark` and `gravity` add challenges, and `CHAPTERS` at the end of the file groups levels in the menu. After a change, simulate play to see which scores are possible, then set the star scores and update the solution in `tests/winnable.test.ts`:

```sh
npm run solve -- 3    # level number; takes up to a minute
```

## Add a cat

Cats are plain data in `src/skins.ts`: colours, a coat pattern, `longHair`, and how many stars they cost.

Built with TypeScript, Vite, HTML canvas and [Matter.js](https://brm.io/matter-js/). All art and sound is made in code. The original plan is in [PLAN.md](PLAN.md).
