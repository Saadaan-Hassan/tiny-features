import test from "node:test"
import assert from "node:assert/strict"
import { social, departureLibrary } from "../dist/social.js"

const [map, parliament, crown] = social

function run(law, route) {
  let state = law.initial()
  const turns = []
  for (const [index, id] of route.split(" ").entries()) {
    const beat = index + 1
    assert.ok(
      law.choices(state, beat).some((action) => action.id === id),
      id,
    )
    const snapshot = structuredClone(state)
    const resolved = law.step(state, beat, id)
    assert.deepEqual(state, snapshot)
    assert.deepEqual(resolved, law.step(JSON.parse(JSON.stringify(snapshot)), beat, id))
    turns.push(resolved.state)
    state = resolved.state
  }
  return turns
}

test("charts reserve once per beat, including when travellers change destinations", () => {
  const route = run(map, "- - swap cBC - -")
  assert.equal(route[1].pending, "CB")
  assert.equal(route[2].pending, "CB")
  assert.equal(route[2].expired, 1)
  assert.equal(route[3].pending, "BC")
  assert.equal(route[3].owners.BC, "B")
  assert.deepEqual(route[3].arrivals, ["AB", "CB"])
  assert.deepEqual(
    map.choices(route[3], 5).map((c) => c.id),
    ["-"],
  )
  assert.deepEqual(route[5].arrivals, ["AB", "CB", "BC", "CB", "BA"])
  assert.ok(map.outcome(route[5]).won)
  assert.equal(run(map, "- - - - - -").at(-1).arrivals.length, 4)
})

test("a sealed port keeps the original chart, and a displaced queue expires at closing", () => {
  const fixture = departureLibrary(["AB", "AB", "CA", "BC", "CB", "BA"])
  const turns = run(fixture, "sAB - - - - sAB")
  assert.equal(turns[0].owners.AB, "A")
  assert.equal(turns[1].pending, "AB")
  assert.equal(turns[1].owners.AB, "B")
  assert.equal(turns[2].expired, 1)
  assert.equal(turns[5].pending, null)
  assert.equal(turns[5].expired + turns[5].arrivals.length, 6)
})

test("census uses simultaneous votes and each departure contributes for one beat", () => {
  const turns = run(parliament, "c2 c2 - - - -")
  assert.deepEqual(turns[0].echoes, [1, 0, 0, 3, 0])
  assert.deepEqual(turns[1].echoes, [0, 0, 0, 0, 0])
  assert.deepEqual(turns[5].population, [0, 1, 1, 0, 8])
  assert.deepEqual(turns[5].census, [3, 3, 3])
  assert.ok(parliament.outcome(turns[5]).won)
  assert.deepEqual(run(parliament, "- - - - - -").at(-1).census, [2, 2, 2])
})

test("movement ties, silenced echoes and closed links affect only the active vote", () => {
  const state = { ...parliament.initial(), population: [1, 2, 1, 4, 2] }
  assert.equal(parliament.step(state, 1, "-").state.movements[0], 1)
  assert.equal(parliament.step(state, 1, "reverse").state.movements[0], 4)
  state.echoes = [2, 0, 0, 0, 0]
  assert.equal(parliament.step(state, 1, "-").state.movements[0], 0)
  assert.equal(parliament.step(state, 1, "s0").state.movements[0], 1)
  assert.equal(parliament.step(state, 1, "c0").state.movements[1], 1)
})

test("a crown's longest-camping claimant takes priority and ownership changes at dawn", () => {
  const state = crown.initial()
  const first = crown.step(state, 1, "-").state
  assert.deepEqual(first.owners, [2, 1, 1, 1])
  assert.deepEqual(first.streaks, [0, 0, 1])
  const reversal = crown.step({ ...state, streaks: [0, 0, 1] }, 1, "-").state
  assert.equal(reversal.owners[0], 3)
  assert.deepEqual(reversal.streaks, [0, 1, 0])
  const excluded = crown.step({ ...state, owners: [1, 1, 1, 1] }, 1, "cB").state
  assert.equal(excluded.streaks[0], 1)
  assert.equal(excluded.owners[1], 1)
  assert.equal(crown.step(state, 1, "r2").state.locations[1], 2)
})

test("ferrying the third family opens a dry route for all eighteen stays", () => {
  const solved = run(crown, "f3B - - - - -").at(-1)
  assert.ok(crown.outcome(solved).won)
  assert.equal(solved.outdoor, 0)
  assert.equal(new Set(solved.owners).size, 3)
  assert.equal(run(crown, "- - - - - -").at(-1).outdoor, 2)
})
