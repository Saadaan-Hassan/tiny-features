import { scatter } from "./sky.js"
import { glow, oval, polygon, sprite, type Context, type Kind } from "./sprites.js"
import { storm, type Action, type World } from "./river.js"

export interface Display {
  world: World
  previous: World
  since: number
  choices: number[]
  from: number | null
  action: Action | null
  preview: World | null
  inspected: number | null
}

const scene = document.querySelector<HTMLCanvasElement>("#scene")!
const resolution = window.matchMedia("(max-width: 900px)").matches ? 1 : 1.5
scene.width = 1040 * resolution
scene.height = 760 * resolution
const mainContext = scene.getContext("2d")!
const tiles = Array.from({ length: 81 }, (_, i) => i).sort((a, b) => position(a).y - position(b).y)
export function position(tile: number) {
  const col = tile % 9,
    row = Math.floor(tile / 9)
  return { x: 520 + 54 * (col - row), y: 108 + 30 * (col + row) }
}
function diamond(ctx: Context, tile: number, color: string, scale = 1) {
  const { x, y } = position(tile)
  polygon(ctx, color, x - 54 * scale, y, x, y - 30 * scale, x + 54 * scale, y, x, y + 30 * scale)
}

// Cache the textured island. Its painted surface never determines tile occupancy.
function island() {
  const canvas = document.createElement("canvas")
  canvas.width = scene.width
  canvas.height = scene.height
  const ctx = canvas.getContext("2d")!
  ctx.scale(resolution, resolution)
  const rand = scatter(119)
  glow(ctx, 520, 425, 390, "#59c9af88")
  for (let i = 0; i < 34; i++) {
    const x = rand() * 920 + 60,
      y = 428 + (1 - Math.abs(x - 520) / 470) * 265 + rand() * 54,
      r = 2 + rand() * 8
    polygon(
      ctx,
      "#283d56",
      x - r,
      y,
      x - r * 0.3,
      y - r,
      x + r,
      y - r * 0.3,
      x + r * 0.5,
      y + r,
      x,
      y + r * 1.5,
    )
    polygon(ctx, "#557181", x - r, y, x - r * 0.3, y - r, x + r, y - r * 0.3, x, y + r * 0.2)
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 27; i++) {
      const x = 520 + side * i * 18,
        y = 618 - i * 10
      const depth = 37 + (1 - i / 27) * 40 + rand() * 26
      const a = x + 18 * side
      const face = side === 1 ? ["#444663", "#323d55", "#4b4c60"] : ["#665769", "#594963", "#756474"]
      polygon(
        ctx,
        face[Math.floor(rand() * 3)]!,
        x - side,
        y - 2,
        a,
        y - 12,
        a,
        y + depth - 17,
        x + side * 7,
        y + depth,
        x - side,
        y + depth - 5,
      )
      polygon(ctx, "#17294266", x, y + 34, a, y + 10, a, y + depth - 17, x + side * 7, y + depth)
      polygon(ctx, "#a396962e", x, y + 34, a, y + 24, x + side * 5, y + depth - 9)
      polygon(
        ctx,
        side === 1 ? "#73513e" : "#95603f",
        x - side,
        y - 2,
        a,
        y - 12,
        a,
        y + 12,
        x - side,
        y + 23 + rand() * 12,
      )
      polygon(
        ctx,
        side === 1 ? "#447644" : "#6d9a46",
        x - side,
        y - 2,
        a,
        y - 12,
        a,
        y + 1,
        x - side,
        y + 14 + rand() * 6,
      )
      for (let j = 0; j < 3; j++) {
        const u = rand() * 18
        oval(ctx, "#488448", x + side * u, y - u * 0.55 + 10, 2, rand() * 16 + 3)
      }
    }
  }
  const grass = ctx.createLinearGradient(240, 140, 680, 590)
  grass.addColorStop(0, "#ccdc75")
  grass.addColorStop(0.46, "#9fc85d")
  grass.addColorStop(1, "#65a555")
  polygon(ctx, "#deec95", 34, 348, 520, 74, 1006, 348, 520, 620)
  polygon(ctx, "#92be5c", 34, 348, 520, 78, 1006, 348, 520, 618)
  ctx.clip()
  ctx.fillStyle = grass
  ctx.fillRect(0, 0, 1040, 760)
  for (const tile of tiles) {
    diamond(ctx, tile, tile % 2 ? "#edffac0c" : "#30552509")
    if (tile % 4 === 0) glow(ctx, position(tile).x, position(tile).y, 90, "#ffe98740")
  }
  for (let i = 0; i < 4300; i++) {
    const x = rand() * 980 + 30,
      y = rand() * 550 + 74
    oval(ctx, i % 2 ? "#f4ed8940" : "#448c4038", x, y, rand() * 5 + 0.6, rand() * 2)
    if (i % 5 === 0) {
      polygon(ctx, "#427d3977", x - 3, y - 4, x, y - 1, x + 3, y - 6, x + 2, y + 1, x - 1, y + 1)
      if (i % 15 === 0) oval(ctx, i % 2 ? "#fffad5" : "#ffb842", x, y - 4, 2.3, 2)
    }
    if (i % 93 === 0) {
      oval(ctx, "#667358", x, y, 6, 4)
      oval(ctx, "#c3be90", x - 1, y - 2, 5, 3)
    }
  }
  // Small clusters of wildflowers along the meadow rim.
  for (let i = 0; i < 52; i++) {
    const x = rand() * 900 + 70,
      y = rand() * 500 + 90
    for (let j = 0; j < 9; j++) {
      const u = x + rand() * 30,
        v = y + rand() * 12
      oval(ctx, "#599347", u, v, 3, 2)
      oval(ctx, i % 2 ? "#fff7d7" : "#ffab5c", u - 1, v - 2, 2, 1.8)
    }
  }
  return canvas
}
const base = island()
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (v: number) => Math.min(1, Math.max(0, v))

