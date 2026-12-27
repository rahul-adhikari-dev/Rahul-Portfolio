import { useEffect, useSyncExternalStore } from 'react'
import { Early } from './Early'
import { Hero } from './Hero'
import { Work } from './Work'
import { ridgePath } from './ridges'
import { isNight, onTheme, toggle } from './sky'

function SkySwitch() {
  const night = useSyncExternalStore(onTheme, isNight)
  return (
    <button className="switch" role="switch" aria-checked={night} aria-label="Night" onClick={toggle}>
      <span className="wheel" aria-hidden="true">
        <i className="sun" />
        <i className="moon" />
      </span>
      <svg viewBox="0 0 64 36" aria-hidden="true">
        <path d="M0 30 14 21l8 5 12-9 11 8 8-4 11 7v8H0z" fill="var(--r3)" />
      </svg>
    </button>
  )
}

const FOOT = [1, 3, 4].map((l, i) => ridgePath(l, 1600, 420, -1.9 + i * 0.4, 1.1, [-0.46, -0.52, -0.48][i]))

export function App() {
  useEffect(() => {
    // The browser looks for #work before React has rendered it.
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <>
      <a className="skip" href="#work">
        Skip to work
      </a>
      <header>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>
      <SkySwitch />
      <main>
        <Hero />
        <Work />
        <Early />
        <section id="about" className="about" aria-labelledby="about-title">
          <h2 id="about-title">About</h2>
          <div className="story">
            <p>
              The last version of this site called me an aspiring MERN developer in the final year of a BCA. That was
              early 2024, and most of what I had to show was clones of other people’s shops.
            </p>
            <p>
              Now I work on real-time trading dashboards and async FastAPI services at Quantplay. In my own time I make
              Mac apps, usually because something on my own Mac annoyed me first.
            </p>
            <p>
              I’m from Uttarakhand, which is where the hills come from. After dark, the towns on the slopes light up
              just like that.
            </p>
          </div>
          <dl>
            <dt>Interfaces</dt>
            <dd>React, TypeScript, Next.js, Svelte, Swift</dd>
            <dt>Services</dt>
            <dd>Python, FastAPI, Node.js, PostgreSQL</dd>
            <dt>Data</dt>
            <dd>Kafka, Debezium, Iceberg, DuckDB, pgvector</dd>
            <dt>Shipping</dt>
            <dd>Docker, AWS, GitHub Actions, Playwright, Vitest</dd>
          </dl>
        </section>
      </main>
      <footer id="contact">
        <h2>Building something? Write to me.</h2>
        <a className="mail" href="mailto:rahuladhikari9582@gmail.com">
          rahuladhikari9582<wbr />@gmail.com
        </a>
        <p className="links">
          <a href="https://github.com/rahul-adhikari-dev">GitHub</a>
          <a href="https://linkedin.com/in/rahul-adhikari-3a6b1b239">LinkedIn</a>
          <a href="https://instagram.com/heyrahuladhikari">Instagram</a>
        </p>
        <div className="foothills">
          <svg viewBox="0 0 1600 420" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
            {FOOT.map((d, i) => (
              <path key={i} d={d} fill={`var(--r${[1, 3, 4][i]})`} />
            ))}
          </svg>
          <p lang="hi">राहुल अधिकारी</p>
        </div>
      </footer>
    </>
  )
}
