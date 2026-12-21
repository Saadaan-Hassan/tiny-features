import { define } from "./experiment.js"
import { glow, oval, polygon, type Context } from "./sprites.js"

type Meadow = {
  wind: number
  marks: string[]
  ponds: number[]
  edits: number
  landing: number
}

function exit(memory: string, wind: number) {
  if (memory === "00") return 1
  if (memory === "11") return 0
  return wind
}

const waits = { id: "-", label: "Let it fly", hint: "Keep the marks and let the next seed take its course." }
const choices = [
  waits,
  { id: "W", label: "Reverse wind", hint: "Turn the wind around before the seed departs." },
  { id: "S", label: "Trade memories", hint: "Exchange the marks on the two lower forks." },
  { id: "E", label: "Clear root", hint: "Erase only the top fork’s marks so it follows the wind." },
]
const names = ["West", "Brook", "Fern", "East"]

export const meadow = define<Meadow>({
  id: "meadow",
  title: "The Meadow That Flinches",
  scenario: "Four sleeping ponds",
  rule: "Two matching marks make a fork send the next seed the other way.",
  goal: "Wake all four ponds with two seeds each.",
  help: "One seed falls each beat. Follow the wind through two forks. Each remembers its last two exits, newest on the right. A matching pair forces the opposite exit, even against the wind. Only visited forks learn. A gust reverses the wind before your choice on beat 6. You have three edits. Letting a seed fly costs none.",
  beats: 8,
  initial: () => ({ wind: 0, marks: ["", "", ""], ponds: [0, 0, 0, 0], edits: 3, landing: -1 }),
  choices: (s) => (s.edits ? choices : [waits]),
  step(s, beat, id) {
    const wind = s.wind ^ Number(beat === 6) ^ Number(id === "W")
    const marks = [...s.marks]
    if (id === "S") [marks[1], marks[2]] = [marks[2]!, marks[1]!]
    if (id === "E") marks[0] = ""
    const side = exit(marks[0]!, wind)
    const child = 1 + side
    const end = exit(marks[child]!, wind)
    const forced = [0, child].filter((i) => ["00", "11"].includes(marks[i]!))
    marks[0] = (marks[0] + String(side)).slice(-2)
    marks[child] = (marks[child] + String(end)).slice(-2)
    const landing = 2 * side + end
    const ponds = [...s.ponds]
    ponds[landing] = ponds[landing]! + 1
    const reason =
      forced.length === 2
        ? "Both forks recoiled"
        : forced.length
          ? (forced[0] === 0 ? "The root" : "The lower fork") + " recoiled"
          : "Both forks followed the wind"
    return {
      state: { wind, marks, ponds, landing, edits: s.edits - Number(id !== "-") },
      event:
        (beat === 6 ? "Gust! " : "") +
        reason +
        ". " +
        names[landing] +
        (ponds[landing] === 2 ? " awoke." : " caught the seed."),
    }
  },
  status(s, beat) {
    const change = beat < 5 ? "Gust on beat 6" : beat === 5 ? "Gust now" : "Gust passed"
    return s.ponds.filter((n) => n >= 2).length + "/4 awake · " + s.edits + " edits left · " + change
  },
  outcome(s) {
    const asleep = names.filter((_, i) => s.ponds[i]! < 2)
    return {
      won: !asleep.length,
      text: asleep.length
        ? "Still asleep · " + asleep.join(", ") + ". Try changing the marks before the gust."
        : "All four ponds flowered. Every seed found a home.",
    }
  },
  draw(c, s, prev, beat, t, time) {
    const side = Math.floor(s.landing / 2)
    const forkX = side === 0 ? 200 : 560
    const pondX = 110 + 180 * s.landing
    for (let i = 0; i < 4; i++) {
      const x = 110 + 180 * i
      vine(c, i < 2 ? 200 : 560, 201, x, 330)
      pond(c, x, 335, t < 0.92 ? prev.ponds[i]! : s.ponds[i]!, i, time)
    }
    vine(c, 380, 72, 200, 201)
    vine(c, 380, 72, 560, 201)
    for (const [i, x] of [380, 200, 560].entries()) {
      const marks = (t < (i === 0 ? 0.18 : 0.55) ? prev : s).marks[i]!
      forkFlower(c, x, i === 0 ? 72 : 201, marks, time)
    }
    const direction = beat === 5 ? 1 - s.wind : s.wind
    c.textAlign = "center"
    c.fillStyle = "#fff1ba"
    c.font = "600 24px system-ui"
    c.fillText(direction ? "Wind →" : "← Wind", 594, 68)
    for (let i = 0; i < 8; i++) {
      const shift = (time * 48 + 31 * i) % 130
      oval(c, "#b7e9db91", 529 + (direction ? shift : 130 - shift), 82 + (i % 3) * 7, 6 + (i % 4), 1.4)
    }
    const first = t < 0.52
    const u = first ? t / 0.52 : (t - 0.52) / 0.48
    const x = first ? 380 + (forkX - 380) * curve(u) : forkX + (pondX - forkX) * curve(u)
    const y = first ? 72 + 129 * u : 201 + 129 * u
    if (t < 1 || beat === 0) {
      const a = beat === 0 ? 380 : x,
        b = beat === 0 ? 23 + Math.sin(time * 2) * 4 : y
      glow(c, a, b, 29, "#ffe75a")
      oval(c, "#fff6ab", a, b, 7, 10)
      oval(c, "white", a - 2, b - 3, 3, 4)
    }
  },
})

