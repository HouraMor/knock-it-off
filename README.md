# Knock It Off

A browser game about a cat, some shelves, and everything on them.

Drag back and let go to pounce. Knock things off before the human comes back. Breaking things quickly one after another multiplies your points, up to x5. Leave the fishbowls alone.

| Control | Action |
|---|---|
| Drag and release (mouse or touch) | Pounce the opposite way, like a slingshot |
| Aim downwards while on a shelf | Drop through it |
| `Esc` | Pause |
| `R` | Restart the level |
| `M` | Sound on or off |

## Run it

Needs Node 18 or newer.

```sh
npm install
npm run dev      # play at the address it prints
npm test         # rules, levels and "can this be won" checks
npm run build    # finished game in dist/
```

## Change or add a level

Levels are plain data in `src/levels.ts`. After a change, simulate play to see which scores are possible, then set the star scores and update the solution in `tests/winnable.test.ts`:

```sh
npm run solve -- 3    # level number; takes up to a minute
```

Built with TypeScript, Vite, HTML canvas and [Matter.js](https://brm.io/matter-js/). All art and sound is made in code. The original plan is in [PLAN.md](PLAN.md).
