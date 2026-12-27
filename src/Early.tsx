import { useRef, useState } from 'react'
import codeswear from './assets/early/codeswear.webp'
import playtube from './assets/early/playtube.webp'
import nike from './assets/early/nike.webp'
import fitness from './assets/early/fitness.webp'
import cart from './assets/early/cart.webp'

const GH = 'https://github.com/rahul-adhikari-dev'
const ITEMS = [
  { name: 'Codeswear', what: 'Clothes shop on the MERN stack', img: codeswear, live: 'https://codeswear-frontend.vercel.app/product', code: `${GH}/CodeswearFrontend` },
  { name: 'PlayTube', what: 'YouTube clone in React', img: playtube, live: 'https://play-tube.vercel.app/', code: `${GH}/PlayTube` },
  { name: 'Nike clone', what: 'Another shop, with filters this time', img: nike, live: 'https://nike-clone-rose.vercel.app/', code: `${GH}/NikeClone` },
  { name: 'FitnessGym', what: 'Gym site in plain HTML and JavaScript', img: fitness, live: 'https://rahul-adhikari-dev.github.io/FitnessGym/', code: `${GH}/FitnessGym` },
  { name: 'Shopping cart', what: 'Just the cart, done properly', img: cart, live: 'https://react-shopping-cart-beige.vercel.app/', code: `${GH}/ReactShoppingCart` },
]

export function Early() {
  const [shown, setShown] = useState<number | null>(null)
  const peek = useRef<HTMLDivElement>(null)
  return (
    <section className="early" aria-labelledby="early-title">
      <h2 id="early-title">Where I started</h2>
      <ul
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return
          const x = innerWidth * 0.62 + e.clientX * 0.04
          peek.current!.style.translate = `${x}px ${e.clientY - 90}px`
        }}
        onPointerLeave={() => setShown(null)}
      >
        {ITEMS.map((it, i) => (
          <li key={it.name} onPointerEnter={(e) => e.pointerType === 'mouse' && setShown(i)}>
            <a className="title" href={it.live}>
              {it.name}
            </a>
            <span>{it.what}</span>
            <a className="code" href={it.code} aria-label={`${it.name} source code`}>
              Source
            </a>
          </li>
        ))}
      </ul>
      <div className="peek" ref={peek} data-on={shown !== null} aria-hidden="true">
        {ITEMS.map((it, i) => (
          <img key={it.name} src={it.img} alt="" loading="lazy" data-on={i === shown} />
        ))}
      </div>
    </section>
  )
}
