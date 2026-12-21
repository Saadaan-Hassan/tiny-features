import { glow, oval, polygon } from "./sprites.js"

export function scatter(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

export function sky() {
  const canvas = document.querySelector<HTMLCanvasElement>("#sky")!
  const ctx = canvas.getContext("2d")!
  const w = (canvas.width = canvas.clientWidth),
    h = (canvas.height = canvas.clientHeight)
  const rand = scatter(78)
  for (let i = 0; i < 24; i++) {
    glow(ctx, rand() * w, rand() * h, rand() * w * 0.36, i % 3 ? "#21959416" : "#9b6bc82b")
  }
  for (let i = 0; i < (w * h) / 2600; i++) {
    const x = rand() * w,
      y = rand() * h,
      r = 0.4 + rand()
    oval(ctx, "#d4f9ff88", x, y, r, r)
    if (i % 23 === 0) {
      glow(ctx, x, y, 16, "#bffaff59")
      polygon(
        ctx,
        "#ffe9b4",
        x - 3,
        y,
        x - 0.6,
        y - 0.6,
        x,
        y - 5,
        x + 0.6,
        y - 0.6,
        x + 3,
        y,
        x + 0.6,
        y + 0.6,
        x,
        y + 5,
        x - 0.6,
        y + 0.6,
      )
    }
  }
}