function curve(t: number) {
  return t * t * (3 - 2 * t)
}
function vine(c: Context, x: number, y: number, end: number, bottom: number) {
  c.lineCap = "round"
  c.beginPath()
  for (let i = 0; i <= 36; i++) c.lineTo(x + (end - x) * curve(i / 36), y + ((bottom - y) * i) / 36)
  for (const [width, color] of [
    [17, "#073842"],
    [12, "#268979"],
    [5, "#90d996"],
  ] as const) {
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  for (const u of [0.28, 0.46, 0.73]) {
    const a = x + (end - x) * curve(u),
      b = y + (bottom - y) * u
    const sign = Math.sign(end - x)
    c.save()
    c.translate(a, b)
    c.rotate(sign * (u === 0.46 ? -0.9 : 1.8))
    oval(c, "#3dae88", 0, -15, 8, 18)
    oval(c, "#93d365", -3, -13, 4, 14)
    c.restore()
  }
}
function forkFlower(c: Context, x: number, y: number, marks: string, time: number) {
  c.save()
  c.translate(x, y)
  const ready = marks === "00" || marks === "11"
  glow(c, 0, 0, 74, ready ? "#ff985599" : "#7bffd53d")
  for (let i = 0; i < 11; i++) {
    c.rotate((2 * Math.PI) / 11)
    oval(c, ready ? "#ef9157" : "#2aa99b", 0, -30, 13, 18 + Math.sin(time + i) * 2)
    oval(c, ready ? "#ffcf7d" : "#77d9af", 3, -34, 7, 11)
  }
  c.fillStyle = "#102f3c"
  c.beginPath()
  c.roundRect(-52, -22, 104, 44, 21)
  c.fill()
  c.strokeStyle = ready ? "#ffcc78" : "#b7eac8"
  c.lineWidth = 2
  c.stroke()
  for (let i = 0; i < 2; i++) {
    const dx = i === 0 ? -22 : 22
    const mark = marks.padStart(2, " ")[i]
    if (mark === " ") oval(c, "#5b7b81", dx, 0, 6, 6)
    else {
      const d = mark === "0" ? -1 : 1
      polygon(c, "#fff3b8", dx + d * 12, 0, dx - d * 7, -12, dx - d * 7, 12)
    }
  }
  c.restore()
}
function pond(c: Context, x: number, y: number, count: number, i: number, time: number) {
  c.save()
  c.translate(x, y)
  const awake = count >= 2
  if (awake) glow(c, 0, 0, 90, "#ffe79080")
  polygon(c, "#354457", -80, 0, -48, 34, -8, 57, 34, 46, 76, 12, 75, -3)
  polygon(c, "#53656b", -80, 0, -43, 29, -8, 57, -24, 15)
  oval(c, "#23584d", 0, 6, 80, 35)
  oval(c, "#89bc68", 0, 0, 80, 34)
  oval(c, "#256776", 0, 0, 69, 27)
  oval(c, awake ? "#57e2d5" : "#349ab4", 0, 3, 65, 22)
  for (let j = 0; j < 16; j++) {
    const a = j * 2.4
    oval(c, j % 2 ? "#498451" : "#a1c853", Math.cos(a) * 72, Math.sin(a) * 28, 6, 4)
  }
  for (let j = 0; j < 3; j++) oval(c, "#cefff8ab", Math.cos(j * 8 + time * 0.7) * 32, 7 + j * 4, 12, 1)
  if (count) {
    c.save()
    c.translate(0, -7)
    for (let j = -2; j <= 2; j++) {
      c.save()
      c.rotate(j * (awake ? 0.66 : 0.19))
      oval(c, j % 2 ? "#ff8f7d" : "#ffe1ac", 0, -15, awake ? 11 : 7, awake ? 24 : 12)
      c.restore()
    }
    oval(c, "#ffcd46", 0, -6, 10, 8)
    c.restore()
  }
  c.font = "600 22px system-ui"
  c.fillStyle = awake ? "#ffdb86" : "#f4fff4"
  c.textAlign = "center"
  c.fillText(names[i] + " · " + count, 0, 81)
  c.restore()
}
