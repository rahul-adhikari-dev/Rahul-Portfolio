// Ridge lines in units of the scene height, so they keep their shape at any size.

const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}
const noise = (x: number, seed: number) => {
  const i = Math.floor(x)
  const f = x - i
  const u = f * f * (3 - 2 * f)
  return hash(i + seed * 57) * (1 - u) + hash(i + 1 + seed * 57) * u
}
const fbm = (x: number, seed: number, octaves: number) => {
  let sum = 0
  let amp = 0.5
  for (let o = 0; o < octaves; o++) {
    sum += amp * noise(x, seed + o)
    x *= 2.07
    amp *= 0.5
  }
  return sum
}

// Trisul's three summits, then Nanda Devi: offset from the sun's axis, height, slope.
const PEAKS = [
  [-0.36, 0.2, 0.62],
  [-0.2, 0.235, 0.8],
  [-0.07, 0.19, 0.75],
  [0.3, 0.27, 0.72],
  [-0.95, 0.12, 0.4],
  [-1.35, 0.09, 0.35],
]

/** x is measured from the sun's axis. Returns y, 0 at the top and 1 at the bottom. */
export function ridge(layer: number, x: number) {
  if (layer === 0) {
    let h = 0
    for (const [px, ph, slope] of PEAKS) h = Math.max(h, ph - Math.abs(x - px) * slope)
    return 0.71 - h - fbm(x * 9 + 40, 3, 5) * 0.085
  }
  if (layer === 1) return 0.735 - fbm(x * 3.1 + 80, 11, 5) * 0.19 - Math.max(0, x + 0.1) * 0.07
  if (layer === 2) return 0.8 - fbm(x * 2.2 + 21, 23, 4) * 0.2 + Math.max(0, x) * 0.03
  if (layer === 3) return 0.88 - fbm(x * 1.5 + 63, 31, 3) * 0.22 - Math.max(0, x) * 0.07
  if (layer === 4) return 0.95 - fbm(x * 1.1 + 12, 47, 3) * 0.17 + Math.sin(x * 1.7) * 0.02
  return 0.985 - fbm(x * 0.9 + 5, 59, 2) * 0.09
}

export const snowline = (x: number) => 0.555 + (fbm(x * 26 + 9, 71, 3) - 0.45) * 0.13

export { hash }

/** The same hills as an SVG path in a w x h box, for the small scenes further down the page. */
export function ridgePath(layer: number, w: number, h: number, from: number, scale = 1, lift = 0) {
  let d = `M0 ${h}`
  for (let px = 0; px <= w; px += 6) {
    d += `L${px} ${((ridge(layer, from + (px / h) * scale) + lift) * h).toFixed(1)}`
  }
  return `${d}L${w} ${h}Z`
}
