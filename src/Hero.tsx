import { useEffect, useRef, useState } from 'react'
import { colors, darkness, getRotation, onSky, reducedMotion, settle, stop, toggle, turnTo } from './sky'
import { hash, ridge, snowline } from './ridges'

type Light = { x: number; y: number; r: number; on: number; phase: number }

const LAST = 5

export function Hero() {
  const section = useRef<HTMLElement>(null)
  const back = useRef<HTMLCanvasElement>(null)
  const front = useRef<HTMLCanvasElement>(null)
  const lamps = useRef<HTMLCanvasElement>(null)
  const orb = useRef<HTMLButtonElement>(null)
  const intro = useRef<HTMLParagraphElement>(null)
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    const host = section.current!
    const cv = [back.current!, front.current!, lamps.current!]
    const [bg, fg, lg] = cv.map((c) => c.getContext('2d')!)
    let W = 0
    let H = 0
    let axis = 0
    let radius = 0
    let size = 0
    let lines: Float32Array[] = []
    let lights: Light[] = []
    let visible = true
    let frame = 0
    let last = 0
    const STEP = 3
    const glow = document.createElement('canvas')
    glow.width = glow.height = 48
    const gc = glow.getContext('2d')!
    const halo = gc.createRadialGradient(24, 24, 0, 24, 24, 24)
    halo.addColorStop(0, 'rgba(255,190,77,.75)')
    halo.addColorStop(0.35, 'rgba(255,190,77,.22)')
    halo.addColorStop(1, 'rgba(255,190,77,0)')
    gc.fillStyle = halo
    gc.fillRect(0, 0, 48, 48)

    const layout = () => {
      W = host.clientWidth
      H = host.clientHeight
      const dpr = Math.min(devicePixelRatio, 2)
      for (const c of cv) {
        c.width = W * dpr
        c.height = H * dpr
        c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      const narrow = W < 760
      axis = W * (narrow ? 0.68 : 0.76)
      radius = H * (narrow ? 0.33 : 0.46)
      size = Math.min(H * 0.105, W * 0.13)
      lines = Array.from({ length: LAST + 1 }, (_, i) => {
        const pts = new Float32Array(Math.ceil(W / STEP) + 2)
        // On phones the text needs more of the near hills to stand on.
        const lift = narrow ? [0, 0, 0.01, 0.055, 0.085, 0][i] : 0
        for (let k = 0; k < pts.length; k++) pts[k] = (ridge(i, (k * STEP - axis) / H) - lift) * H
        return pts
      })
      placeLights()
      draw()
      drawLights(0)
    }

    const at = (layer: number, x: number) => lines[layer][Math.min(lines[layer].length - 1, Math.max(0, Math.round(x / STEP)))]

    // Hill towns: lamps gather in clusters, and only where a nearer ridge doesn't hide them.
    const placeLights = () => {
      lights = []
      const text = intro.current!
      const textTop = text.offsetTop - 14
      const textRight = text.offsetLeft + text.offsetWidth + 24
      for (let town = 0; town < Math.max(12, W / 62); town++) {
        const layer = 2 + Math.floor(hash(town + 3) * 3)
        const cx = hash(town * 7.3 + 1) * W
        const spread = 26 + hash(town * 3.1) * 90
        const count = 7 + hash(town * 5.7) * 24
        for (let n = 0; n < count; n++) {
          const k = town * 100 + n
          const x = cx + (hash(k) + hash(k + 0.5) - 1) * spread
          if (x < 0 || x > W) continue
          const y = at(layer, x) + 5 + hash(k + 0.2) ** 1.5 * H * 0.075
          // Keep the slope behind the introduction dark so the text stays readable.
          let hidden = y > textTop && x < textRight
          for (let l = layer + 1; l <= LAST; l++) if (y > at(l, x) - 2) hidden = true
          if (!hidden) lights.push({ x, y, r: 0.7 + hash(k + 0.7) * 0.95, on: 0.5 + hash(k + 0.9) * 0.4, phase: hash(k + 0.4) * 6.3 })
        }
      }
    }

    const fill = (ctx: CanvasRenderingContext2D, layer: number, color: string, dy = 0) => {
      const pts = lines[layer]
      ctx.beginPath()
      ctx.moveTo(0, H)
      for (let k = 0; k < pts.length; k++) ctx.lineTo(k * STEP, pts[k] + dy)
      ctx.lineTo(W + STEP, H)
      ctx.closePath()
      ctx.fillStyle = color
      ctx.fill()
    }

    const orbAt = (angle: number) => [axis + radius * Math.sin(angle), H * 0.72 - radius * Math.cos(angle)]

    const draw = () => {
      const t = darkness()
      const shift = Math.min(scrollY, H)

      const sky = bg.createLinearGradient(0, 0, 0, H * 0.74)
      sky.addColorStop(0, colors['--sky-top'])
      sky.addColorStop(1, colors['--sky-low'])
      bg.fillStyle = sky
      bg.fillRect(0, 0, W, H)

      if (t > 0.6) {
        bg.fillStyle = '#dfe4ff'
        for (let s = 0; s < 130; s++) {
          bg.globalAlpha = Math.min(1, (t - 0.6) * 2.5) * (0.2 + hash(s + 900) * 0.6)
          const r = 0.5 + hash(s + 400) * 0.8
          bg.fillRect(hash(s + 700) * W, hash(s + 500) * H * 0.6, r * 1.6, r * 1.6)
        }
        bg.globalAlpha = 1
      }

      const [sx, sy] = orbAt(getRotation())
      const [mx, my] = orbAt(getRotation() + Math.PI)
      bg.fillStyle = t < 0.5 ? colors['--orb'] : '#ff5a3c'
      bg.beginPath()
      bg.arc(sx, sy, size, 0, 7)
      bg.fill()
      bg.save()
      bg.beginPath()
      bg.arc(mx, my, size * 0.8, 0, 7)
      bg.clip()
      bg.fillStyle = '#f6efd8'
      bg.fillRect(mx - size, my - size, size * 2, size * 2)
      bg.fillStyle = '#ded5bb'
      for (const [cx, cy, r] of [[-0.3, -0.2, 0.2], [0.2, 0.25, 0.27], [0.3, -0.35, 0.12], [-0.25, 0.42, 0.1]]) {
        bg.beginPath()
        bg.arc(mx + cx * size, my + cy * size, r * size, 0, 7)
        bg.fill()
      }
      bg.restore()

      // Far range, with snow above an uneven line.
      const far = shift * 0.16
      fill(bg, 0, colors['--r0'], far)
      bg.beginPath()
      const top = lines[0]
      for (let k = 0; k < top.length; k++) bg.lineTo(k * STEP, top[k] + far)
      for (let k = top.length - 1; k >= 0; k--) {
        bg.lineTo(k * STEP, Math.max(top[k], snowline((k * STEP - axis) / H) * H) + far)
      }
      bg.fillStyle = colors['--snow']
      bg.fill()

      fg.clearRect(0, 0, W, H)
      for (let l = 1; l <= 4; l++) {
        const dy = shift * [0, 0.11, 0.07, 0.035, 0][l]
        fill(fg, l, colors[`--r${l}`], dy)
        if (l < 3) continue
        // Terraced fields: each step follows the ridge, flattening as it goes down.
        fg.strokeStyle = colors[`--r${l - 1}`]
        fg.lineWidth = 1
        for (let n = 1; n < 13; n++) {
          fg.globalAlpha = 0.6 * (1 - n / 13)
          fg.beginPath()
          const pts = lines[l]
          for (let k = 0; k < pts.length; k += 2) {
            const x = k * STEP
            const wob = Math.sin(x * 0.011 + n * 0.8 + l) * 4 + Math.sin(x * 0.031 + n * 1.7) * 1.6
            fg.lineTo(x, pts[k] + dy + n * n * 0.42 + n * 6 + wob)
          }
          fg.stroke()
        }
        fg.globalAlpha = 1
      }
      fill(fg, LAST, colors['--bg'])

      // The handle rides on whichever of sun or moon is up.
      const [ox, oy] = my < sy ? [mx, my] : [sx, sy]
      const handle = orb.current!
      handle.style.transform = `translate(${ox}px, ${oy}px) translate(-50%, -50%)`
      handle.style.setProperty('--size', `${size * 2.3}px`)
      handle.dataset.up = String(oy < H * 0.6)
      if (t > 0.45) wake()
      else lg.clearRect(0, 0, W, H)
    }

    const drawLights = (now: number) => {
      const t = darkness()
      lg.clearRect(0, 0, W, H)
      if (t < 0.45) return
      const shift = Math.min(scrollY, H)
      for (const l of lights) {
        const a = Math.min(1, Math.max(0, (t - l.on) * 14))
        if (!a) continue
        const flicker = 0.78 + 0.22 * Math.sin(now * 0.0011 + l.phase * 5)
        lg.globalAlpha = a * flicker * 0.6
        const g = l.r * 13
        lg.drawImage(glow, l.x - g / 2, l.y + shift * 0.04 - g / 2, g, g)
        lg.fillStyle = '#ffd98f'
        lg.globalAlpha = a * flicker
        lg.beginPath()
        lg.arc(l.x, l.y + shift * 0.04, l.r, 0, 7)
        lg.fill()
      }
      // One car, on its way home along the nearest hill.
      const x = W * 1.05 - ((now * 0.018) % (W * 1.15))
      const y = at(4, x) + 24 + Math.sin(x * 0.012) * 7
      if (t > 0.8 && y < at(LAST, x) - 4) {
        const beam = lg.createLinearGradient(x, 0, x - 46, 0)
        beam.addColorStop(0, 'rgba(255,236,190,.55)')
        beam.addColorStop(1, 'rgba(255,236,190,0)')
        lg.globalAlpha = 1
        lg.fillStyle = beam
        lg.beginPath()
        lg.moveTo(x, y)
        lg.lineTo(x - 46, y - 5)
        lg.lineTo(x - 46, y + 8)
        lg.fill()
        lg.fillStyle = '#fff3d2'
        lg.fillRect(x - 1, y - 1, 2.4, 2.4)
        lg.fillStyle = '#ff5a3c'
        lg.fillRect(x + 7, y - 1, 1.8, 1.8)
      }
      lg.globalAlpha = 1
    }

    const tick = (now: number) => {
      frame = 0
      if (!visible || darkness() < 0.45) return
      if (now - last > 40) {
        last = now
        drawLights(now)
      }
      if (!reducedMotion.matches) frame = requestAnimationFrame(tick)
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    let queued = 0
    const onScroll = () => {
      if (!visible || queued) return
      queued = requestAnimationFrame(() => {
        queued = 0
        draw()
      })
    }

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) draw()
    })
    io.observe(host)
    const ro = new ResizeObserver(layout)
    ro.observe(host)
    const off = onSky(() => visible && W && draw())
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      io.disconnect()
      ro.disconnect()
      off()
      removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
      cancelAnimationFrame(queued)
    }
  }, [])

  const drag = useRef<{ angle: number; rot: number; moved: number; x: number; y: number } | null>(null)
  const home = useRef(0)
  const swallowClick = useRef(false)

  const angleOf = (e: React.PointerEvent) => {
    const box = section.current!.getBoundingClientRect()
    const narrow = box.width < 760
    return Math.atan2(e.clientX - box.left - box.width * (narrow ? 0.68 : 0.76), box.top + box.height * 0.72 - e.clientY)
  }

  return (
    <section className="hero" ref={section} aria-label="Introduction">
      <canvas ref={back} aria-hidden="true" />
      <h1 className="name">
        <span>Rahul</span> <span>Adhikari</span>
      </h1>
      <canvas ref={front} aria-hidden="true" />
      <canvas ref={lamps} aria-hidden="true" />

      <button
        ref={orb}
        className="orb"
        aria-label="Switch between day and night"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          stop()
          home.current = getRotation()
          drag.current = { angle: angleOf(e), rot: getRotation(), moved: 0, x: e.clientX, y: e.clientY }
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d) return
          d.moved = Math.max(d.moved, Math.hypot(e.clientX - d.x, e.clientY - d.y))
          if (d.moved < 5) return
          const angle = angleOf(e)
          let by = angle - d.angle
          if (by > Math.PI) by -= Math.PI * 2
          if (by < -Math.PI) by += Math.PI * 2
          d.angle = angle
          d.rot += by
          turnTo(d.rot)
          setTouched(true)
        }}
        onPointerUp={() => {
          swallowClick.current = (drag.current?.moved ?? 0) >= 5
          drag.current = null
          if (swallowClick.current) settle(home.current)
        }}
        onPointerCancel={() => {
          drag.current = null
          settle(home.current)
        }}
        onClick={() => {
          if (swallowClick.current) {
            swallowClick.current = false
            return
          }
          setTouched(true)
          toggle()
        }}
      >
        {!touched && <span className="hint">Drag me down</span>}
      </button>

      <p className="intro" ref={intro}>
        Software engineer from Uttarakhand, India. I make small Mac apps, and the data systems that sit behind much
        bigger things.
      </p>
    </section>
  )
}
