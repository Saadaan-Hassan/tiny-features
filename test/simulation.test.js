import test from "node:test"
import assert from "node:assert/strict"
import { resolvePhases } from "../dist/engine.js"
import { respond } from "../dist/laws.js"
import { initial } from "../dist/world.js"
import { step } from "../dist/step.js"
import { advance, branch, load, replay, save, start } from "../dist/timeline.js"

function play(route, line = start("original", 42)) {
  for (const direction of route) line = advance(line, direction)
  return line
}

test("last strand, burial, bypass and overflow are distinct", () => {
  const bare = respond(initial().beds.B, "grit", 3, "1/loom")
  assert.equal(bare.kind, "fray")
  assert.deepEqual(bare.after, { strands: 0, silted: false, cause: "1/loom" })
  const buried = respond(bare.after, "grit", 3, "2/loom")
  assert.equal(buried.kind, "burial")
  assert.deepEqual(respond(buried.after, "fibre", 3, "3/loom"), { kind: "bypass", after: buried.after })
  assert.equal(respond(initial().beds.B, "fibre", 1, "1/loom").kind, "overflow")
})

test("phase peers see the same snapshot, conflicts fail and inputs survive", () => {
  const state = { x: 1, y: 0 }
  const law = {
    id: "a", phase: "environment", version: 1, params: {}, reads: ["x"],
    writes: ["x"], effects: ["change"], interactsWith: [],
    resolve: frame => ({ patch: { x: frame.x + 1 }, effect: { kind: "change" }, causes: [] }),
  }
  const peer = { ...law, id: "b", writes: ["y"],
    resolve: frame => ({ patch: { y: frame.x }, effect: { kind: "change" }, causes: [] }) }
  const run = laws => resolvePhases(state, 1, laws)
  assert.deepEqual(run([peer, law]), run([law, peer]))
  assert.deepEqual(run([law, peer]).frame, { x: 2, y: 1 })
  assert.throws(() => run([law, law]), /Duplicate/)
  assert.throws(() => run([law, { ...law, id: "b" }]), /Conflicting/)
  assert.throws(() => run([{ ...law, writes: [] }]), /Undeclared write/)
  assert.throws(() => run([{ ...law, reads: [] }]), /Undeclared read/)
  assert.deepEqual(state, { x: 1, y: 0 })
})

test("four design routes and same-pulse decision order", () => {
  for (const [route, choices, B, H] of [
    ["BBBBBBBBBB", [null, "B"], 3, 0],
    ["BBBHBBBBBB", ["B", "B"], 3, "silt"],
    ["HHBBBBBBBB", ["H", "H"], 3, 2],
    ["BHHHHHHBBB", ["B", "H"], 3, 2],
  ]) {
    const { state } = replay(play(route))
    assert.deepEqual(state.crossings.map(c => c.shelter), choices)
    assert.equal(state.beds.B.strands, B)
    assert.equal(state.beds.H.silted ? "silt" : state.beds.H.strands, H)
    assert.throws(() => step(state), /finished/)
  }
  const { events } = replay(play("BBBBB"))
  assert.deepEqual(events.slice(-4).map(e => e.effect.kind), ["delivery", "fray", "choice", "departure"])
  assert.deepEqual(events.at(-2).causes, ["5/loom"])
  assert.deepEqual(events.at(-3).causes, ["5/drift", "4/loom"])
})

test("branch and resume retain the spent turn and isolate the parent", () => {
  const parent = play("BHHHHHHBBB")
  const original = save(parent)
  const child = branch(parent, 3, "child")
  assert.deepEqual(child.parent, { id: "original", pulse: 3 })
  assert.deepEqual(replay(child), replay(parent, 3))
  assert.equal(replay(child).state.reversals, 1)
  const changed = advance(load(save(child)), "B")
  assert.throws(() => advance(changed, "H"), /reversals/)
  assert.notDeepEqual(replay(changed), replay(parent, 4))
  assert.equal(save(parent), original)
  assert.throws(() => branch(child, 4, "future"))
})

test("malformed or incompatible saves and mistimed commands fail", () => {
  const line = play("BHHB")
  for (const mutate of [
    t => t.schema++, t => t.engine++, t => t.config.seed = -1,
    t => t.config.scenario = "other", t => t.config.rules[0].version++,
    t => t.config.rules[2].params.capacity++, t => t.cut = 11,
    t => t.actions[1].direction = "X", t => t.actions[1].pulse = 1,
    t => t.actions[1].pulse = 5, t => t.actions.shift(),
    t => t.actions.push({ pulse: 5, direction: "H" }), t => t.extra = 1,
  ]) {
    const bad = structuredClone(line)
    mutate(bad)
    assert.throws(() => load(JSON.stringify(bad)))
  }
  assert.throws(() => load(" ".repeat(4097)))
  assert.throws(() => step(initial(), { pulse: 2, direction: "H" }))
})

test("all legal paths reproduce state and linked events through save, rewind and continuation", () => {
  let legal = 0
  let successes = 0
  let near = 0
  for (let mask = 0; mask < 1024; mask++) {
    const route = Array.from({ length: 10 }, (_, i) => mask & (1 << i) ? "H" : "B")
    if (route.slice(1).filter((bank, i) => route[i] !== bank).length > 2) continue
    legal++
    const line = play(route)
    const expected = replay(line)
    assert.deepEqual(replay(load(save(line))), expected)
    const prefix = replay(line, 3)
    let state = structuredClone(prefix.state)
    const events = [...prefix.events]
    for (const direction of route.slice(3)) {
      const result = step(state, { pulse: state.pulse + 1, direction })
      state = result.state
      events.push(...result.events)
    }
    assert.deepEqual({ state, events }, expected)
    const ids = new Set()
    for (const event of events) {
      assert.ok(event.causes.every(id => ids.has(id)))
      assert.ok(!ids.has(event.id))
      ids.add(event.id)
    }
    if (state.objective === "success") successes++
    if (state.crossings.every(c => c.shelter === c.near) &&
        Object.values(state.beds).every(bed => bed.strands >= 2)) near++
  }
  assert.deepEqual([legal, successes, near], [92, 49, 1])
})
