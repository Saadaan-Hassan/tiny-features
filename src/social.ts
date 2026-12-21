import { define, type Choice } from "./experiment.js"
import { drawCrown, drawMap, drawParliament } from "./socialArt.js"

const wait: Choice = { id: "-", label: "Wait", hint: "Let this turn unfold without spending an edit." }
const edges = ["AB", "AC", "BC"]
const routes = ["AB", "CB", "CA", "BC", "CB", "BA"]
const crossing = (route: string) => route[0] + "→" + route[1]
const chart = (route: string) => route.split("").sort().join("")
const opposite = (edge: string, owner: string) => edge.replace(owner, "")

export type Harbour = {
  owners: Record<string, string>
  pending: string | null
  edits: number
  arrivals: string[]
  expired: number
  sealed: string
  courier: string
}

// The authored second AB left no distinct legal exchanges. CB permits a swap
// with CA on beat three while still requiring all three charts.
export function departureLibrary(order: readonly string[]) {
  return define<Harbour>({
    id: "map",
    title: "The Last Map",
    scenario: "The departure library",
    beats: 6,
    rule: "A crossing takes the only chart to the other shore.",
    goal: "Rescue at least five travellers before the port closes.",
    help:
      "Each scroll marks the dock that can launch that route. Crossings need a chart at departure. Oldest requests get first use. A blocked traveller gets one more beat. Each route carries one traveller per beat. Courier a chart, seal a route for one beat, or swap two destinations while keeping their deadlines. Two edits total. The port shuts after beat 6. Arrivals: " +
      order.map(crossing).join(", ") +
      ".",
    initial: () => ({
      owners: { AB: "A", AC: "A", BC: "B" },
      pending: null,
      edits: 2,
      arrivals: [],
      expired: 0,
      sealed: "",
      courier: "",
    }),
    choices(state, beat) {
      const options = [wait]
      if (!state.edits) return options
      for (const edge of edges) {
        const owner = state.owners[edge]!
        options.push({
          id: "c" + edge,
          label: "Courier " + edge,
          hint:
            "Send chart " + edge + " from " + owner + " to " + opposite(edge, owner) + " before boarding.",
        })
      }
      for (const edge of edges)
        options.push({
          id: "s" + edge,
          label: "Seal " + edge,
          hint: "Hold chart " + edge + " at " + state.owners[edge] + " for this beat.",
        })
      const first = state.pending,
        next = order[beat - 1]
      if (first && next && first[0] !== next[1] && next[0] !== first[1] && first[1] !== next[1]) {
        options.push({
          id: "swap",
          label: "Exchange",
          hint: "The older traveller now needs " + next[1] + ". The newcomer requests " + first[1] + ".",
        })
      }
      return options
    },
    step(state, beat, id) {
      const incoming = order[beat - 1]!
      const requests = state.pending ? [state.pending, incoming] : [incoming]
      const owners = { ...state.owners }
      const sealed = id.startsWith("s") && id !== "swap" ? id.slice(1) : ""
      const courier = id.startsWith("c") ? id.slice(1) : ""
      if (courier) owners[courier] = opposite(courier, owners[courier]!)
      if (id === "swap") {
        requests[0] = state.pending!.charAt(0) + incoming[1]
        requests[1] = incoming.charAt(0) + state.pending![1]
      }
      const arrivals: string[] = []
      let pending: string | null = null
      let expired = state.expired
      const messages: string[] = []
      for (const [i, route] of requests.entries()) {
        const edge = chart(route)
        const occupied = arrivals.some((other) => chart(other) === edge)
        if (edge !== sealed && !occupied && owners[edge] === route[0]) {
          arrivals.push(route)
          messages.push(crossing(route) + " crossed")
        } else {
          const waits = i === requests.length - 1 && beat < order.length
          if (waits) pending = route
          else expired++
          const reason = edge === sealed ? "sealed" : occupied ? "busy" : "chart at " + owners[edge]
          messages.push(crossing(route) + (waits ? " waits" : " lost passage") + " (" + reason + ")")
        }
      }
      for (const route of arrivals) owners[chart(route)] = route.charAt(1)
      return {
        state: {
          owners,
          pending,
          edits: state.edits - Number(id !== "-"),
          arrivals: [...state.arrivals, ...arrivals],
          expired,
          sealed,
          courier,
        },
        event: messages.join(" · "),
      }
    },
    status(state, n) {
      const queue = state.pending ? crossing(state.pending) + " last call · " : ""
      const next = order[n] ? "Next " + crossing(order[n]!) + " · " : ""
      return queue + next + state.arrivals.length + " rescued · " + state.edits + " edits left"
    },
    outcome(state) {
      const charts = edges.filter((edge) => state.owners[edge] === "A")
      return {
        won: state.arrivals.length >= 5,
        text: state.arrivals.length + " rescued. Dock A holds " + (charts.join(" and ") || "no charts") + ".",
      }
    },
    draw(c, s, p, n, t, time) {
      drawMap(c, s, p, order[n], t, time)
    },
  })
}

