import test from "node:test"
import assert from "node:assert/strict"
import { advance, encode, fork, fresh, options, receive, restore, share } from "../dist/chronicle.js"
import { meadow } from "../dist/meadow.js"
import { garden } from "../dist/garden.js"
import { social } from "../dist/social.js"
import { travel } from "../dist/travel.js"

const scenarios = [meadow, ...garden, ...social, ...travel]
const routes = {
  meadow: "- W - - - S - -",
  noon: "- - AB CB CB -",
  witnesses: "O0 - - - - -",
  orchard: "F0 UL3 F2 - - -",
  map: "- - swap cBC - -",
  parliament: "c2 c2 - - - -",
  crown: "f3B - - - - -",
  hinge: "- - back - - -",
  footpath: "E E N E S E",
  skin: "swap1 - - - swap2 swap3 - -",
}
const root = "0123456789abcdef",
  child = "123456789abcdef0",
  guest = "23456789abcdef01"

test("every world rewards an intervention, supports replay and shares only committed decisions", () => {
  assert.equal(new Set(scenarios.map((g) => g.id)).size, 10)
  for (const game of scenarios) {
    const start = fresh(game, root)
    const commands = routes[game.id].split(" ")
    const waits = Array(game.beats).fill("-").reduce(advance, start)
    assert.equal(game.outcome(waits.frames.at(-1).state).won, false, game.id)
    const win = commands.reduce(advance, start)
    assert.equal(game.outcome(win.frames.at(-1).state).won, true, game.id)
    assert.deepEqual(options(win), [])
    assert.throws(() => advance(win, "-"))
    const saved = encode(win)
    assert.deepEqual(restore(scenarios, saved).frames, win.frames)
    assert.throws(() => share(win, "succession", game.beats))
    assert.deepEqual(receive(scenarios, share(win, "challenge", 0), guest).frames, start.frames)
    for (let cut = 0; cut < game.beats; cut++) {
      const partial = commands.slice(0, cut).reduce(advance, start)
      const continued = receive(scenarios, share(partial, "succession", cut), guest)
      assert.deepEqual(commands.slice(cut).reduce(advance, continued).frames, win.frames)
      const alternative = fork(win, cut, child)
      const shared = receive(scenarios, share(win, "fork", cut), guest)
      assert.deepEqual(shared.frames, alternative.frames)
      assert.equal(shared.parent, root)
      assert.equal(shared.cut, cut)
      assert.equal(shared.frames.length, cut + 1)
      assert.deepEqual(restore(scenarios, encode(shared)).frames, shared.frames)
      for (const choice of options(shared)) {
        const a = advance(shared, choice.id)
        assert.deepEqual(a.frames, advance(alternative, choice.id).frames)
        assert.deepEqual(a.frames.at(-1).events[1].causes, [cut + 1 + "/choice"])
      }
    }
    assert.equal(encode(win), saved)
  }
})

test("all meadow histories conserve seeds and the sixth-beat exchange has a delayed effect", () => {
  const counts = new Set()
  let complete = 0,
    won = 0
  function visit(s, beat) {
    assert.equal(
      s.ponds.reduce((a, b) => a + b),
      beat - 1,
    )
    if (beat === 9) {
      complete++
      if (meadow.outcome(s).won) won++
      counts.add(s.ponds.join(""))
      return
    }
    for (const choice of meadow.choices(s, beat)) visit(meadow.step(s, beat, choice.id).state, beat + 1)
  }
  visit(meadow.initial(), 1)
  assert.deepEqual([complete, counts.size, won], [1789, 36, 31])
  const line = routes.meadow.split(" ").reduce(advance, fresh(meadow, root))
  const before = fork(line, 5, child)
  const alternate = ["-", "-", "-"].reduce(advance, before)
  assert.deepEqual(line.frames[6].state.ponds, alternate.frames[6].state.ponds)
  assert.equal(line.frames[7].state.landing, 1)
  assert.equal(alternate.frames[7].state.landing, 0)
})

test("nested footpath branches keep their own tape after save and import", () => {
  const game = scenarios.find((g) => g.id === "footpath")
  const original = routes.footpath.split(" ").reduce(advance, fresh(game, root))
  const first = ["E", "N", "S", "-", "-"].reduce(advance, fork(original, 1, child))
  const second = fork(first, 3, guest)
  assert.equal(second.echoes.length, 2)
  assert.deepEqual(restore(scenarios, encode(second)).frames, second.frames)
  assert.deepEqual(second.frames[3].state.tape, [6, 7, 2, 2, 2, 2])
  assert.deepEqual(original.frames[3].state.tape, [6, 7, 8, 9, 9, 9])
  assert.throws(() => restore(scenarios, encode(second).replace("3672222", "3eeeeee")))
})

test("tampered commands, versions, echo data, modes and history lengths fail closed", () => {
  const run = advance(fresh(meadow, root), "W")
  const valid = share(run, "succession", 1)
  for (const code of [
    valid + ".",
    valid + "0000000",
    valid.replace("~W~", "~eval~"),
    valid.replace("1~", "2~"),
    valid.replace("succession", "fork"),
    valid.replace("meadow", "unregistered"),
    valid.replace("~W~", "~W.W.W.W~"),
    valid.replace(root, "<script>"),
    valid.replace(root, guest),
    valid + "a".repeat(500),
  ]) {
    assert.throws(() => receive(scenarios, code, guest), code)
  }
})
