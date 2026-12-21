export const phases = ["intervention", "environment", "resources", "behaviour", "consequences"] as const

export type Evidence<E> = Readonly<{
  id: string
  pulse: number
  law: string
  version: number
  effect: E
  causes: readonly string[]
}>

type Effect = { readonly kind: string }

export interface Law<S, E extends Effect, Id extends string> {
  readonly id: Id
  readonly version: number
  readonly phase: typeof phases[number]
  readonly reads: readonly (keyof S)[]
  readonly writes: readonly (keyof S)[]
  readonly params: Readonly<Record<string, number>>
  readonly effects: readonly E["kind"][]
  readonly interactsWith: readonly Id[]
  resolve(snapshot: Readonly<S>, eventId: string): {
    patch: Partial<S>
    effect: E
    causes: readonly string[]
  } | null
}

// Every value in a frame is plain JSON. Freeze shared children before any law runs.
function freeze(value: unknown): void {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freeze(child)
    Object.freeze(value)
  }
}

export function resolvePhases<S extends object, E extends Effect, Id extends string>(
  input: S, pulse: number, laws: readonly Law<S, E, Id>[],
) {
  let frame = structuredClone(input)
  const events: Evidence<E>[] = []
  const ordered = [...laws].sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  const ids = new Set(ordered.map(law => law.id))
  if (ids.size !== laws.length) throw new Error("Duplicate law")
  for (const law of ordered) {
    if (law.interactsWith.some(id => !ids.has(id))) throw new Error("Missing law")
  }

  for (const phase of phases) {
    freeze(frame)
    const pending: Partial<S> = {}
    for (const law of ordered) {
      if (law.phase !== phase) continue
      const id = pulse + "/" + law.id
      const snapshot = new Proxy(frame, {
        get(target, key) {
          if (!law.reads.includes(key as keyof S)) throw new Error("Undeclared read by " + law.id)
          return Reflect.get(target, key)
        },
      })
      const result = law.resolve(snapshot, id)
      if (!result) continue
      for (const key of Object.keys(result.patch) as (keyof S)[]) {
        if (!law.writes.includes(key)) throw new Error("Undeclared write by " + law.id)
        if (Object.hasOwn(pending, key)) throw new Error("Conflicting writes to " + String(key))
        pending[key] = result.patch[key]
      }
      if (!law.effects.includes(result.effect.kind)) throw new Error("Undeclared effect")
      events.push({ id, pulse, law: law.id, version: law.version,
        effect: result.effect, causes: result.causes })
    }
    frame = { ...frame, ...pending }
  }
  freeze(events)
  return { frame, events }
}
