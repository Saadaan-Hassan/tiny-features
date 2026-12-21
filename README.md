# Tiny Futures · The Reality Engine

Tiny Futures is a browser simulation game about changing a small world and seeing what follows. The final snapshot includes a six-season village scenario, ten standalone experiments with fictional laws, and the earlier basin study.

Development stopped at this playable prototype.

## Run locally

Use Node.js 22 or newer, pnpm 10.33.0 and Python 3. Run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm build
python3 -m http.server 8000 --bind 127.0.0.1
```

| Page | What to play |
| --- | --- |
| [The River That Follows Us](http://127.0.0.1:8000/) | Move a signal tower to bend the river, or spend the season planting, farming or relocating a household. Watch how water, food and village safety change over six turns. |
| [Worlds](http://127.0.0.1:8000/worlds.html) | Try ten distinct rules. Send seeds through plants that remember their last choices in **The Meadow That Flinches**, or speed up one patch of ground at another's expense in **Borrowed Noon**. |
| [The Two Arrivals](http://127.0.0.1:8000/basin.html) | Turn the current to steer fibre and grit, and see whether two travellers find shelter. |

Choose an intervention on the map and advance the season or beat. Open **Timelines** to inspect and compare alternate outcomes, or fork from an earlier turn. Challenge begins from the same fixture. Succession continues the current run. Fork hands someone a historical state to branch from. Timelines are stored in the browser. Exchange a code with someone using a compatible build, or share a link when both players can reach the same hosted game.

## Build and verify

`pnpm test` builds the TypeScript and runs the simulation, replay and sharing tests. After building, the bundled river and Worlds pages can also be opened from disk. Serve the basin study over HTTP so the browser can load its modules.

The simulation applies developer-authored rules in fixed phases. Replaying the same compatible starting state and valid actions yields the same outcome. HTML and Canvas present the result. The game uses local files and browser storage and has no backend or account requirement.

- [Original game design](DESIGN.md)
- [Simulation architecture and timeline format](ARCHITECTURE.md)
- [The ten reality laws](REALITY_LAWS.md)