export type Council = {
  population: number[]
  echoes: number[]
  edits: number
  census: number[]
  movements: number[]
  closed: number
}
const nextSite = (i: number) => (i + 1) % 5
const prevSite = (i: number) => (i + 4) % 5
const sites = [0, 1, 2, 3, 4]
const parliament = define<Council>({
  id: "parliament",
  title: "Parliament of Feet",
  scenario: "A city with no centre",
  beats: 6,
  rule: "Walkers follow the most votes. A departure leaves one vote behind for a beat.",
  goal: "Keep three or more sites occupied on beats 2, 4 and 6.",
  help: "Every resident and every glowing footprint counts as a vote. Everyone moves together to the strongest of their own site and its two neighbours. Ties favour staying, then clockwise. Echoes fade after one vote. Close a link both ways, silence a site's echoes, or reverse tie direction. Each edit lasts one beat. Three edits total.",
  initial: () => ({
    population: [1, 1, 1, 3, 4],
    echoes: [0, 0, 0, 0, 0],
    edits: 3,
    census: [],
    movements: [...sites],
    closed: -1,
  }),
  choices(state) {
    const options = [wait]
    if (!state.edits) return options
    for (const i of sites)
      options.push({
        id: "c" + i,
        label: "Close " + i + "–" + nextSite(i),
        hint: "Stop both groups comparing across this link.",
      })
    for (const i of sites)
      if (state.echoes[i])
        options.push({
          id: "s" + i,
          label: "Silence " + i,
          hint: "Remove " + state.echoes[i] + " echo votes at " + i + ".",
        })
    options.push({
      id: "reverse",
      label: "Reverse ties",
      hint: "Prefer counterclockwise when both neighbours beat home equally.",
    })
    return options
  },
  step(state, beat, id) {
    const closed = id.startsWith("c") ? Number(id[1]) : -1
    const votes = state.population.map((people, i) => people + (id === "s" + i ? 0 : state.echoes[i]!))
    const population = sites.map(() => 0)
    const echoes = sites.map(() => 0)
    const movements = sites.map((i) => {
      const neighbours = []
      if (i !== closed) neighbours.push(nextSite(i))
      if (prevSite(i) !== closed) neighbours.push(prevSite(i))
      if (id === "reverse") neighbours.reverse()
      let winner = i
      for (const j of neighbours) if (votes[j]! > votes[winner]!) winner = j
      population[winner] = population[winner]! + state.population[i]!
      if (i !== winner) echoes[i] = state.population[i]!
      return winner
    })
    const occupied = population.filter(Boolean).length
    const census = beat % 2 === 0 ? [...state.census, occupied] : state.census
    const changes = sites.filter((i) => echoes[i]).map((i) => i + "→" + movements[i])
    const news = changes.length ? "Followed votes " + changes.join(", ") : "Everyone stayed"
    const event = news + " · " + occupied + (beat % 2 === 0 ? " beacons lit" : " occupied sites")
    return {
      state: { population, echoes, edits: state.edits - Number(id !== "-"), census, movements, closed },
      event,
    }
  },
  status(s) {
    return (
      "Censuses " + [0, 1, 2].map((i) => s.census[i] ?? "·").join(" / ") + " · " + s.edits + " edits left"
    )
  },
  outcome(s) {
    const held = s.census.filter((n) => n >= 3).length
    return { won: held === 3, text: held + " of 3 censuses kept at least three settlements alive." }
  },
  draw: drawParliament,
})