function stream(c: Context, rows: readonly number[], time: number, preview = false) {
  c.save()
  // Draw water in the flat tile plane, then project it onto the island.
  c.transform(1, 0.55556, -1, 0.55556, 520, 78)
  c.beginPath()
  c.rect(0, 0, 486, 486)
  c.clip()
  const height = (x: number) => {
    const col = Math.max(0, Math.min(8, x / 54 - 0.5)),
      index = Math.floor(col)
    const t = col - index
    const row = mix(rows[index]!, rows[index + 1] ?? rows[index]!, t * t * (3 - 2 * t))
    return (row + 0.5) * 54 + Math.sin(x / 19) * 3 + Math.sin(x / 41) * 4
  }
  c.beginPath()
  for (let x = -4; x <= 490; x += 2) c.lineTo(x, height(x))
  c.lineJoin = "round"
  function line(width: number, color: string) {
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  if (preview) {
    line(32, "#82eff5b0")
    c.setLineDash([9, 7])
    line(3, "#fffde6")
  } else {
    line(47, "#548646")
    line(43, "#d1ab6d")
    line(39, "#fff2b4")
    line(36, "#2898a6")
    line(31, "#68e0cf")
    line(23, "#26bcca")
    line(12, "#259ac1")
    for (let i = 0; i < 80; i++) {
      const x = (i * 37 + time * (13 + (i % 7))) % 486
      oval(c, i % 3 ? "#b5ffed99" : "#eafff2", x, height(x) + (((i * 19) % 31) - 15), 1 + (i % 4), 0.75)
    }
  }
  c.restore()
  if (preview) return
  const x = 1006 - height(486),
    y = 348 + height(486) * 0.55556
  const fall = c.createLinearGradient(x, y - 10, x, y + 124)
  fall.addColorStop(0, "#83f9ef")
  fall.addColorStop(0.45, "#32c6dece")
  fall.addColorStop(1, "#46b3ff00")
  polygon(c, fall, x - 18, y + 9, x + 18, y - 11, x + 21, y + 123, x - 22, y + 123)
  for (let i = 0; i < 26; i++) {
    const a = ((i * 13) % 35) - 17,
      v = (time * 0.75 + i * 0.13) % 1
    oval(c, "rgba(198,255,253," + (0.8 - v * 0.8) + ")", x + a, y - a * 0.55 + v * 100, 1, 3 + v * 8)
  }
}

function mark(c: Context, tile: number, symbol: string, color: string) {
  const { x, y } = position(tile)
  oval(c, color, x, y, 15, 15)
  c.fillStyle = "#fffde4"
  c.textAlign = "center"
  c.font = "bold 22px system-ui"
  c.fillText(symbol, x, y + 7)
}

function stamp(c: Context, tile: number, kind: Kind, time: number, scale = 1, growth = 1) {
  const { x, y } = position(tile)
  c.save()
  c.translate(x + (kind === "tower" ? 8 : 0), y + (kind === "field" ? 0 : 10))
  if (kind === "tower") c.scale(0.72, 0.72)
  c.scale(scale, scale)
  sprite(c, kind, time, tile, growth)
  c.restore()
}

function shelter(world: World, i: number) {
  const home = world.homes[i % world.homes.length]!
  return world.displaced.includes(home) ? (world.homes.find((h) => !world.displaced.includes(h)) ?? 0) : home
}

function villagers(c: Context, world: World, previous: World, t: number, time: number) {
  for (let i = 0; i < world.population; i++) {
    const old = position(shelter(previous, i)),
      dest = position(shelter(world, i))
    const progress = clamp(t * 1.25 - (i % 4) * 0.08)
    const angle = i * 1.7 + Math.sin(time * 0.6 + i) * 0.62
    c.save()
    c.translate(
      mix(old.x, dest.x, progress) + Math.cos(angle) * 37,
      mix(old.y, dest.y, progress) + Math.sin(angle) * 16 + 9,
    )
    sprite(c, "person", time, i)
    c.restore()
  }
}

function atmosphere(c: Context, world: World, previous: World, time: number, t: number) {
  const light = (w: World) => (storm(w.season) ? 0.24 : storm(w.season + 1) ? 0.12 : 0)
  const shade = mix(light(previous), light(world), t)
  const haze = c.createRadialGradient(520, 348, 185, 520, 348, 510)
  haze.addColorStop(0, "rgba(27,40,98," + shade + ")")
  haze.addColorStop(1, "rgba(27,40,98,0)")
  c.save()
  c.translate(520, 348)
  c.scale(1, 0.68)
  c.translate(-520, -348)
  c.fillStyle = haze
  c.fillRect(0, -170, 1040, 1040)
  c.restore()
  if (storm(world.season)) {
    for (let i = 0; i < 150; i++) {
      const x = (i * 173 - ((time * 60) % 1040) + 1040) % 1040,
        y = (i * 79 + time * 300) % 760
      polygon(c, "#c5f3ff77", x, y, x + 1.6, y, x - 3, y + 13)
    }
  }
  for (let i = 0; i < 28; i++) {
    const x = 115 + ((i * 139) % 805) + Math.sin(time + i) * 8
    const y = 340 + Math.cos(time * 0.71 + i) * 18 + (((i * 87) % 300) - 150)
    glow(c, x, y, 9, "#fff39480")
    oval(c, "#fff6a8", x, y, 1.7, 1.7)
  }
}

export function draw(display: Display, now: number, reduced: boolean, c = mainContext) {
  const { world, previous, choices, action, preview, from, inspected } = display
  const time = reduced ? 0 : now / 1000
  const t = reduced ? 1 : clamp((now - display.since) / 1450)
  const ease = t * t * (3 - 2 * t)
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.clearRect(0, 0, scene.width, scene.height)
  c.drawImage(base, 0, 0)
  c.scale(resolution, resolution)
  for (const home of world.homes) {
    const a = position(home)
    const distance = (tile: number) =>
      Math.abs((tile % 9) - (home % 9)) + Math.abs(Math.floor(tile / 9) - Math.floor(home / 9))
    const nearest = world.farms.reduce((best, tile) => (distance(tile) < distance(best) ? tile : best))
    const b = position(nearest)
    c.beginPath()
    c.moveTo(a.x, a.y + 8)
    c.bezierCurveTo(a.x + 39, a.y + 40, b.x - 47, b.y - 17, b.x, b.y)
    c.lineWidth = 9
    c.strokeStyle = "#dfb870ac"
    c.stroke()
    c.lineWidth = 3
    c.strokeStyle = "#ffe8a993"
    c.setLineDash([4, 9])
    c.stroke()
    c.setLineDash([])
  }
  stream(c,
    world.river.map((row, i) => mix(previous.river[i]!, row, ease)),
    time,
  )
  const forecast = preview ?? world
  for (const tile of forecast.flooded) {
    diamond(c, tile, "#2097c488")
    const { x, y } = position(tile)
    for (let i = 0; i < 3; i++) oval(c, "#bdffff", x + Math.sin(i * 7 + time) * 9, y + i * 9 - 10, 11, 1.5)
  }
  if (action?.kind === "signal" && preview) stream(c, preview.river, time, true)
  if (action?.kind === "forest") {
    for (const tile of tiles) {
      if (
        Math.abs((tile % 9) - (action.tile % 9)) +
          Math.abs(Math.floor(tile / 9) - Math.floor(action.tile / 9)) ===
        1
      ) {
        diamond(c, tile, "#c9ffaf80", 0.95)
      }
    }
  }
  for (const tile of choices) {
    diamond(c, tile, "#ffffc936", 0.93)
    if (choices.length > 6) {
      const { x, y } = position(tile)
      oval(c, "#fffccdca", x, y, 4, 3)
    }
  }
  for (const tile of [inspected, from, action?.tile]) {
    if (tile == null) continue
    diamond(c, tile, "#fff0a6")
    diamond(c, tile, "#749e4d", 0.88)
  }
  for (const tile of tiles) {
    if (world.forests.includes(tile))
      stamp(c, tile, "forest", time, previous.forests.includes(tile) ? 1 : 0.2 + 0.8 * ease)
    if (world.farms.includes(tile)) {
      const growth = mix(+previous.irrigated.includes(tile), +world.irrigated.includes(tile), ease)
      stamp(c, tile, "field", time, previous.farms.includes(tile) ? 1 : 0.3 + 0.7 * ease, growth)
    }
    if (world.homes.includes(tile))
      stamp(c, tile, "home", time, previous.homes.includes(tile) ? 1 : clamp((t - 0.45) * 2))
    if (previous.homes.includes(tile) && !world.homes.includes(tile) && t < 0.45)
      stamp(c, tile, "home", time, 1 - t / 0.45)
    if (world.signal === tile) stamp(c, tile, "tower", time)
  }
  villagers(c, world, previous, t, time)
  atmosphere(c, world, previous, time, ease)
  if (action) {
    const kinds = { signal: "tower", farm: "field", move: "home", forest: "forest" } as const
    c.globalAlpha = 0.76
    stamp(c, action.tile, kinds[action.kind], time, 1, Number(preview?.irrigated.includes(action.tile)))
    c.globalAlpha = 1
  }
  for (const tile of [...forecast.homes, ...forecast.farms]) {
    const flooded = forecast.flooded.includes(tile) || forecast.river[tile % 9] === Math.floor(tile / 9)
    if (flooded) mark(c, tile, "!", "#b33824")
    else if (forecast.protectedTiles.includes(tile)) mark(c, tile, "✓", "#125944")
    else if (preview?.irrigated.includes(tile) && !world.irrigated.includes(tile)) mark(c, tile, "+", "#146981")
  }
  if (choices.length <= 6)
    for (const tile of choices) {
      if (tile !== action?.tile && !world.homes.includes(tile)) mark(c, tile, "+", "#163c49")
    }
}
