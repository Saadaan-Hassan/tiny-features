import { define, type Choice } from "./experiment.js"
import { drawNoon, drawOrchard, drawWitnesses } from "./gardenArt.js"

const flowers = "ABC"
const itinerary = ["AB", "BC", "CA", "AB", "BC", "CA"]
const transfers = ["AB", "BA", "BC", "CB"]
const phaseNames = ["bud", "swelling", "open", "dispersing"]
const total = (counts: number[]) => counts.reduce((sum, v) => sum + v, 0)
const wait = (hint: string) => ({ id: "-", label: "Wait", hint })

export type Noon = {
  phases: number[]
  fruit: number[]
  edits: number
  visits: string
  ticks: number[]
}

const noon = define<Noon>({
  id: "noon",
  title: "Borrowed Noon",
  scenario: "The short orchard",
  beats: 6,
  rule: "A flower can live through two ticks only if its neighbour gives up one.",
  goal: "Feed at least five moths and grow fruit on every stem.",
  help: "Each flower advances one step around its dial from bud to swelling, open, dispersing and back. Only open flowers feed a moth. The moth tries the first letter of its route, then the second, after growth ends. The routes are AB, BC, CA, repeated twice. Spend up to three edits lending ticks or reversing one route. An extra tick can skip a bloom. For a perfect orchard, grow two fruit on every flower.",
  initial: () => ({ phases: [1, 0, 3], fruit: [0, 0, 0], edits: 3, visits: "", ticks: [1, 1, 1] }),
  choices(state, beat) {
    const pair = itinerary[beat - 1]!
    const options: Choice[] = [
      wait("All three advance once. The moth tries " + pair[0] + " then " + pair[1] + "."),
    ]
    if (state.edits) {
      for (const id of transfers) {
        const phase = state.phases[flowers.indexOf(id[1]!)]!
        options.push({
          id,
          label: id[0] + " → " + id[1],
          hint: id[0] + " stays still. " + id[1] + " advances twice to " + phaseNames[(phase + 2) % 4] + ".",
        })
      }
      options.push({
        id: "R",
        label: "Reverse",
        hint: "Grow normally. Try " + pair[1] + " before " + pair[0] + " for this moth.",
      })
    }
    return options
  },
  step(state, beat, id) {
    const ticks = Array.from(flowers, (letter) => 1 + Number(letter === id[1]) - Number(letter === id[0]))
    const phases = state.phases.map((phase, i) => (phase + ticks[i]!) % 4)
    const route = Array.from(itinerary[beat - 1]!)
    if (id === "R") route.reverse()
    const visit = route.find((letter) => phases[flowers.indexOf(letter)] === 2) ?? "-"
    const fruit = state.fruit.map((n, i) => n + Number(visit === flowers[i]))
    const skip = state.phases.findIndex((p, i) => p === 1 && ticks[i] === 2)
    const event =
      visit === "-"
        ? "Neither flower was open when the moth arrived."
        : "The moth fed at " + visit + " and set one fruit."
    return {
      state: { phases, fruit, ticks, visits: state.visits + visit, edits: state.edits - Number(id !== "-") },
      event: skip < 0 ? event : flowers[skip] + " skipped past bloom. " + event,
    }
  },
  status(s, n) {
    const pair = itinerary[n]
    const next = pair ? "Next " + pair[0] + " → " + pair[1] + " · " : ""
    return next + total(s.fruit) + " fed · " + s.edits + " edits left"
  },
  outcome(s) {
    const fed = total(s.fruit)
    const bearing = s.fruit.filter(Boolean).length
    return {
      won: fed >= 5 && bearing === 3,
      text: s.fruit.every((n) => n === 2)
        ? "Perfect orchard. Two fruits on each stem."
        : fed + " moths fed. " + bearing + " of 3 flowers bore fruit.",
    }
  },
  draw: drawNoon,
})

