import test from "node:test"
import assert from "node:assert/strict"
import { travel } from "../dist/travel.js"
import { advance, fresh, fork, options, encode, restore } from "../dist/chronicle.js"

function play(key, ids) {
  const game = travel.find((g) => g.id === key)
  const original = fresh(game, "1234567890abcdef")
  const before = structuredClone(original.frames)
  const run = ids.reduce(advance, original)
  assert.deepEqual(original.frames, before)
  assert.deepEqual(restore(travel, encode(run)).frames, run.frames)
  return run
}

test("the hinge swaps both departures simultaneously, with an independent one-beat park", () => {
  const run = play("hinge", ["-", "-", "back", "-", "-", "-"])
  assert.deepEqual(run.frames[2].state.sites, [6, 2, 4])
  assert.deepEqual(run.frames[3].state.delivered, [3, 0, 3])
  assert.deepEqual(run.frames[6].state.delivered, [3, 6, 3])
  assert.equal(run.game.outcome(run.frames[6].state).won, true)
  assert.deepEqual(play("hinge", ["park0", "-"]).frames[2].state.sites, [1, 2, 4])
  const limited = play("hinge", ["back", "back", "toggle"])
  assert.equal(limited.frames[2].state.hinge, 3)
  assert.deepEqual(
    options(limited).map((c) => c.id),
    ["-"],
  )
  assert.throws(() => advance(limited, "toggle"))
})

test("a receding echo allows departure, while a failed return records only the last dry landing", () => {
  const run = play("footpath", ["E", "E", "N", "E", "S", "E"])
  assert.equal(run.game.outcome(run.frames[6].state).won, true)
  const failed = play("footpath", ["E", "E", "N", "S", "-", "-"])
  assert.equal(failed.frames[4].state.rescues, 1)
  assert.equal(failed.frames[4].state.cell, 2)
  const alternate = fork(failed, 1, "2222222222222222")
  assert.deepEqual(alternate.frames[1].state.tape, [6, 7, 2, 2, 2, 2])
  assert.deepEqual(failed.frames[1].state.tape, [6, 7, 8, 9, 9, 9])
  assert.deepEqual(restore(travel, encode(alternate)).frames, alternate.frames)
  assert.equal(advance(alternate, "E").frames[2].state.cell, 7)
})

test("holding on water defers the echo once, skipping still requires a valid landing", () => {
  const hold = play("footpath", ["E", "E", "hold"])
  assert.equal(hold.frames[3].state.cell, 7)
  assert.throws(() => advance(hold, "hold"))
  const skip = advance(hold, "skip")
  assert.equal(skip.frames[4].state.cell, 6)
  assert.throws(() => advance(skip, "skip"))
  assert.throws(() => advance(play("footpath", []), "W"))
})

test("a mismatch consumes the beat, while reordering membranes halves replacement count", () => {
  const control = play("skin", Array(8).fill("-"))
  const bodies = control.frames[1].state.lives
  assert.deepEqual(
    bodies.map((b) => b.position),
    [1, 1],
  )
  assert.deepEqual(bodies[1].blocked, ["blue"])
  const winner = play("skin", ["swap1", "-", "-", "-", "swap2", "swap3", "-", "-"])
  for (const [run, total] of [
    [control, 6],
    [winner, 3],
  ]) {
    const state = run.frames[8].state
    assert.equal(run.game.outcome(state).won, run === winner)
    assert.equal(
      state.lives.reduce((sum, b) => sum + b.blocked.length, 0),
      total,
    )
  }
  const resting = play("skin", ["rest1"])
  assert.deepEqual(resting.frames[1].state.lives[1], resting.frames[0].state.lives[1])
  assert.deepEqual(
    play("skin", ["exchange"]).frames[1].state.lives.map((b) => b.position),
    [0, 1],
  )
})
