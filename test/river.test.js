import test from "node:test"
import assert from "node:assert/strict"
import { initial, path, resolveSeason, step, storm, valid } from "../dist/river.js"

test("the river follows the tower one row per column from a fixed western source", () => {
  const world = initial()
  assert.equal(world.season, 0)
  assert.equal(world.homes.length, 3)
  assert.equal(world.population, 12)
  assert.equal(world.farms.length, 2)
  assert.deepEqual(world.river, path(world.signal))
  for (let row = 0; row < 9; row++) {
    const river = path(row * 9 + 8)
    assert.equal(river.length, 9)
    assert.equal(river[0], world.river[0])
    for (let column = 1; column < river.length; column++) {
      const previous = river[column - 1]
      assert.equal(river[column], previous + Math.sign(row - previous))
    }
    assert.equal(river[8], row)
  }
})

test("illegal interventions leave the village and season intact", () => {
  const world = initial()
  const before = structuredClone(world)
  const invalid = [
    { kind: "farm", tile: -1 },
    { kind: "forest", tile: 81 },
    { kind: "farm", tile: 1.5 },
    { kind: "forest", tile: world.farms[0] },
    { kind: "farm", tile: world.homes[0] },
    { kind: "farm", tile: world.river[0] * 9 },
    { kind: "move", from: world.farms[0], tile: 1 },
    { kind: "move", from: world.homes[0], tile: world.homes[1] },
    { kind: "signal", tile: world.signal },
    { kind: "signal", tile: world.signal - 1 },
    { kind: "signal", tile: world.signal < 40 ? 80 : 8 },
  ]
  for (const action of invalid) {
    assert.equal(valid(world, action), false, JSON.stringify(action))
    assert.throws(() => step(world, action))
  }
  assert.deepEqual(world, before)
})

test("irrigation boosts harvest but the redirected river displaces a household", () => {
  const world = initial()
  const irrigated = step(world, { kind: "signal", tile: 44 })
  const crossed = step(world, { kind: "signal", tile: 35 })
  const relocated = step(world, { kind: "move", from: 43, tile: 6 })
  assert.deepEqual(irrigated.irrigated, world.farms)
  assert.deepEqual(irrigated.displaced, [43])
  assert.ok(irrigated.harvest > relocated.harvest)
  assert.equal(crossed.harvest, 0)
  assert.ok(relocated.homes.includes(6))
  assert.ok(!relocated.homes.includes(43))
  assert.equal(relocated.food, world.food + relocated.harvest - relocated.consumed)
  assert.deepEqual(world, initial())
})

test("forests protect orthogonal neighbours during storms, diagonal planting leaves homes exposed", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].filter(storm), [2, 5])
  const first = step(initial(), { kind: "farm", tile: 38 })
  const sheltered = step(first, { kind: "forest", tile: 58 })
  const exposed = step(first, { kind: "forest", tile: 67 })
  assert.ok(sheltered.protectedTiles.includes(59))
  assert.ok(!sheltered.flooded.includes(59))
  assert.ok(!sheltered.displaced.includes(59))
  assert.ok(sheltered.displaced.includes(43))
  assert.ok(exposed.flooded.includes(59))
  assert.ok(exposed.displaced.includes(59))
  assert.ok(sheltered.harvest < first.harvest)
})

test("a full six-season history replays across JSON snapshots and stops at the boundary", () => {
  const actions = [
    { kind: "farm", tile: 38 },
    { kind: "forest", tile: 39 },
    { kind: "move", from: 43, tile: 6 },
    { kind: "signal", tile: 44 },
    { kind: "forest", tile: 32 },
    { kind: "farm", tile: 31 },
  ]
  const snapshots = [initial(42)]
  for (const action of actions) {
    const previous = snapshots.at(-1)
    assert.ok(valid(previous, action))
    const next = step(previous, action)
    assert.equal(next.season, previous.season + 1)
    snapshots.push(next)
  }
  let replay = initial(42)
  for (const action of JSON.parse(JSON.stringify(actions))) {
    replay = step(JSON.parse(JSON.stringify(replay)), action)
    assert.deepEqual(replay, snapshots[replay.season])
  }
  assert.equal(replay.season, 6)
  assert.deepEqual(initial(42), snapshots[0])
  const extra = { kind: "forest", tile: 58 }
  assert.equal(valid(replay, extra), false)
  assert.throws(() => step(replay, extra))
})

test("repeated displacement links the prior season to departure even with ample food", () => {
  const first = resolveSeason(initial(), { kind: "signal", tile: 44 })
  const second = resolveSeason(first.state, { kind: "forest", tile: 32 })
  assert.equal(second.state.shortage, 0)
  assert.ok(second.state.population < first.state.population)
  const departure = second.events.find(event => event.effect.kind === "welfare")
  assert.ok(departure.causes.includes("1/households"))
  assert.ok(departure.causes.includes("2/households"))
})

test("mixed planting preserves residents and improves safety over farm expansion alone", () => {
  const farm = tile => ({ kind: "farm", tile })
  const forest = tile => ({ kind: "forest", tile })
  const mixed = [farm(55), forest(42), forest(58), farm(40), forest(41), forest(39)]
  const farming = [55, 38, 39, 40, 41, 42].map(farm)
  const forestry = [42, 58, 41, 39, 56, 57].map(forest)
  const village = initial()
  const balanced = mixed.reduce(step, village)
  const abundant = farming.reduce(step, village)
  const hungry = forestry.reduce(step, village)
  assert.equal(balanced.population, village.population)
  assert.ok(balanced.wellbeing > abundant.wellbeing)
  assert.ok(abundant.harvest > balanced.harvest)
  assert.ok(hungry.shortage > 0)
  assert.ok(hungry.population < balanced.population)
  assert.ok(hungry.wellbeing < balanced.wellbeing)
})
