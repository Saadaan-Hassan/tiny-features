import type { Law } from "./engine.js"
import type { Bed, Change, Effect, Frame, Packet } from "./world.js"

type LawId = "seam" | "drift" | "loom" | "sailback" | "passage"
type BasinLaw = Law<Frame, Effect, LawId>

function links(...ids: (string | null)[]) {
  return ids.filter(id => id !== null)
}

export function respond(bed: Bed, packet: Packet, capacity: number, cause: string):
  { kind: Change, after: Bed } {
  if (bed.silted) return { kind: "bypass", after: bed }
  if (packet === "fibre") {
    if (bed.strands >= capacity) return { kind: "overflow", after: bed }
    return { kind: "growth", after: { ...bed, strands: bed.strands + 1, cause } }
  }
  if (bed.strands === 0) return { kind: "burial", after: { ...bed, silted: true, cause } }
  return { kind: "fray", after: { ...bed, strands: bed.strands - 1, cause } }
}

export function basinLaws(capacity: number, threshold: number): readonly BasinLaw[] {
  if (!Number.isSafeInteger(capacity) || !Number.isSafeInteger(threshold) ||
      threshold < 1 || capacity < threshold) throw new Error("Invalid loom parameters")
  return [
    {
      id: "seam", version: 1, phase: "intervention", params: {},
      reads: ["action", "opening", "direction", "reversals"],
      writes: ["direction", "directionCause", "reversals"],
      effects: ["current"], interactsWith: ["drift"],
      resolve({ action, opening, direction, reversals }, id) {
        const next = action?.direction ?? direction
        if (!opening && next === direction) return null
        if (!opening && !reversals) throw new Error("No reversals remaining")
        return {
          patch: { direction: next, directionCause: id, reversals: opening ? reversals : reversals - 1 },
          effect: { kind: "current", direction: next }, causes: [],
        }
      },
    },
    {
      id: "drift", version: 1, phase: "environment", params: {},
      reads: ["direction", "directionCause", "packet"], writes: ["delivery"],
      effects: ["delivery"], interactsWith: ["seam", "loom"],
      resolve({ direction, directionCause, packet }, id) {
        const delivery = { bank: direction, packet }
        return {
          patch: { delivery: { ...delivery, cause: id } },
          effect: { kind: "delivery", ...delivery }, causes: links(directionCause),
        }
      },
    },
    {
      id: "loom", version: 1, phase: "resources", params: { capacity },
      reads: ["delivery", "beds"], writes: ["beds"],
      effects: ["growth", "overflow", "fray", "burial", "bypass"],
      interactsWith: ["drift", "sailback"],
      resolve({ delivery, beds }, id) {
        if (!delivery) throw new Error("Missing delivery")
        const { bank, packet, cause } = delivery
        const before = beds[bank]
        const { kind, after } = respond(before, packet, capacity, id)
        return {
          patch: { beds: { ...beds, [bank]: after } },
          effect: { kind, bank, before, after }, causes: links(cause, before.cause),
        }
      },
    },
    {
      id: "sailback", version: 1, phase: "behaviour", params: { threshold },
      reads: ["near", "beds"], writes: ["choice"],
      effects: ["choice"], interactsWith: ["loom", "passage"],
      resolve({ near, beds }, id) {
        if (!near) return null
        const far = near === "B" ? "H" : "B"
        const local = beds[near].strands >= threshold
        const shelter = local ? near : beds[far].strands >= threshold ? far : null
        return {
          patch: { choice: { near, shelter, cause: id } },
          effect: { kind: "choice", near, shelter },
          causes: links(beds[near].cause, local ? null : beds[far].cause),
        }
      },
    },
    {
      id: "passage", version: 1, phase: "consequences", params: {},
      reads: ["choice", "crossings"], writes: ["crossings"],
      effects: ["departure"], interactsWith: ["sailback"],
      resolve({ choice, crossings }) {
        if (!choice) return null
        const { cause, ...crossing } = choice
        return {
          patch: { crossings: [...crossings, crossing] },
          effect: { kind: "departure", ...crossing }, causes: [cause],
        }
      },
    },
  ]
}
