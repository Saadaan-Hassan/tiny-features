import { balance } from "./balance.js"
import { resolvePhases, type Law } from "./engine.js"

const { size, start, crops, meals, welfare } = balance

export type Action =
  | { kind: "signal" | "farm" | "forest", tile: number }
  | { kind: "move", from: number, tile: number }

type Tiles = readonly number[]
export type World = Readonly<{
  revision: typeof balance.revision
  seed: number
  season: number
  signal: number
  river: Tiles
  homes: Tiles
  farms: Tiles
  forests: Tiles
  displaced: Tiles
  flooded: Tiles
  protectedTiles: Tiles
  irrigated: Tiles
  population: number
  food: number
  wellbeing: number
  harvest: number
  consumed: number
  shortage: number
}>

export function path(signal: number): number[] {
  const target = Math.floor(signal / size)
  let row: number = balance.entryRow
  const river = [row]
  while (river.length < size) {
    row = Math.max(0, Math.min(size - 1, row + Math.sign(target - row)))
    river.push(row)
  }
  return river
}

export function storm(season: number) {
  return balance.storms.includes(season)
}

function onRiver(tile: number, river: Tiles) {
  return river[tile % size] === Math.floor(tile / size)
}

// Only shared edges count, including at bends and map boundaries.
function neighbours(tile: number) {
  const x = tile % size
  const result: number[] = []
  if (x > 0) result.push(tile - 1)
  if (x < size - 1) result.push(tile + 1)
  if (tile >= size) result.push(tile - size)
  if (tile < size * (size - 1)) result.push(tile + size)
  return result
}

function banks(river: Tiles) {
  return Array.from({ length: size * size }, (_, tile) => tile)
    .filter(tile => !onRiver(tile, river) && neighbours(tile).some(other => onRiver(other, river)))
}

export function initial(seed = 42): World {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw new Error("Invalid seed")
  const river = path(start.signal)
  const adjacent = banks(river)
  return {
    revision: balance.revision, seed, season: 0, signal: start.signal, river,
    homes: [...start.homes], farms: [...start.farms], forests: [...start.forests],
    displaced: [], flooded: [], protectedTiles: [],
    irrigated: start.farms.filter(tile => adjacent.includes(tile)),
    population: start.peoplePerHome * start.homes.length, food: start.food,
    wellbeing: start.wellbeing, harvest: 0, consumed: 0, shortage: 0,
  }
}

export function valid(world: World, action: Action): boolean {
  if (world.season >= balance.seasons || !action) return false
  const { tile, kind } = action
  if (!Number.isInteger(tile) || tile < 0 || tile >= size * size) return false
  const east = tile % size === size - 1
  if (kind === "signal") {
    return east && tile !== world.signal && Math.abs(tile - world.signal) <= size * balance.signalRange
  }
  if (east || onRiver(tile, world.river) || world.farms.includes(tile) ||
      world.homes.includes(tile) || world.forests.includes(tile)) return false
  if (action.kind === "move") return world.homes.includes(action.from)
  return kind === "farm" || kind === "forest"
}

type Frame = World & { action: Action, previousDisplaced: Tiles, adjacent: Tiles }
type Effect =
  | { kind: "decision", action: Action }
  | { kind: "water", river: Tiles, flooded: Tiles, protectedTiles: Tiles }
  | { kind: "crop", irrigated: Tiles, harvest: number }
  | { kind: "households", displaced: Tiles, consumed: number, shortage: number }
  | { kind: "welfare", population: number, wellbeing: number }

