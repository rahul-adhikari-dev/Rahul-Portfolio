import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ridgePath } from './ridges'
import { reducedMotion } from './sky'
import npClosed from './assets/work/np-notch-closed.webp'
import npSystem from './assets/work/np-page-system.webp'
import npToday from './assets/work/np-page-today.webp'
import npTools from './assets/work/np-page-tools.webp'
import dwBrief from './assets/work/dw-brief.webp'
import dwAgents from './assets/work/dw-agents.webp'
import dwApps from './assets/work/dw-apps.webp'
import dwSleep from './assets/work/dw-sleep.webp'
import dwHealth from './assets/work/dw-health.webp'
import dwRuns from './assets/work/dw-runs.webp'
import swBroadsheet from './assets/work/sw-broadsheet.webp'
import swSwiss from './assets/work/sw-swiss.webp'
import swIndex from './assets/work/sw-index-card.webp'
import swField from './assets/work/sw-field-notes.webp'
import swLedger from './assets/work/sw-ledger.webp'
import swPoster from './assets/work/sw-poster.webp'
import inboxPoster from './assets/work/inbox-poster.webp'
import inbox from './assets/work/inbox.mp4'

function Blurb({ name, children, links }: { name: string; children: ReactNode; links: [string, string][] }) {
  return (
    <div className="blurb">
      <h3>{name}</h3>
      <p>{children}</p>
      <p className="links">
        {links.map(([label, href]) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
      </p>
    </div>
  )
}

function useInView<T extends Element>(threshold: number) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setSeen(true)
        io.disconnect()
      },
      { threshold },
    )
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [threshold])
  return [ref, seen] as const
}

const PAGES = [
  { name: 'System', src: npSystem, alt: 'NotchPulse System page: CPU, memory, network, battery, disk and top processes' },
  { name: 'Today', src: npToday, alt: 'NotchPulse Today page: calendar, Pomodoro timer and clipboard history' },
  { name: 'Tools', src: npTools, alt: 'NotchPulse Tools page: now playing, file shelf, quick toggles and coding agents' },
]
const HILLS = [0, 1, 2, 3, 4].map((l) => ridgePath(l, 1200, 520, -1.5, 1.05))

