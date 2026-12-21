import type { Experiment, Choice } from "./experiment.js"
import { resolvePhases, type Law, type Evidence } from "./engine.js"

export type Scenario = Experiment<unknown>
type Echo = { cut: number; cells: number[] }
type Effect = { kind: "choice"; id: string } | { kind: "consequence"; text: string }
type Frame = { state: unknown; command: string; accepted: string; message: string }
type Entry = { state: unknown; command: Choice | null; message: string; events: readonly Evidence<Effect>[] }
export type Journey = {
  id: string
  parent: string
  cut: number
  game: Scenario
  echoes: Echo[]
  frames: Entry[]
}
export type Mode = "challenge" | "succession" | "fork"
const version = "1" // Pins the authored fixtures, command vocabulary and phase order.

export function fresh(game: Scenario, id: string): Journey {
  return {
    game,
    id,
    parent: "",
    cut: 0,
    echoes: [],
    frames: [{ state: game.initial(), command: null, message: game.rule, events: [] }],
  }
}

export function options(run: Journey) {
  return run.frames.length > run.game.beats
    ? []
    : run.game.choices(run.frames.at(-1)!.state, run.frames.length)
}

export function advance(run: Journey, id: string): Journey {
  const command = options(run).find((choice) => choice.id === id)
  if (!command) throw new Error("Illegal intervention")
  const beat = run.frames.length
  const laws: Law<Frame, Effect, string>[] = [
    {
      id: "choice",
      phase: "intervention",
      version: 1,
      params: {},
      reads: ["command"],
      writes: ["accepted"],
      effects: ["choice"],
      interactsWith: [run.game.id],
      resolve({ command }) {
        return { patch: { accepted: command }, effect: { kind: "choice", id: command }, causes: [] }
      },
    },
    {
      id: run.game.id,
      phase: "consequences",
      version: 1,
      params: { beats: run.game.beats },
      reads: ["accepted", "state"],
      writes: ["state", "message"],
      effects: ["consequence"],
      interactsWith: ["choice"],
      resolve({ accepted, state }) {
        const next = run.game.step(state, beat, accepted)
        return {
          patch: { state: next.state, message: next.event },
          effect: { kind: "consequence", text: next.event },
          causes: [beat + "/choice"],
        }
      },
    },
  ]
  const { frame, events } = resolvePhases<Frame, Effect, string>(
    { state: run.frames.at(-1)!.state, command: id, accepted: "", message: "" },
    beat,
    laws,
  )
  return { ...run, frames: [...run.frames, { state: frame.state, command, message: frame.message, events }] }
}

function echoAtTip(run: Journey, cells: number[]) {
  const cut = run.frames.length - 1
  const echo = run.game.echo
  if (
    !echo ||
    cells.length !== run.game.beats ||
    cut >= run.game.beats ||
    cells.slice(0, cut).some((v, i) => echo.position(run.frames[i + 1]!.state) !== v)
  ) {
    throw new Error("Invalid echo")
  }
  const tip = run.frames[cut]!
  const state = echo.apply(tip.state, cells)
  return {
    ...run,
    frames: [...run.frames.slice(0, cut), { ...tip, state }],
    echoes: [...run.echoes.filter((e) => e.cut < cut), { cut, cells }],
  }
}

export function fork(run: Journey, cut: number, id: string): Journey {
  if (!Number.isInteger(cut) || cut < 0 || cut >= run.frames.length || cut >= run.game.beats || id === run.id)
    throw new Error("Invalid branch")
  const child = {
    ...run,
    id,
    parent: run.id,
    cut,
    frames: run.frames.slice(0, cut + 1),
    echoes: run.echoes.filter((e) => e.cut <= cut),
  }
  const echo = run.game.echo
  if (echo && run.frames.length === run.game.beats + 1) {
    return echoAtTip(
      child,
      run.frames.slice(1).map((f) => echo.position(f.state)),
    )
  }
  return child
}

// Only commands and bounded footpath positions cross the trust boundary.
export function encode(run: Journey) {
  const actions = run.frames
    .slice(1)
    .map((f) => f.command!.id)
    .join(".")
  const tapes = run.echoes.map((e) => e.cut + e.cells.map((v) => v.toString(16)).join("")).join(".")
  return [version, run.game.id, run.id, run.parent, run.cut, actions, tapes].join("~")
}

export function restore(games: Scenario[], payload: string) {
  if (typeof payload !== "string" || payload.length > 384) throw new Error("Invalid chronicle")
  const [v, key, id, parent, cut, actions, tapes] = payload.split("~")
  const game = games.find((g) => g.id === key)
  const validId = (value: string) => /^[a-f0-9]{16}$/.test(value)
  if (
    !game ||
    v !== version ||
    !id ||
    !validId(id) ||
    parent === undefined ||
    parent === id ||
    (parent && !validId(parent)) ||
    !cut ||
    !/^\d$/.test(cut) ||
    (!parent && cut !== "0") ||
    actions === undefined ||
    tapes === undefined
  )
    throw new Error("Incompatible chronicle")
  let run: Journey = { ...fresh(game, id), parent, cut: Number(cut) }
  const commands = actions ? actions.split(".") : []
  if (commands.length > game.beats || run.cut > commands.length || run.cut >= game.beats)
    throw new Error("Invalid boundary")
  const echoes = tapes ? tapes.split(".") : []
  for (let i = 0; i <= commands.length; i++) {
    const next = echoes[0]
    if (next && next[0] === String(i)) {
      if (!/^[0-5][0-9a-e]{6}$/.test(next) || !parent || i > run.cut) throw new Error("Invalid tape")
      run = echoAtTip(
        run,
        Array.from(next.slice(1), (n) => parseInt(n, 16)),
      )
      echoes.shift()
    }
    if (i < commands.length) run = advance(run, commands[i]!)
  }
  if (encode(run) !== payload) throw new Error("Noncanonical history")
  return run
}

export function share(run: Journey, mode: Mode, cut: number) {
  const prefix = "#lab." + mode + "."
  if (mode === "challenge") return prefix + version + "~" + run.game.id
  const tip = run.frames.length - 1
  if (mode === "succession" && tip < run.game.beats) return prefix + encode(run)
  if (mode !== "fork" || cut >= tip) throw new Error("Select a historical beat")
  // A synthetic child holds the disclosed prefix and, when applicable, its new echo.
  const disclosed = fork(run, cut, run.id === "0000000000000000" ? "1111111111111111" : "0000000000000000")
  return prefix + encode(disclosed)
}

export function receive(games: Scenario[], code: string, id: string) {
  const match = /^#lab\.(challenge|succession|fork)\.(.+)$/.exec(code)
  if (!match || code.length > 420 || match[0] !== code) throw new Error("Invalid code")
  const payload = match[2]!
  if (match[1] === "challenge") {
    const game = games.find((g) => version + "~" + g.id === payload)
    if (!game) throw new Error("Unknown challenge")
    return fresh(game, id)
  }
  const run = restore(games, payload)
  if (match[1] === "fork") {
    if (!run.parent || run.cut !== run.frames.length - 1 || id === run.parent) throw new Error("Invalid fork")
    return { ...run, id }
  }
  return fork(run, run.frames.length - 1, id)
}
