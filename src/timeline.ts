import { basin, initial, type Action, type Bank, type Event } from "./world.js"
import { rules, step } from "./step.js"

export type Timeline = Readonly<{
  schema: 1
  engine: 1
  id: string
  parent: { readonly id: string, readonly pulse: number } | null
  config: { readonly scenario: string, readonly seed: number, readonly rules: typeof rules }
  cut: number
  actions: readonly Action[]
}>

function checkId(id: string) {
  if (typeof id !== "string" || !/^[A-Za-z0-9_-]{1,64}$/.test(id)) throw new Error("Invalid timeline id")
}

export function start(id: string, seed = 0): Timeline {
  checkId(id)
  return {
    schema: 1, engine: 1, id, parent: null, cut: 0, actions: [],
    config: { scenario: basin.revision, seed: initial(seed).seed, rules: structuredClone(rules) },
  }
}

function checkCut(pulse: number, max: number) {
  if (!Number.isInteger(pulse) || pulse < 0 || pulse > max) throw new Error("Invalid pulse boundary")
}

function fields(value: unknown, keys: string[]) {
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      Object.keys(value).length !== keys.length || keys.some(key => !Object.hasOwn(value, key))) {
    throw new Error("Invalid save structure")
  }
}

function checkRules(saved: typeof rules) {
  if (!Array.isArray(saved) || saved.length !== rules.length) throw new Error("Invalid rule list")
  for (const [index, rule] of rules.entries()) {
    const entry = saved[index]
    fields(entry, ["id", "version", "params"])
    fields(entry.params, Object.keys(rule.params))
    if (entry.id !== rule.id || entry.version !== rule.version ||
        Object.keys(rule.params).some(key => entry.params[key] !== rule.params[key])) {
      throw new Error("Unsupported law")
    }
  }
}

export function replay(line: Timeline, until = line.cut) {
  fields(line, ["schema", "engine", "id", "parent", "config", "cut", "actions"])
  fields(line.config, ["scenario", "seed", "rules"])
  checkId(line.id)
  checkCut(line.cut, basin.schedule.length)
  checkCut(until, line.cut)
  if (line.parent !== null) {
    fields(line.parent, ["id", "pulse"])
    checkId(line.parent.id)
    checkCut(line.parent.pulse, line.cut)
    if (line.id === line.parent.id) throw new Error("Self parent")
  }
  if (line.schema !== 1 || line.engine !== 1 || line.config.scenario !== basin.revision) {
    throw new Error("Unsupported revision")
  }
  checkRules(line.config.rules)
  if (!Array.isArray(line.actions) || line.actions.length > basin.reversals + 1) {
    throw new Error("Invalid action list")
  }
  let previous = 0
  let last: Bank | undefined
  for (const action of line.actions) {
    fields(action, ["pulse", "direction"])
    checkCut(action.pulse, line.cut)
    if (action.pulse <= previous || (!previous && action.pulse !== 1) ||
        !["B", "H"].includes(action.direction) || action.direction === last) {
      throw new Error("Invalid action sequence")
    }
    previous = action.pulse
    last = action.direction
  }
  if (line.cut && !previous) throw new Error("Missing opening")
  let state = initial(line.config.seed)
  const events: Event[] = []
  let index = 0
  while (state.pulse < until) {
    const next = line.actions[index]
    const action = next?.pulse === state.pulse + 1 ? line.actions[index++] : null
    const result = step(state, action)
    state = result.state
    events.push(...result.events)
  }
  return { state, events }
}

export function advance(line: Timeline, direction?: Bank): Timeline {
  const { state } = replay(line)
  const action = { pulse: line.cut + 1, direction: direction === undefined ? state.direction : direction }
  step(state, action)
  const record = !line.cut || action.direction !== state.direction
  return { ...line, cut: action.pulse, actions: record ? [...line.actions, action] : line.actions }
}

export function branch(line: Timeline, pulse: number, id: string): Timeline {
  replay(line, pulse)
  checkId(id)
  if (id === line.id) throw new Error("Branch needs a distinct id")
  return structuredClone({
    ...line, id, parent: { id: line.id, pulse }, cut: pulse,
    actions: line.actions.filter(action => action.pulse <= pulse),
  })
}

export function save(line: Timeline) {
  replay(line)
  return JSON.stringify(line)
}

export function load(json: string): Timeline {
  if (json.length > 4096) throw new Error("Save too large")
  const line: Timeline = JSON.parse(json)
  replay(line)
  return line
}
