# Tiny Futures simulation foundation

The first playable is **The River That Follows Us**. [DESIGN.md](DESIGN.md) records the original vision and the separate Two Arrivals rules study.

## Play the ten experiments

Run `pnpm install --frozen-lockfile` and `pnpm test`, then open [Worlds](worlds.html). The river title also opens the collection. Each original [reality law](REALITY_LAWS.md) has a fixed starting fixture with deterministic choices and an illustrated Canvas scene. Select an action, optionally preview it, then advance one beat. The question mark explains the current rules. Timelines lets players compare saved routes, resume a journey or fork at an earlier beat.

[Experiment](src/experiment.ts) defines the state, legal commands, transition, outcome and renderer contract. [Chronicle](src/chronicle.ts) routes a validated choice and its consequence through the existing phase runner. It records snapshots and causal events for inspection. Renderer time and randomly generated history IDs never enter the rules. Preview uses a throwaway successor with no save. Scenario IDs and wire version 1 pin the starting conditions, laws and action vocabulary. Bump the version before changing their interpretation.

The browser keeps each journey separately. A compact history records the fixture ID, lineage, cut, actions and any inherited echo data. The loader replays trusted implementations and rejects unknown choices. Challenge shares only the fixture. Succession shares the current incomplete run. Fork shares a historical prefix. A completed Unchosen Footpath run additionally supplies the six actual positions of the previous traveller, including rescue landings. Sharing those positions requires checking the disclosure box. A path that never reached the water crossing can leave a branch without a bridge. Replay the founding world to restore the original crossing.

Use the experiment code field in Worlds for experiment codes and the river timeline dialog for river codes. Local files support code exchange. Hosted links require a reachable copy of the same build. No service stores histories. The browser bundles are built separately under `dist/browser` so TypeScript emission cannot replace them with unbundled modules.

## Play the river scenario

Run `pnpm install --frozen-lockfile` and `pnpm test` from this directory. Open [index.html](index.html) directly in a browser. The build bundles the game for offline file access. Rebuild after source changes with `pnpm run build`.

[balance.ts](src/balance.ts) holds the authored layout, storm schedule and tuning. [river.ts](src/river.ts) uses the shared phase runner. A tile is row × 9 + column, starting at zero. The western river begins on row 4. Each column takes one step toward the tower row until level. The east column is reserved for signal movement. Each season commits one valid action before water, harvest, meals and welfare resolve.

Only shared edges count for irrigation, storm exposure and forest protection. Seasons 2 and 5 threaten every river neighbour. A forest beside an exposed tile prevents flooding even if the forest itself is wet. Direct river crossings always override protection. Storm water clears between turns. Newly planted trees and farms work immediately. Empty grass outside the current river is buildable, excluding the signal column.

Each home consumes two food. Farms yield four beside water, one on dry ground and zero underwater. After meals, storage caps at twelve. Each missing food costs four well-being and each displaced household costs nine. A safe, fed season restores five. A shortage or consecutive displacement of the same home causes one departure in total that season. Households persist and retain their meal requirement. All values are provisional.

[game.ts](src/game.ts) keeps pending choices separate from committed state. [map.ts](src/map.ts) interpolates snapshots and draws [sprites](src/sprites.ts). Rendering time never enters the simulation. The seed is reserved for future variants.

### Timelines and sharing

Open the branch icon or choose **Inspect seasons, branch or share** in the village report. Start is the initial state. Each number shows the world immediately after that season. Branching after season 2 keeps decisions 1 and 2 and makes season 3 playable. The comparison view highlights changed terrain and settlements. When the other timeline ends earlier, its panel shows its latest available season.

[River timelines](src/riverTimeline.ts) retain frozen snapshots, interventions and linked events. [Browser storage](src/archive.ts) saves each timeline separately using its ID, parent ID and cut, seed, version and action list. Loading replays these actions through the trusted laws. The wire version pins the schema, engine, scenario revision and ordered law versions. Bump the scenario revision for changes to the law roster, order, initial layout or parameters. IDs are independent of simulation results. Browser storage is local to the current origin and may be unavailable or temporary for local files or private sessions.

