import type { Evidence } from "./engine.js"

export type Bank = "B" | "H"
export type Packet = "fibre" | "grit"
export type Action = Readonly<{ pulse: number, direction: Bank }>
export type Bed = Readonly<{ strands: number, silted: boolean, cause: string | null }>
export type Crossing = Readonly<{ near: Bank, shelter: Bank | null }>
export type World = Readonly<{
  schema: 1
  scenario: string
  seed: number
  pulse: number
  direction: Bank
  directionCause: string | null
  reversals: number
  beds: Readonly<Record<Bank, Bed>>
  crossings: readonly Crossing[]
  objective: "running" | "success" | "partial" | "missed"
}>

export type Delivery = { bank: Bank, packet: Packet }
export type Change = "growth" | "overflow" | "fray" | "burial" | "bypass"
export type Effect =
  | { kind: "current", direction: Bank }
  | ({ kind: "delivery" } & Delivery)
  | { kind: Change, bank: Bank, before: Bed, after: Bed }
  | ({ kind: "choice" | "departure" } & Crossing)

export type Frame = Pick<World, "direction" | "directionCause" | "reversals" | "beds" | "crossings"> & {
  opening: boolean
  action: Action | null
  packet: Packet
  near: Bank | null
  delivery: (Delivery & { cause: string }) | null
  choice: (Crossing & { cause: string }) | null
}
export type Event = Evidence<Effect>

export const basin = {
  revision: "two-arrivals@1",
  schedule: ["fibre", "fibre", "fibre", "grit", "grit", "fibre", "fibre", "grit", "fibre", "fibre"],
  arrivals: { 5: "B", 8: "H" } as Readonly<Partial<Record<number, Bank>>>,
  initial: { B: 1, H: 0 },
  reversals: 2,
} as const

export function initial(seed = 0): World {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw new Error("Invalid seed")
  const bed = (bank: Bank): Bed => ({ strands: basin.initial[bank], silted: false, cause: null })
  return {
    schema: 1, scenario: basin.revision, seed, pulse: 0, direction: "B",
    directionCause: null, reversals: basin.reversals, beds: { B: bed("B"), H: bed("H") },
    crossings: [], objective: "running",
  }
}