type Color = "amber" | "blue"
export type Eye = { shaft: number; color: Color; open: boolean }
export type Witnesses = {
  eyes: Eye[]
  heights: number[]
  rings: { beat: number; shaft: number; color: Color; height: number; requested: boolean }[]
}
const colors: Color[] = ["amber", "blue", "amber"]
export function watchers(eyes: Eye[], shaft: number) {
  return eyes.filter((eye) => eye.open && eye.color === colors[shaft] && Math.abs(eye.shaft - shaft) <= 1)
}
const score = (s: Witnesses) => s.rings.filter((r) => r.requested).length
const witnesses = define<Witnesses>({
  id: "witnesses",
  title: "The Weight of Witnesses",
  scenario: "Bells under the sky",
  beats: 6,
  rule: "One matching eye lifts a stone. Zero or two let it fall.",
  goal: "Ring four target bells, including both final targets.",
  help: "Each open eye watches its own shaft and both neighbours, but only stones of its colour. Stones move one level each beat, even after reaching a socket. Beat 3 calls for both amber stones high and the blue low. Beat 6 needs the left amber low and right amber high. A four-level fall takes four beats, so choose which left bell to miss. The gold numbers show deadlines.",
  initial: () => ({
    eyes: [
      { shaft: 0, color: "amber", open: true },
      { shaft: 2, color: "amber", open: true },
    ],
    heights: [2, 2, 2],
    rings: [],
  }),
  choices(s) {
    const options: Choice[] = [wait("Keep both eyes as they are. Each stone moves one level.")]
    s.eyes.forEach((eye, i) => {
      const num = i + 1
      for (const delta of [-1, 1]) {
        const shaft = eye.shaft + delta
        if (shaft >= 0 && shaft < 3)
          options.push({
            id: (delta < 0 ? "L" : "R") + i,
            label: "Eye " + num + (delta < 0 ? " ←" : " →"),
            hint: "Move eye " + num + " to the " + ["left", "middle", "right"][shaft] + " shaft.",
          })
      }
      const color = eye.color === "amber" ? "blue" : "amber"
      options.push({
        id: "T" + i,
        label: num + " · " + color,
        hint: "Tune eye " + num + " to watch " + color + " stones.",
      })
      options.push({
        id: "O" + i,
        label: (eye.open ? "Close " : "Open ") + num,
        hint: "Eye " + num + " will " + (eye.open ? "stop watching." : "watch " + eye.color + " again."),
      })
    })
    return options
  },
  step(s, beat, id) {
    const eyes = s.eyes.map((eye, i): Eye => {
      if (String(i) !== id[1]) return eye
      if (id[0] === "T") return { ...eye, color: eye.color === "amber" ? "blue" : "amber" }
      if (id[0] === "O") return { ...eye, open: !eye.open }
      return { ...eye, shaft: eye.shaft + (id[0] === "L" ? -1 : 1) }
    })
    const counts = colors.map((_, i) => watchers(eyes, i).length)
    const heights = s.heights.map((h, i) => Math.max(0, Math.min(4, h + (counts[i] === 1 ? 1 : -1))))
    const rings = s.rings.slice()
    const census = beat === 3 || beat === 6
    if (census)
      heights.forEach((height, shaft) => {
        if (height !== 0 && height !== 4) return
        const target = beat === 3 ? [4, 0, 4] : [0, null, 4]
        rings.push({ beat, shaft, color: colors[shaft]!, height, requested: height === target[shaft] })
      })
    const state = { eyes, heights, rings }
    const lifted = counts.filter((n) => n === 1).length
    return {
      state,
      event: census
        ? score(state) - score(s) + " target bells rang this beat."
        : counts.includes(2)
          ? "Two matching eyes cancel the lift where they overlap."
          : lifted + " of 3 stones have upward gravity.",
    }
  },
  status(s, n) {
    return (
      score(s) +
      "/5 bells" +
      (n < 3 ? " · Beat 3: high, low, high" : n < 6 ? " · Beat 6: left low, right high" : "")
    )
  },
  outcome(s) {
    const final = s.rings.filter((r) => r.requested && r.beat === 6).length
    return {
      won: score(s) === 4 && final === 2,
      text: score(s) + " of 5 targets. " + final + " of 2 final bells rang.",
    }
  },
  draw: drawWitnesses,
})