[Share codes](src/share.ts) are limited to 256 characters. Challenge sends the seed and version. Succession includes the committed prefix of an unfinished world. Fork includes only the prefix through a selected earlier season. Both continuation modes include the immediate source ID and create a new timeline at the recipient. The recipient can reconstruct the disclosed prefix without fetching the sender's archive. Codes carry readable game data and do not authenticate the sender.

With local files, exchange the code and paste it into Timelines on a compatible copy. Over HTTP(S), the game adds the code as a URL fragment. The recipient must have access to that game address. There is no hosted storage, account system or cross-device synchronization.

## Original basin study

## Run it

Use Node 22 or newer and pnpm. TypeScript and esbuild are development dependencies.

```sh
pnpm install --frozen-lockfile
pnpm test
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local study](http://127.0.0.1:8000/basin.html). The test command builds first. Run `pnpm run build` after editing TypeScript. Each bank button commits one pulse, including when keeping the current direction. Choose Bellbank once, the Hollow six times, then Bellbank three times. Both Sailbacks should use their nearer bank. Fork after pulse 3 to spend the remaining turn differently. Expand Event history to trace the decisions.

## Boundaries and execution

- [world.ts](src/world.ts) defines the JSON data contracts, the versioned scenario fixture and the initial state factory. A scenario owns starting conditions, incoming material, arrivals and intervention budget.
- [engine.ts](src/engine.ts) accepts typed frames and trusted laws. It knows only the phase order, field declarations and event envelope. It has no dependency on the basin, timeline or display.
- [laws.ts](src/laws.ts) defines interventions, drift, habitat changes, autonomous choices and their consequences. A law returns a patch and one effect with direct causes, or null. Its parameters are bound when the law set is constructed.
- [step.ts](src/step.ts) owns the basin clock, latches one optional direction command, resolves the frame, scores the objective and returns a new world with that pulse's events. The input contract is a trusted snapshot from initial, step or replay.
- [timeline.ts](src/timeline.ts) validates saves, replays to a boundary, appends commands and creates independent branches. [view.ts](src/view.ts) passes player intent to this API and renders the result into HTML. The view can be replaced without changing simulation history.

### One pulse

| Phase | Operation | Output visible to subsequent phases |
| --- | --- | --- |
| 1. Intervention | Seam validates available turns. Opening direction is free. | Direction, source event and remaining turns |
| 2. Environment | Drift carries the scheduled packet along the committed current. | Delivery |
| 3. Resources | Loom uses the packet and prior bed state. | Changed or preserved bed, capacity 3 |
| 4. Behaviour | A Sailback checks the near bank first and checks the far bank if needed. | Choice at threshold 2, including a possible miss |
| 5. Consequences | Passage resolves the choice and the traveller leaves. | Permanent crossing record |
| 6. Log | Finalize ordered events collected from the five phases. | Frozen per-pulse log |
| 7. Objectives | After the last pulse, count sheltered travellers. | Success, partial or missed |
| 8. Commit | Project persistent fields out of the temporary frame. | New world and events returned together |

All laws in a phase see the same frozen snapshot. The runner checks direct field reads, patch keys and effect kinds against declarations. Duplicate law IDs, missing interaction partners and concurrent writes to a top-level field fail the step. Even updates to different beds through the same field require a single reducer. Successful patches become visible at the next phase. Within a phase, ascending law ID by JavaScript string ordering fixes log order. Interaction declarations describe relationships. They do not schedule execution. Exceptions discard the pending result. Laws must be side-effect free.

The only clock is the integer pulse. The first step consumes schedule index zero. UI timing, previews, pauses and animation frames are outside the frame. Seed is reserved for future scenarios. This one has no random draws. A stochastic revision must specify a versioned seeded generator, persist its state or stable draw coordinates, and test replay before use.

## Schema and provenance

TypeScript defines the complete field shapes. Plain JSON is the interchange format. Only timeline JSON is accepted by the save loader. Snapshots and logs are derived and may be cached locally.

| Record | Version 1 contract |
| --- | --- |
| World | Schema, scenario revision, unsigned 32-bit seed, resolved pulse 0–10, direction B or H, directionCause, remaining reversals, beds keyed by bank, ordered crossings, objective |
| Bed | Integer strands 0–3, silted flag, nullable last change event ID. A buried bed has zero strands. |
| Crossing | Near bank and actual shelter bank, with null for a missed crossing |
| Frame | Mutable-in-time fields of the world plus opening flag, command, packet, arrival and transient delivery and choice. Each phase receives a read-only view. |
| Action | One-based launch pulse and direction. The opening is mandatory once play starts. Later entries are effective reversals in strictly increasing order. |
| Event | ID formed from pulse and law ID, pulse, law, version, discriminated effect payload and ordered direct cause IDs. IDs are local to a timeline. |
| Timeline | Schema, engine revision, caller-supplied ID, parent reference or null, config, resolved cut and action prefix. Parent contains ID and branch pulse. Config pins scenario revision, seed and ordered law IDs, versions and parameters. |

The scenario key `two-arrivals@1` resolves the initial configuration by reference. Preserve the fixture and implementations behind released revisions. A rules change needs a new law version. A schedule, parameter or initial-state change needs a new scenario revision. Phase semantics use the engine revision. Wire shape changes use the schema revision. The current loader rejects unavailable versions. Add an explicit revision dispatcher before supporting a second historical implementation.

For the default route, `5/passage` points to `5/sailback`, which points to `5/loom`. That fray links to `5/drift` and the earlier damage at `4/loom`. The delivery points back to `1/seam`. Follow causes backwards to highlight contributing banks and packets. To highlight consequences, find events whose causes contain the selected ID. Untouched beds originate in the fixture. Overflow and bypass leave the previous change ID intact. Crossing outcomes depend on the beds actually checked.

### Save and branch example

Run in the local page's module-capable developer console.

```js
const api = await import("./dist/timeline.js")
let parent = api.start("basin", 42)
for (const bank of "BBBBBBBBBB") parent = api.advance(parent, bank)
const restored = api.load(api.save(parent))
const beforeGrit = api.replay(restored, 3)
let child = api.branch(restored, 3, "spare-bellbank")
for (const bank of "HBBBBBB") child = api.advance(child, bank)
console.log(beforeGrit.state, api.replay(parent), api.replay(child))
```

The parent misses the first arrival. The child shelters both and buries the Hollow. A fork copies the action prefix and configuration so it can replay without fetching its parent. It retains the budget at the cut. The caller owns ID uniqueness and storing parent records. Load validates the 4096-character limit, record shapes, revisions, seed, parent boundary, action ordering, directions and budget. Catch invalid saves at the UI boundary and offer a fresh world.

## Adding a law

1. Define its observable effect as a discriminated union member in world.ts. Add any transient fields to Frame and initialize them in step. Persistent fields also belong in World, initial and the commit projection.
2. Add its ID to LawId. In basinLaws, supply the version, phase, read and write keys, numeric parameters, effects and interaction partners. Update the related declarations. Validate parameter bounds when constructing the set.
3. Implement resolve as a pure function of the snapshot, bound parameters and supplied event ID. Return direct cause IDs from earlier events. Store the new ID alongside any change later laws need to explain. Reserve a separate output field for each same-phase writer.
4. For example, a shade law could read a scheduled cloud during environment and write a temporary growth limit. Loom would read that limit in resources and include the shade event when it constrains growth. Version the changed loom and register the new scenario. Keep the original fixture available for its existing histories.
5. Add boundary tests, a route where the new effect changes a decision, and a save/replay/branch comparison. Run the existing route suite. Add display cues by consuming events in the view.

A different universe can reuse resolvePhases with its own frame, effect union and law IDs. Supply a matching initial factory, step adapter, objective evaluator and command codec. Saves contain data only. Trusted implementations ship with the application.

## Limits and evidence

The basin adapter supports two banks, one packet and at most one arrival per pulse. The runner allows one effect per active law per pulse. The timeline adapter rebuilds the short prefix on each advance. Repeated advances therefore cost quadratic work over a whole run. Revisit snapshot caching for longer scenarios. The DOM study shows the current run and a pulse-3 fork. Durable storage, timeline comparison UI, link sharing, timed playback, networking and a finished art pass remain outside this build.

[Tests](test/simulation.test.js) cover all 92 legal histories, the four design routes, 49 successes and one fully woven near-bank result. They compare serialized replay and continuation from pulse 3 including event order and provenance. These checks establish mechanical consistency. The cold-link and voluntary replay tests in the design still require players.
