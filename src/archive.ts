import { advance, branch, restore, serialize, start, type Timeline } from "./riverTimeline.js"
import { decode } from "./share.js"
import type { Action } from "./river.js"

const prefix = "tiny-futures.river.line."
const active = "tiny-futures.river.active"
export const lines = new Map<string, Timeline>()
export let storageMessage = "Saved in this browser. Clearing site data removes local timelines."

// IDs label histories only. The simulation never reads them.
function newId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("")
}

function read(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    storageMessage = "Storage unavailable. Timelines last only in this tab."
    return null
  }
}

function save(line: Timeline, focus = true) {
  const previous = lines.get(line.id)
  lines.set(line.id, line)
  try {
    const key = prefix + line.id
    const stored = read(key)
    if (stored && stored !== serialize(line) && (!previous || stored !== serialize(previous))) {
      throw new Error("Conflicting timeline")
    }
    localStorage.setItem(key, serialize(line))
    if (focus) localStorage.setItem(active, line.id)
  } catch {
    storageMessage = "Could not save changes in this browser. Keep this tab open."
  }
  return line
}

export function resume() {
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(prefix)) continue
      try {
        const line = restore(read(key) ?? "")
        if (key !== prefix + line.id) throw new Error("Timeline ID mismatch")
        lines.set(line.id, line)
      } catch {
        storageMessage = "Skipped incompatible or damaged browser histories."
      }
    }
  } catch {
    storageMessage = "Storage unavailable. Timelines last only in this tab."
  }
  return lines.get(read(active) ?? "") ?? start(newId())
}

export function restart(line: Timeline) {
  if (line.turns.length) save(line, false)
  return save(start(newId(), line.seed))
}

export function commit(line: Timeline, action: Action) {
  const stored = read(prefix + line.id)
  // A different tab may have already continued the same save.
  if (stored && stored !== serialize(line)) line = branch(line, line.turns.length, newId())
  return save(advance(line, action))
}

export function fork(line: Timeline, season: number) {
  const child = branch(line, season, newId())
  save(line, false)
  return save(child)
}

export function receive(fragment: string) {
  const { source, line, mode } = decode(fragment, newId())
  if (source) {
    const existing = lines.get(source.id)
    if (existing) {
      const shared = Math.min(existing.turns.length, source.turns.length)
      const common = (item: Timeline) =>
        item.turns
          .slice(0, shared)
          .map(({ action }) => [action.kind, action.tile, action.kind === "move" ? action.from : null])
      if (
        existing.seed !== source.seed ||
        JSON.stringify(common(existing)) !== JSON.stringify(common(source))
      ) {
        throw new Error("Conflicting history")
      }
    } else save(source, false)
  }
  return { line: save(line), mode }
}

export function openLine(line: Timeline) {
  return save(line)
}