export type Crown = {
  owners: number[]
  locations: number[]
  streaks: number[]
  record: number
  outdoor: number
  edits: number
  closed: number
  starts: number[]
}
const roofs = ["A", "B", "C", "D"]
const families = [1, 2, 3]
const crown = define<Crown>({
  id: "crown",
  title: "The Guest Crown",
  scenario: "The roofless king",
  beats: 6,
  rule: "Tonight’s guests own their beds tomorrow. Nobody can sleep under their own roof.",
  goal: "Shelter all three families every night. Try to give each a title.",
  help: "Numbers on flags show owners. Each family asks for the first open house it does not own, beginning where it stands and searching A–D clockwise. The longest outdoor streak wins a contested bed, then the lowest family number. Other families camp where they started. Close a house, reverse a search or ferry a family before applications. Three edits across six nights.",
  initial: () => ({
    owners: [1, 1, 1, 2],
    locations: [0, 3, 0],
    streaks: [0, 0, 0],
    record: 0,
    outdoor: 0,
    edits: 3,
    closed: -1,
    starts: [0, 3, 0],
  }),
  choices(s) {
    const options = [wait]
    if (!s.edits) return options
    for (const roof of roofs)
      options.push({
        id: "c" + roof,
        label: "Close " + roof,
        hint: "Skip " + roof + " tonight. Its owner keeps the title.",
      })
    for (const f of families) {
      options.push({
        id: "r" + f,
        label: "Reverse " + f,
        hint: "Family " + f + " checks home, then searches counterclockwise.",
      })
      for (const [i, roof] of roofs.entries())
        if (s.locations[f - 1] !== i)
          options.push({
            id: "f" + f + roof,
            label: "Ferry " + f + "→" + roof,
            hint: "Family " + f + " starts its search at " + roof + ".",
          })
    }
    return options
  },
  step(s, beat, id) {
    const starts = [...s.locations]
    if (id.startsWith("f")) starts[Number(id[1]) - 1] = roofs.indexOf(id.charAt(2))
    const closed = id.startsWith("c") ? roofs.indexOf(id.charAt(1)) : -1
    const applications = starts.map((start, i) => {
      const direction = id === "r" + (i + 1) ? -1 : 1
      for (let j = 0; j < 4; j++) {
        const roof = (start + 4 + j * direction) % 4
        if (roof !== closed && s.owners[roof] !== i + 1) return roof
      }
      return -1
    })
    const owners = [...s.owners],
      locations = [...starts]
    const streaks = s.streaks.map((n) => n + 1)
    for (let roof = 0; roof < 4; roof++) {
      const candidates = families.filter((f) => applications[f - 1] === roof)
      candidates.sort((a, b) => s.streaks[b - 1]! - s.streaks[a - 1]! || a - b)
      const winner = candidates[0]
      if (!winner) continue
      owners[roof] = winner
      locations[winner - 1] = roof
      streaks[winner - 1] = 0
    }
    const outside = families.filter((f) => streaks[f - 1])
    const event = outside.length
      ? "Camping: " +
        outside
          .map(
            (f) =>
              "family " +
              f +
              (applications[f - 1] === -1
                ? " (no eligible roof)"
                : " (lost " + roofs[applications[f - 1]!] + ")"),
          )
          .join(", ")
      : "All three families found beds and took new titles."
    return {
      state: {
        owners,
        locations,
        streaks,
        record: Math.max(s.record, ...streaks),
        outdoor: s.outdoor + outside.length,
        edits: s.edits - Number(id !== "-"),
        closed,
        starts,
      },
      event,
    }
  },
  status(s, n) {
    return (
      3 * n - s.outdoor + " sheltered nights · " + s.record + " longest camp · " + s.edits + " edits left"
    )
  },
  outcome(s) {
    return {
      won: s.outdoor === 0,
      text:
        18 -
        s.outdoor +
        "/18 sheltered. Longest camp: " +
        s.record +
        ". " +
        new Set(s.owners).size +
        " of 3 families hold titles.",
    }
  },
  draw: drawCrown,
})
export const social = [departureLibrary(routes), parliament, crown]