type Rule = Law<Frame, Effect, Effect["kind"]>
const laws: readonly Rule[] = [
  {
    id: "decision", version: 1, phase: "intervention", params: { range: balance.signalRange },
    reads: ["action", "farms", "forests", "homes"], writes: ["signal", "farms", "forests", "homes"],
    effects: ["decision"], interactsWith: ["water", "crop", "households"],
    resolve({ action, farms, forests, homes }) {
      const { tile } = action
      let patch: Partial<Frame>
      switch (action.kind) {
        case "signal": patch = { signal: tile }; break
        case "farm": patch = { farms: [...farms, tile] }; break
        case "forest": patch = { forests: [...forests, tile] }; break
        case "move": patch = { homes: homes.map(home => home === action.from ? tile : home) }; break
      }
      return { patch, effect: { kind: "decision", action }, causes: [] }
    },
  },
  {
    id: "water", version: 1, phase: "environment", params: { entry: balance.entryRow },
    reads: ["signal", "forests", "season"], writes: ["river", "adjacent", "flooded", "protectedTiles"],
    effects: ["water"], interactsWith: ["decision", "crop", "households"],
    resolve({ signal, forests, season }) {
      const river = path(signal)
      const adjacent = banks(river)
      const flooded: number[] = []
      const protectedTiles: number[] = []
      if (storm(season)) {
        for (const tile of adjacent) {
          const shielded = neighbours(tile).some(other => forests.includes(other))
          if (shielded) protectedTiles.push(tile)
          else flooded.push(tile)
        }
      }
      const water = { river, flooded, protectedTiles }
      return { patch: { ...water, adjacent }, effect: { kind: "water", ...water }, causes: [season + "/decision"] }
    },
  },
  {
    id: "crop", version: 1, phase: "resources", params: crops,
    reads: ["farms", "river", "adjacent", "flooded", "season"], writes: ["irrigated", "harvest"],
    effects: ["crop"], interactsWith: ["decision", "water", "households"],
    resolve({ farms, river, adjacent, flooded, season }) {
      const active = farms.filter(tile => !onRiver(tile, river) && !flooded.includes(tile))
      const irrigated = active.filter(tile => adjacent.includes(tile))
      const harvest = irrigated.length * crops.wet + (active.length - irrigated.length) * crops.dry
      return { patch: { irrigated, harvest }, effect: { kind: "crop", irrigated, harvest },
        causes: [season + "/water"] }
    },
  },
  {
    id: "households", version: 1, phase: "behaviour", params: meals,
    reads: ["homes", "river", "flooded", "food", "harvest", "season"],
    writes: ["food", "consumed", "shortage", "displaced"],
    effects: ["households"], interactsWith: ["decision", "water", "crop", "welfare"],
    resolve({ homes, river, flooded, food, harvest, season }) {
      const displaced = homes.filter(tile => onRiver(tile, river) || flooded.includes(tile))
      const demand = homes.length * meals.perHome
      const available = food + harvest
      const consumed = Math.min(demand, available)
      const outcome = { displaced, consumed, shortage: demand - consumed }
      return {
        patch: { ...outcome, food: Math.min(meals.storage, available - consumed) },
        effect: { kind: "households", ...outcome }, causes: [season + "/water", season + "/crop"],
      }
    },
  },
  {
    id: "welfare", version: 1, phase: "consequences", params: welfare,
    reads: ["population", "wellbeing", "previousDisplaced", "displaced", "shortage", "season"],
    writes: ["population", "wellbeing"], effects: ["welfare"], interactsWith: ["households"],
    resolve({ population, wellbeing, previousDisplaced, displaced, shortage, season }) {
      const penalty = shortage * welfare.shortagePenalty + displaced.length * welfare.displacementPenalty
      const repeated = displaced.some(tile => previousDisplaced.includes(tile))
      const leaving = shortage || repeated ? welfare.departures : 0
      const outcome = {
        population: Math.max(0, population - leaving),
        wellbeing: Math.max(0, Math.min(welfare.maximum, wellbeing + (penalty ? -penalty : welfare.recovery))),
      }
      const causes = [season + "/households"]
      if (repeated) causes.push((season - 1) + "/households")
      return { patch: outcome, effect: { kind: "welfare", ...outcome }, causes }
    },
  },
]

export const ruleVersions = Object.freeze(laws.map(({ id, version }) => Object.freeze({ id, version })))

export function resolveSeason(world: World, action: Action) {
  if (world.revision !== balance.revision || !valid(world, action)) throw new Error("Invalid intervention")
  const season = world.season + 1
  const input: Frame = { ...world, season, action, previousDisplaced: world.displaced, adjacent: [] }
  const { frame, events } = resolvePhases(input, season, laws)
  const { action: command, previousDisplaced, adjacent, ...state } = frame
  return { state, events }
}

export function step(world: World, action: Action): World {
  return resolveSeason(world, action).state
}
