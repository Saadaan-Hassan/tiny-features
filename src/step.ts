import { resolvePhases } from "./engine.js"
import { basinLaws } from "./laws.js"
import { basin, type Action, type Frame, type World } from "./world.js"

const laws = basinLaws(3, 2)
export const rules = Object.freeze(laws.map(({ id, version, params }) =>
  Object.freeze({ id, version, params: Object.freeze(params) })
))

export function step(world: World, action: Action | null = null) {
  if (world.schema !== 1 || world.scenario !== basin.revision) throw new Error("Unsupported world")
  const packet = basin.schedule[world.pulse]
  if (!packet) throw new Error("Scenario finished")
  const pulse = world.pulse + 1
  if (action !== null && (action.pulse !== pulse || !["B", "H"].includes(action.direction))) {
    throw new Error("Invalid intervention")
  }
  const input: Frame = {
    direction: world.direction, directionCause: world.directionCause,
    reversals: world.reversals, beds: world.beds, crossings: world.crossings,
    opening: pulse === 1, action, packet, near: basin.arrivals[pulse] ?? null,
    delivery: null, choice: null,
  }
  const { frame, events } = resolvePhases(input, pulse, laws)
  const { direction, directionCause, reversals, beds, crossings } = frame
  const sheltered = crossings.filter(crossing => crossing.shelter !== null).length
  let objective: World["objective"] = "running"
  if (pulse === basin.schedule.length) {
    objective = sheltered === crossings.length ? "success" : sheltered ? "partial" : "missed"
  }
  const state: World = { ...world, pulse, direction, directionCause, reversals, beds, crossings, objective }
  return { state, events }
}
