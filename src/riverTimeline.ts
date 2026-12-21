import { balance } from "./balance.js"
import { initial, resolveSeason, ruleVersions, type Action, type World } from "./river.js"

const engine = 1
// The scenario revision pins the law roster, its order and the balance parameters.
export const version = [
  1,
  engine,
  balance.revision.replace("@", ""),
  ruleVersions.map((rule) => rule.version).join("_"),
].join("-")

type Turn = Readonly<{
  action: Action
  state: World
  events: Readonly<ReturnType<typeof resolveSeason>["events"]>
}>

export type Timeline = Readonly<{
  id: string
  parent: Readonly<{ id: string; season: number }> | null
  seed: number
  engine: number
  revision: string
  rules: typeof ruleVersions
  turns: readonly Turn[]
  state: World
}>

function checkId(id: string) {
  if (typeof id !== "string" || !/^[A-Za-z0-9_-]{1,64}$/.test(id)) throw new Error("Invalid timeline ID")
}

// A world contains only primitives and flat tile arrays. Branches can share frozen prefixes.
function snapshot(world: World) {
  for (const field of Object.values(world)) {
    if (Array.isArray(field)) Object.freeze(field)
  }
  return Object.freeze(world)
}

export function start(id: string, seed = 42): Timeline {
  checkId(id)
  return Object.freeze({
    id,
    parent: null,
    seed,
    engine,
    revision: balance.revision,
    rules: ruleVersions,
    turns: Object.freeze([]),
    state: snapshot(initial(seed)),
  })
}

function checkFields(value: unknown, keys: string[]) {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    Object.keys(value).length !== keys.length ||
    keys.some((key) => !Object.hasOwn(value, key))
  ) {
    throw new Error("Invalid timeline data")
  }
}

export function advance(line: Timeline, action: Action): Timeline {
  checkFields(action, action?.kind === "move" ? ["kind", "from", "tile"] : ["kind", "tile"])
  // resolveSeason validates the intervention against the exact preceding world.
  const { state, events } = resolveSeason(line.state, action)
  const turn = Object.freeze({ action: Object.freeze({ ...action }), state: snapshot(state), events })
  return Object.freeze({ ...line, turns: Object.freeze([...line.turns, turn]), state: turn.state })
}

export function at(line: Timeline, season: number): World {
  if (!Number.isInteger(season) || season < 0 || season > line.turns.length) {
    throw new Error("Invalid season")
  }
  return season === 0 ? snapshot(initial(line.seed)) : line.turns[season - 1]!.state
}

function lineage(id: string, parentId: string, season: number) {
  checkId(parentId)
  if (id === parentId) throw new Error("A branch needs a distinct ID")
  return Object.freeze({ id: parentId, season })
}

export function branch(line: Timeline, season: number, id: string): Timeline {
  checkId(id)
  const state = at(line, season)
  return Object.freeze({
    ...line,
    id,
    parent: lineage(id, line.id, season),
    turns: Object.freeze(line.turns.slice(0, season)),
    state,
  })
}

// Persist only the instructions. Snapshots and causal events are derived on import.
export function serialize({ id, parent, seed, turns }: Timeline): string {
  return JSON.stringify({ version, id, parent, seed, actions: turns.map((turn) => turn.action) })
}

export function restore(text: string): Timeline {
  if (typeof text !== "string" || text.length > 2048) throw new Error("Invalid timeline size")
  const saved = JSON.parse(text)
  checkFields(saved, ["version", "id", "parent", "seed", "actions"])
  if (saved.version !== version) throw new Error("Unsupported timeline version")
  if (!Array.isArray(saved.actions) || saved.actions.length > balance.seasons) {
    throw new Error("Invalid intervention history")
  }
  let line = start(saved.id, saved.seed)
  for (const action of saved.actions) line = advance(line, action)
  if (saved.parent === null) return line
  checkFields(saved.parent, ["id", "season"])
  at(line, saved.parent.season)
  return Object.freeze({ ...line, parent: lineage(line.id, saved.parent.id, saved.parent.season) })
}