function NotchPulse() {
  const [ref, seen] = useInView<HTMLDivElement>(0.7)
  const [page, setPage] = useState(0)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (seen) setOpen(true)
  }, [seen])

  return (
    <article className="project notchpulse">
      <div className="mac" ref={ref}>
        <div className="screen">
          <svg viewBox="0 0 1200 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            {HILLS.map((d, i) => (
              <path key={i} d={d} fill={`var(--r${i})`} />
            ))}
          </svg>
          <div
            className="notch"
            data-open={open}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
            onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
          >
            <img className="ears" src={npClosed} alt="Closed notch showing CPU at 7% and memory at 79%" />
            {PAGES.map((p, i) => (
              <img key={p.name} className="page" data-on={i === page} src={p.src} alt={i === page ? p.alt : ''} />
            ))}
          </div>
        </div>
      </div>
      <div className="under">
        <Blurb
          name="NotchPulse"
          links={[
            ['Download', 'https://github.com/rahul-adhikari-dev/notchpulse/releases/latest'],
            ['Source', 'https://github.com/rahul-adhikari-dev/notchpulse'],
          ]}
        >
          Puts live CPU and memory either side of the MacBook notch, then opens into meetings, a timer,
          clipboard history and whatever your coding agents are up to. Free and open source, written in Swift.
        </Blurb>
        <div className="tabs" role="group" aria-label="NotchPulse pages">
          {PAGES.map((p, i) => (
            <button
              key={p.name}
              aria-pressed={open && i === page}
              onClick={() => {
                setOpen(!(open && i === page))
                setPage(i)
              }}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>
    </article>
  )
}

function Drainwatch() {
  return (
    <article className="project drainwatch">
      <Blurb name="Drainwatch" links={[['Visit Drainwatch', 'https://getdrainwatch.vercel.app']]}>
        Tells you what is draining your Mac, in percent per hour, for each app and each AI agent. It also keeps an eye
        on the night: how much was lost while the lid was shut, and what kept waking it up.
      </Blurb>
      <div className="receipts">
        <div>
          <img src={dwBrief} width="704" height="248" loading="lazy" alt="3 hours 5 minutes left at 54%" />
          <img src={dwApps} width="704" height="518" loading="lazy" alt="Apps ranked by battery use per hour" />
          <img src={dwHealth} width="704" height="196" loading="lazy" alt="Battery health 87%, 350 cycles, 30°C" />
        </div>
        <div>
          <img src={dwAgents} width="704" height="308" loading="lazy" alt="AI agents ranked by battery use per hour" />
          <img src={dwSleep} width="704" height="310" loading="lazy" alt="Lost 1% over 12 hours 46 minutes asleep, woke 90 times" />
          <img src={dwRuns} width="704" height="382" loading="lazy" alt="Three agent runs with how long each has been going" />
        </div>
      </div>
    </article>
  )
}

const SLIDES: [string, string][] = [
  [swLedger, 'Ledger'],
  [swIndex, 'Index card'],
  [swSwiss, 'Swiss'],
  [swBroadsheet, 'Broadsheet'],
  [swPoster, 'Poster'],
  [swField, 'Field notes'],
]

function Swipesetter() {
  const [ref, seen] = useInView<HTMLDivElement>(0.45)
  const [picked, setPicked] = useState<number | null>(null)
  return (
    <article className="project swipesetter">
      <div className="fan" ref={ref} data-open={seen}>
        {SLIDES.map(([src, name], i) => (
          <button
            key={name}
            style={{ '--i': i - (SLIDES.length - 1) / 2 } as CSSProperties}
            aria-pressed={picked === i}
            aria-label={`${name} template`}
            onClick={() => setPicked(picked === i ? null : i)}
          >
            <img src={src} width="540" height="675" loading="lazy" alt="" />
          </button>
        ))}
      </div>
      <Blurb name="Swipesetter" links={[['Visit Swipesetter', 'https://swipesetter.vercel.app']]}>
        Write a post once and get an Instagram carousel, a TikTok carousel, a LinkedIn PDF and a short video out of it.
        It also records your screen and does the zooming for you. A Mac app, set in any of these templates.
      </Blurb>
    </article>
  )
}

const STAGES = [
  ['Postgres', 'An order is written'],
  ['Debezium', 'Spots it in the write-ahead log'],
  ['Kafka', 'Queues it as an event'],
  ['Bronze', 'Keeps every event'],
  ['Silver', 'Keeps the latest state'],
  ['Gold', 'Adds it all up'],
]
type Drop = { id: number; stage: number; order: number; amount: number }

function LakeRun() {
  const box = useRef<HTMLOListElement>(null)
  const [drops, setDrops] = useState<Drop[]>([])
  const [events, setEvents] = useState(0)
  const [silver, setSilver] = useState<Record<number, number>>({})
  const [gold, setGold] = useState(0)
  const nextId = useRef(1)
  const orders = useRef<number[]>([])
  const table = useRef<Record<number, number>>({})
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const send = (order: number, amount: number) => {
    const id = nextId.current++
    const pace = reducedMotion.matches ? 60 : 480
    setDrops((d) => [...d, { id, stage: 0, order, amount }])
    for (let stage = 1; stage <= STAGES.length; stage++) {
      timers.current.push(
        window.setTimeout(() => {
          setDrops((d) =>
            stage === STAGES.length ? d.filter((x) => x.id !== id) : d.map((x) => (x.id === id ? { ...x, stage } : x)),
          )
          if (stage === 3) setEvents((n) => n + 1)
          if (stage === 4) {
            table.current = { ...table.current, [order]: amount }
            setSilver(table.current)
          }
          if (stage === 5) setGold(Object.values(table.current).reduce((a, b) => a + b, 0))
        }, stage * pace),
      )
    }
  }

  const place = () => {
    orders.current.push(200 + Math.round(Math.random() * 16) * 50)
    send(orders.current.length, orders.current.at(-1)!)
  }
  const edit = () => {
    const i = orders.current.length - 1
    orders.current[i] += 100
    send(i + 1, orders.current[i])
  }

  const rows = Object.keys(silver).length
  const readout = [
    null,
    null,
    null,
    `${events} ${events === 1 ? 'event' : 'events'}`,
    `${rows} ${rows === 1 ? 'order' : 'orders'}`,
    `₹${gold.toLocaleString('en-IN')}`,
  ]

  return (
    <article className="project lakerun">
      <div className="under">
        <Blurb name="LakeRun" links={[['Source', 'https://github.com/rahul-adhikari-dev/lakerun']]}>
          A whole lakehouse that runs on one laptop. Changes stream out of Postgres and settle into Iceberg tables you
          can query with DuckDB. Here is a toy version: place an order, then change it, and see which numbers move.
        </Blurb>
        <div className="tabs">
          <button onClick={place}>Place an order</button>
          <button onClick={edit} disabled={rows === 0}>
            Change the last order
          </button>
        </div>
      </div>
      <ol className="terraces" ref={box}>
        {STAGES.map(([name, what], i) => (
          <li key={name} style={{ '--i': i } as CSSProperties} data-wet={drops.some((d) => d.stage === i)}>
            <strong>{name}</strong>
            <span>{what}</span>
            {readout[i] && <output>{readout[i]}</output>}
          </li>
        ))}
        {drops.map((d) => {
          const el = box.current?.children[d.stage] as HTMLElement | undefined
          return (
            <span
              key={d.id}
              className="drop"
              aria-hidden="true"
              style={{ transform: `translate(${(el?.offsetLeft ?? 0) + 16}px, ${el?.offsetTop ?? 0}px)` }}
            >
              #{d.order} ₹{d.amount}
            </span>
          )
        })}
      </ol>
    </article>
  )
}

function KnowledgeInbox() {
  return (
    <article className="project inbox">
      <video src={inbox} poster={inboxPoster} controls muted loop playsInline preload="none" width="1280" height="800" aria-label="Saving a note and a link, then asking questions about them" />
      <Blurb name="Knowledge Inbox" links={[['Source', 'https://github.com/rahul-adhikari-dev/ai-knowlege-inbox']]}>
        Save notes and links, then ask questions about them. Every answer points at the excerpts it came from, so you
        can check it. FastAPI and pgvector behind, React in front.
      </Blurb>
    </article>
  )
}

export function Work() {
  return (
    <section id="work" className="work" aria-labelledby="work-title">
      <h2 id="work-title">Lately I’ve been making</h2>
      <NotchPulse />
      <Drainwatch />
      <Swipesetter />
      <LakeRun />
      <KnowledgeInbox />
    </section>
  )
}