// Signed lengths distinguish a loose fruit (-1), empty ground (0) and a trunk (1–5).
export type Orchard = { cells: number[]; glider: number; landings: number[] }
type Build = Choice & { cells: number[] }
function buildings(cells: number[]) {
  const list: Build[] = [
    { ...wait("Leave the trees as they are. The glider still tries a jump."), cells: cells.slice() },
  ]
  for (let i = 0; i < cells.length; i++) {
    const h = cells[i]!
    if (h === -1 && cells[i - 1] !== -1) {
      let end = i
      while (cells[end + 1] === -1) end++
      for (const target of new Set([i, end])) {
        const next = cells.slice().fill(0, i, end + 1)
        next[target] = end - i + 1
        list.push({
          id: "F" + target,
          label: "Fold at " + target,
          hint: "Stand the whole run at " + target + " for a reach of " + next[target] + ".",
          cells: next,
        })
      }
    }
    for (const dir of [-1, 1]) {
      const arrow = dir === -1 ? "←" : "→"
      const suffix = (dir === -1 ? "L" : "R") + i
      if (h === -1 && cells[i + dir] === 0) {
        const next = cells.slice()
        next[i] = 0
        next[i + dir] = -1
        list.push({
          id: "S" + suffix,
          label: "Slide " + i + " " + arrow,
          hint: "Push the fruit at " + i + " to " + (i + dir) + ".",
          cells: next,
        })
      }
      if (h <= 0 || (h === 1 && dir === -1)) continue
      const targets = Array.from({ length: h }, (_, j) => i + dir * j)
      if (targets.some((t) => t !== i && cells[t] !== 0)) continue
      const next = cells.slice()
      for (const target of targets) next[target] = -1
      list.push({
        id: "U" + suffix,
        label: "Unfold " + i + (h > 1 ? " " + arrow : ""),
        hint: "Lay fruit at " + targets.join(", ") + ".",
        cells: next,
      })
    }
  }
  return list
}
const orchard = define<Orchard>({
  id: "orchard",
  title: "The Fold Orchard",
  scenario: "A ladder made of lunch",
  beats: 6,
  rule: "A row of fruit folds into one tree. Its height determines how far the glider flies.",
  goal: "Land on perch 2 and then 4 by beat six.",
  help: "Fold an entire touching row of fruit into a tree at either end. Unfold a tree onto clear ground or slide a fruit one space. After every choice the glider jumps to the nearest tree on its right within reach, one space per trunk segment. It waits on loose fruit or empty ground. The five units are yours to rearrange.",
  initial: () => ({ cells: [-1, -1, 0, 2, 1], glider: 0, landings: [] }),
  choices: (s) => buildings(s.cells).map(({ id, label, hint }) => ({ id, label, hint })),
  step(s, beat, id) {
    const build = buildings(s.cells).find((option) => option.id === id)
    if (!build) throw new Error("Invalid orchard build")
    const cells = build.cells
    const reach = cells[s.glider]!
    const target = cells.findIndex((n, i) => n > 0 && i > s.glider && i <= s.glider + reach)
    if (target === -1)
      return {
        state: { ...s, cells },
        event:
          reach <= 0
            ? "The glider needs a tree underfoot."
            : "No tree within " + reach + " spaces to the right.",
      }
    return {
      state: { cells, glider: target, landings: [...s.landings, target] },
      event: "The glider reached perch " + target + " from " + s.glider + ".",
    }
  },
  status: (s) =>
    "Glider at " +
    s.glider +
    " · Reach " +
    Math.max(0, s.cells[s.glider]!) +
    " · " +
    (s.landings.includes(2) ? "Middle visited" : "Visit 2 first"),
  outcome(s) {
    const won = s.landings.includes(2) && s.landings.includes(4)
    return {
      won,
      text: won
        ? "The glider reached both perches."
        : s.glider > 2 && !s.landings.includes(2)
          ? "The glider flew past the middle perch."
          : "A gap remains in the route.",
    }
  },
  draw: drawOrchard,
})
export const garden = [noon, witnesses, orchard]
