import { balance } from "./balance.js"
import type { Action } from "./river.js"
import { advance, branch, start, version, type Timeline } from "./riverTimeline.js"

export type Mode = "challenge" | "succession" | "fork"

// One action per completed season. Fixed-width coordinates cover the 81 tiles.
function pack(action: Action): string {
  const tile = String(action.tile).padStart(2, "0")
  if (action.kind === "move") return "m" + String(action.from).padStart(2, "0") + tile
  return { signal: "s", farm: "f", forest: "t" }[action.kind] + tile
}

function unpack(token: string): Action {
  if (/^m[0-9]{4}$/.test(token)) {
    return { kind: "move", from: Number(token.slice(1, 3)), tile: Number(token.slice(3)) }
  }
  if (!/^[sft][0-9]{2}$/.test(token)) throw new Error("Invalid shared intervention")
  const kind = token[0] === "s" ? "signal" : token[0] === "f" ? "farm" : "forest"
  return { kind, tile: Number(token.slice(1)) }
}

export function encode(line: Timeline, mode: Mode, season: number): string {
  const fields = ["#tf", version, mode, String(line.seed)]
  if (mode === "challenge") return fields.join(".")

  const tip = line.turns.length
  if (!Number.isInteger(season) || season < 0 || season >= balance.seasons) {
    throw new Error("Choose a playable season")
  }
  const historical = mode === "fork" && season < tip
  const current = mode === "succession" && season === tip
  if (!historical && !current) {
    throw new Error("Invalid boundary for this sharing mode")
  }
  const prefix = line.turns.slice(0, season).map((turn) => pack(turn.action))
  return [...fields, line.id, String(season), ...prefix].join(".")
}

export function decode(
  fragment: string,
  id: string,
): {
  mode: Mode
  line: Timeline
  source: Timeline | null
} {
  if (typeof fragment !== "string" || fragment.length > 256) throw new Error("Invalid share size")
  const [tag, revision, mode, seedText, ...payload] = fragment.split(".")
  if (tag !== "#tf" || revision !== version) throw new Error("Unsupported share version")
  if (!seedText || !/^(0|[1-9][0-9]{0,9})$/.test(seedText)) throw new Error("Invalid shared seed")
  const seed = Number(seedText)

  if (mode === "challenge") {
    if (payload.length) throw new Error("Unexpected challenge history")
    return { mode, line: start(id, seed), source: null }
  }
  if (mode !== "succession" && mode !== "fork") throw new Error("Unknown sharing mode")
  const [sourceId, cut, ...tokens] = payload
  if (!sourceId || sourceId === id || cut !== String(tokens.length) || tokens.length >= balance.seasons) {
    throw new Error("Invalid shared timeline")
  }

  // Rebuild only the disclosed prefix. Each advance validates the action against
  // the preceding snapshot and regenerates the event log with trusted laws.
  let source = start(sourceId, seed)
  for (const token of tokens) source = advance(source, unpack(token))
  return { mode, line: branch(source, tokens.length, id), source }
}
