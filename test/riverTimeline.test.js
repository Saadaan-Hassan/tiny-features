import test from "node:test"
import assert from "node:assert/strict"
import { initial, resolveSeason } from "../dist/river.js"
import { advance, at, branch, restore, serialize, start } from "../dist/riverTimeline.js"
import { decode, encode } from "../dist/share.js"

const seed = 0xffffffff
const route = [
  { kind: "farm", tile: 55 },
  { kind: "move", from: 43, tile: 6 },
  { kind: "signal", tile: 44 },
  { kind: "forest", tile: 29 },
  { kind: "forest", tile: 32 },
  { kind: "farm", tile: 31 },
]
const farming = [55, 38, 39, 40, 41, 42].map((tile) => ({ kind: "farm", tile }))

test("every completed season and its causes reconstruct through engine replay", () => {
  const original = route.reduce(advance, start("original", seed))
  const replay = restore(serialize(original))
  assert.deepEqual(replay, original)
  let snapshot = initial(seed)
  assert.deepEqual(at(replay, 0), snapshot)
  for (const [index, action] of route.entries()) {
    const { state, events } = resolveSeason(snapshot, action)
    assert.deepEqual(at(replay, index + 1), state)
    assert.deepEqual(replay.turns[index].action, action)
    assert.deepEqual(replay.turns[index].events, events)
    assert.deepEqual(replay.turns[index].state, state)
    snapshot = state
  }
  assert.deepEqual(replay.state, snapshot)
  assert.throws(() => advance(original, { kind: "forest", tile: 0 }))
})

test("forks keep the exact prefix, versions and direct ancestry without altering the original", () => {
  const original = route.reduce(advance, start("root", seed))
  const before = structuredClone(original)
  const fork = branch(original, 1, "alternative")
  assert.deepEqual(fork.parent, { id: "root", season: 1 })
  assert.deepEqual(fork.turns, original.turns.slice(0, 1))
  assert.deepEqual(fork.state, at(original, 1))
  for (const key of ["seed", "revision", "engine", "rules"]) {
    assert.ok(fork[key] !== undefined)
    assert.deepEqual(fork[key], original[key])
  }
  const alternative = farming.slice(1).reduce(advance, fork)
  assert.notDeepEqual(alternative.state.river, original.state.river)
  assert.notEqual(alternative.state.wellbeing, original.state.wellbeing)
  assert.deepEqual(restore(serialize(alternative)), alternative)
  const child = branch(alternative, 3, "child")
  assert.deepEqual(child.parent, { id: "alternative", season: 3 })
  assert.deepEqual(restore(serialize(child)), child)
  assert.deepEqual(branch(original, 0, "fresh").state, initial(seed))
  assert.deepEqual(original, before)
  assert.throws(() => branch(original, 2, original.id))
  for (const cut of [-1, 1.1, "1", 7]) {
    assert.throws(() => at(original, cut))
    assert.throws(() => branch(original, cut, "invalid"))
  }
})

test("a challenge reveals only the same starting world, independent of the sender's path", () => {
  for (const value of [0, seed]) {
    const original = route.reduce(advance, start("sender", value))
    const link = encode(original, "challenge", 0)
    assert.equal(link, encode(start("unrelated", value), "challenge", 0))
    const { mode, source, line } = decode(link, "recipient")
    assert.equal(mode, "challenge")
    assert.equal(source, null)
    assert.deepEqual(line, start("recipient", value))
    assert.deepEqual(route.reduce(advance, line).turns, original.turns)
  }
})

test("succession resumes the current world and two recipients can finish independently", () => {
  const source = advance(start("sender", seed), route[0])
  const before = structuredClone(source)
  const link = encode(source, "succession", 1)
  const a = decode(link, "alice")
  const b = decode(link, "bob")
  assert.equal(a.mode, "succession")
  assert.deepEqual(a.source, source)
  assert.deepEqual(a.line.parent, { id: source.id, season: 1 })
  assert.deepEqual(a.line.turns, b.line.turns)
  const first = route.slice(1).reduce(advance, a.line)
  const second = farming.slice(1).reduce(advance, b.line)
  assert.notDeepEqual(first.state, second.state)
  assert.deepEqual(restore(serialize(first)), first)
  assert.deepEqual(restore(serialize(second)), second)
  assert.deepEqual(source, before)
  assert.deepEqual(a.source, before)
  assert.deepEqual(b.source, before)
  assert.throws(() => encode(first, "succession", 6))
})

test("a shared fork excludes all future actions and replays all intervention kinds at the cut", () => {
  const original = route.reduce(advance, start("origin", seed))
  const link = encode(original, "fork", 4)
  const other = advance(route.slice(0, 4).reduce(advance, start("origin", seed)), { kind: "farm", tile: 31 })
  assert.equal(link, encode(other, "fork", 4))
  const { mode, source, line } = decode(link, "receiver")
  assert.equal(mode, "fork")
  assert.deepEqual(source.turns, original.turns.slice(0, 4))
  assert.deepEqual(line.parent, { id: original.id, season: 4 })
  assert.deepEqual(line.state, at(original, 4))
  assert.deepEqual(route.slice(4).reduce(advance, line).turns, original.turns)
  assert.deepEqual(decode(encode(original, "fork", 0), "fresh").line.state, initial(seed))
  assert.throws(() => encode(original, "succession", 4))
  assert.throws(() => encode(original, "fork", 6))
  assert.throws(() => decode(link, original.id))
})

test("saves reject forged state, malformed metadata and illegal actions", () => {
  const save = JSON.parse(serialize(advance(start("sender", seed), route[0])))
  for (const override of [
    { version: "unknown" },
    { id: "../x" },
    { seed: "42" },
    { seed: -1 },
    { seed: 2 ** 32 },
    { parent: { id: save.id, season: 1 } },
    { parent: { id: "root", season: 2 } },
    { state: { food: 100 } },
    { actions: null },
    { actions: [null] },
    { actions: [...route, route[0]] },
    { actions: [route[0], route[0]] },
    { actions: [{ ...route[0], script: "external" }] },
    { actions: [{ kind: "move", tile: 6 }] },
    { actions: [{ kind: "farm", tile: "55" }] },
  ])
    assert.throws(() => restore(JSON.stringify({ ...save, ...override })))
})

test("import rejects unknown modes, impossible action histories and oversized fragments", () => {
  const valid = encode(advance(start("sender", seed), route[0]), "succession", 1)
  assert.ok(valid.startsWith("#"))
  assert.ok(valid.endsWith(".sender.1.f55"))
  const prefix = valid.slice(0, -".sender.1.f55".length)
  for (const fragment of [
    "",
    "#",
    "#tf.unknown.succession.42.sender.1.f55",
    "#".repeat(300),
    valid.replace("succession", "unrecognized"),
    valid.replace("succession", "challenge"),
    prefix + ".sender.6.f55.m4306.s44.t29.t32.f31",
    prefix + ".sender.2.f55",
    prefix + ".sender.1.f55.extra",
    prefix + ".sender.1.f81",
    prefix + ".sender.1.m200",
    prefix + ".sender.1.s53",
    prefix + ".sender.1.z42",
    prefix + ".sender.2.f55.t55",
    prefix + ".sender.1.m5506",
    prefix + ".sender.1.f30",
    prefix + ".<script>.1.f55",
    valid.replace(String(seed), "4294967296"),
    valid.replace(String(seed), "-1"),
    valid.replace(String(seed), "4.5"),
  ])
    assert.throws(() => decode(fragment, "receiver"), fragment)
})
