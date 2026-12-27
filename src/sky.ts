// The whole site hangs off one number: how far the sky has turned.
// 0 is midday, PI is midnight, and it can keep turning in either direction.

type RGB = [number, number, number]

const STOPS: Record<string, [string, string, string]> = {
  // name: day, dusk, night
  '--sky-top': ['#b5d8e8', '#54488a', '#0d1332'],
  '--sky-low': ['#edf5f4', '#f4a07c', '#2b356f'],
  '--r0': ['#a9c8d6', '#b57a9c', '#303c7c'],
  '--r1': ['#83afbb', '#8c5b8d', '#242e65'],
  '--r2': ['#528c90', '#60447a', '#1b2452'],
  '--r3': ['#2b6a61', '#3e3263', '#131a40'],
  '--r4': ['#17483f', '#28204b', '#0c1230'],
  '--snow': ['#ffffff', '#ffd3c2', '#7480bd'],
  '--bg': ['#edf4f3', '#cf97a4', '#151b3d'],
  '--orb': ['#e2264d', '#ff5a3c', '#f6efd8'],
}

const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB
const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const gam = (c: number) =>
  Math.round(255 * Math.min(1, Math.max(0, c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)))

function toLab(h: string): RGB {
  const [r, g, b] = hex(h).map(lin)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

function toCss([L, a, b]: RGB) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return `rgb(${gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)}, ${gam(
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
  )}, ${gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)})`
}

const LAB = Object.entries(STOPS).map(([k, v]) => [k, v.map(toLab)] as const)

export const colors: Record<string, string> = {}
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

let rot = 0
let night = false
let frame = 0
const drawers = new Set<() => void>()
const themeListeners = new Set<() => void>()

/** 0 at midday, 1 at midnight. */
export const darkness = () => (1 - Math.cos(rot)) / 2
export const getRotation = () => rot
export const isNight = () => night

export function onSky(fn: () => void) {
  drawers.add(fn)
  return () => void drawers.delete(fn)
}
export function onTheme(fn: () => void) {
  themeListeners.add(fn)
  return () => void themeListeners.delete(fn)
}

export function turnTo(next: number) {
  rot = next
  const t = darkness()
  const root = document.documentElement
  const i = t < 0.5 ? 0 : 1
  const f = (t - i * 0.5) * 2
  for (const [name, stops] of LAB) {
    const a = stops[i]
    const b = stops[i + 1]
    colors[name] = toCss([0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * f) as RGB)
    root.style.setProperty(name, colors[name])
  }
  root.style.setProperty('--turn', `${rot}rad`)
  // A low sun stretches shadows, so it stretches the name too.
  root.style.setProperty('--low-sun', String(1 - Math.abs(Math.cos(rot))))
  root.dataset.page = t > 0.55 ? 'night' : 'day'
  root.dataset.sky = t > 0.36 ? 'night' : 'day'
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', colors['--sky-top'])

  const nowNight = t > 0.5
  if (nowNight !== night) {
    night = nowNight
    themeListeners.forEach((fn) => fn())
  }
  drawers.forEach((fn) => fn())
}

export function stop() {
  cancelAnimationFrame(frame)
}

export function glideTo(target: number, ms: number) {
  stop()
  if (reducedMotion.matches) return turnTo(target)
  const from = rot
  const start = performance.now()
  const step = (now: number) => {
    const p = Math.min(1, Math.max(0, (now - start) / ms))
    const e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2
    turnTo(from + (target - from) * e)
    if (p < 1) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
}

function remember(isDark: boolean) {
  try {
    localStorage.setItem('sky', isDark ? 'night' : 'day')
  } catch {
    // Private windows can refuse storage; the theme still works for this visit.
  }
}

/** Let go of the sun: a third of the way down is enough to finish the trip, otherwise it goes back up. */
export function settle(from: number) {
  const home = Math.round(from / Math.PI)
  const turned = rot / Math.PI - home
  const half = home + Math.sign(turned) * Math.floor(Math.abs(turned) + 0.7)
  remember(Math.abs(half) % 2 === 1)
  glideTo(half * Math.PI, 700)
}

export function toggle() {
  const half = Math.round(rot / Math.PI) + 1
  remember(Math.abs(half) % 2 === 1)
  glideTo(half * Math.PI, 1700)
}

export function start() {
  let saved: string | null = null
  try {
    saved = localStorage.getItem('sky')
  } catch {
    saved = null
  }
  const dark = saved ? saved === 'night' : matchMedia('(prefers-color-scheme: dark)').matches
  const target = dark ? Math.PI : 0
  if (reducedMotion.matches || scrollY > 100) return turnTo(target)
  turnTo(target - Math.PI * 0.56)
  glideTo(target, 2200)
}
