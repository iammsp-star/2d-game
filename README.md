# Void Vanguard

A retro space shooter built with React and the HTML5 Canvas. Shoot down waves of enemy ships, dodge their lasers and chase a high score.

## Controls

| Key | Action |
|---|---|
| `←` / `→` or `A` / `D` | Steer the ship |
| `Space` | Fire |

## How it plays

- You start with 3 lives. You lose one when a laser or ship hits you, or when an enemy gets past the bottom of the screen.
- After a hit you are invulnerable for 1.5 seconds.
- Basic enemies are worth 10 points. Oscillating enemies appear once you pass 40 points and are worth 20.
- Enemies start shooting at 20 points. Spawn rate and speed increase with your score.
- Your high score is saved in the browser's `localStorage`.

## Run it locally

```bash
git clone https://github.com/iammsp-star/2d-game.git
cd 2d-game
npm install
npm run dev
```

| Script | What it does |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run Oxlint |

## Project structure

```
src/
├── components/   React UI: menus, HUD and the canvas wrapper
├── entities/     Player, Enemy, Projectile, Particle
└── game/         Engine, loop, input, collisions, object pool, sound
```

The game loop runs outside React and uses delta time, so speed does not depend on frame rate. Enemies, lasers and particles are recycled through an object pool. Sound effects are synthesized with the Web Audio API.
