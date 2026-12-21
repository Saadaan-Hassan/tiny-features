import test from "node:test"
import assert from "node:assert/strict"
import { garden } from "../dist/garden.js"

const [noon, witnesses, orchard] = garden

function play(game, ids) {
  let state = game.initial()
  return ids.map((id, index) => {
    assert.ok(
      game.choices(state, index + 1).some((action) => action.id === id),
      id,
    )
    const before = structuredClone(state)
    const result = game.step(state, index + 1, id)
    assert.deepEqual(state, before)
    state = result.state
    return state
  })
}

test("Noon holds an open bloom, skips a bloom and respects moth priority", () => {
  function first(phases, action) {
    return noon.step({ ...noon.initial(), phases }, 1, action).state
  }
  const held = first([2, 0, 0], "AB")
  assert.deepEqual(held.phases, [2, 2, 1])
  assert.deepEqual(held.ticks, [0, 2, 1])
  assert.equal(held.visits, "A")
  assert.equal(first([0, 1, 3], "AB").visits, "-")
  assert.equal(first([1, 1, 0], "-").visits, "A")
  assert.equal(first([1, 1, 0], "R").visits, "B")
  const balanced = play(noon, ["-", "-", "AB", "CB", "CB", "-"])
  assert.deepEqual(
    balanced.map((state) => state.phases.join("")),
    ["210", "321", "302", "022", "102", "213"],
  )
  assert.equal(balanced.at(-1).visits, "ABCBCA")
  assert.deepEqual(play(noon, ["-", "-", "BA", "BC", "BA", "-"]).at(-1).fruit, [2, 2, 2])
  assert.equal(play(noon, Array(6).fill("-")).at(-1).visits, "ABC---")
})

test("Noon conserves ticks over 2,906 legal histories with two perfect solutions", () => {
  const vectors = new Set()
  let count = 0,
    won = 0,
    perfect = 0,
    bearing = 0
  function visit(state, beat) {
    if (beat > 6) {
      count++
      vectors.add(state.fruit.join(""))
      if (noon.outcome(state).won) won++
      if (state.fruit.every(Boolean)) bearing++
      if (state.fruit.every((n) => n === 2)) perfect++
      return
    }
    const choices = noon.choices(state, beat)
    assert.equal(choices.length, state.edits ? 6 : 1)
    for (const choice of choices) {
      const next = noon.step(state, beat, choice.id).state
      assert.equal(
        next.ticks.reduce((a, b) => a + b),
        3,
      )
      assert.equal(next.fruit.reduce((a, b) => a + b) + next.visits.split("-").length - 1, beat)
      visit(next, beat + 1)
    }
  }
  visit(noon.initial(), 1)
  assert.deepEqual([count, vectors.size, bearing, won, perfect], [2906, 39, 1372, 218, 2])
})

test("Witnesses cancels overlapping amber eyes and allows a stone to leave a socket", () => {
  assert.deepEqual(play(witnesses, ["R0"])[0].heights, [3, 1, 1])
  assert.deepEqual(play(witnesses, ["T0"])[0].heights, [1, 3, 3])
  const held = play(witnesses, ["-", "-", "-", "O0", "-", "-"])
  assert.deepEqual(held[2].heights, [4, 0, 4])
  assert.deepEqual(held[3].heights, [3, 0, 4])
  assert.deepEqual(held.at(-1).heights, [1, 0, 4])
  assert.equal(witnesses.outcome(held.at(-1)).won, false)
  const final = play(witnesses, ["O0", "-", "-", "-", "-", "-"]).at(-1)
  assert.equal(final.rings.filter((r) => r.beat === 6 && r.requested).length, 2)
  assert.equal(witnesses.outcome(final).won, true)
})

test("Orchard allows a two-leg crossing, blocks overlapping unfolds and respects nearest reach", () => {
  const route = play(orchard, ["F0", "UL3", "F2", "-", "-", "-"])
  assert.deepEqual(
    route.map((s) => s.glider),
    [0, 0, 2, 4, 4, 4],
  )
  assert.equal(orchard.outcome(route.at(-1)).won, true)
  assert.throws(() => orchard.step(orchard.initial(), 1, "UR3"))
  const caught = orchard.step({ ...orchard.initial(), cells: [3, 1, 1, 0, 0] }, 1, "-").state
  assert.equal(caught.glider, 1)
})

test("Every reachable orchard preserves its five material units", () => {
  let frontier = [orchard.initial()]
  for (let beat = 1; beat <= 6; beat++) {
    const next = new Map()
    for (const state of frontier)
      for (const { id } of orchard.choices(state, beat)) {
        const result = orchard.step(state, beat, id).state
        assert.equal(result.cells.length, 5)
        assert.equal(
          result.cells.reduce((sum, n) => sum + Math.abs(n), 0),
          5,
        )
        next.set(JSON.stringify(result), result)
      }
    frontier = [...next.values()]
  }
  assert.ok(frontier.some((state) => orchard.outcome(state).won))
})
