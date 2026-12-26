'use client'
import React, {
  useState as S,
  useEffect as E,
  useRef as R,
  lazy,
  Suspense,
} from 'react'
import {
  ArrowUpRight,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  Anchor,
  Camera,
  Compass,
  Users,
  ShieldCheck,
  Shell,
  MessagesSquare,
  Star,
  MapPin,
  Plus,
  Maximize2,
  Search,
  Waves,
} from 'lucide-react'
import { gsap } from 'gsap'
import { Header, Hero, Atmosphere, Logo } from './Hero'
import { api, Modal, Booking, Chat, Admin, Contact, Select } from './Forms'
import { defaults, species, slug, money, quote, extras, included } from './data'
import { routes } from './page'
import { references, kit } from './references'
const skins = [
  'Green-Sea-Turtle',
  'Manta-Ray',
  'Whale-Shark',
  'Blacktip-Reef-Shark',
  'Clownfish',
  'Dolphin',
  'Jellyfish',
  'Octopus',
  'Butterflyfish',
].map((name, i) => references('life', i)[0]?.src ?? '/marine/' + name + '.webp')
const Viewer = lazy(() => import('./Viewer'))
const Scene = lazy(() => import('./Scene'))
function Picture({ i, alt = '', className = '' }) {
  return (
    <div className={'photo ' + className}>
      <img
        loading="lazy"
        alt={alt}
        src={i === 9 ? '/reef.webp' : '/ocean.png'}
        style={
          i === 9
            ? {}
            : {
                position: 'absolute',
                width: '304%',
                height: '304%',
                maxWidth: 'none',
                top: -1 - 101 * Math.floor(i / 3) + '%',
                left: -1 - 101 * (i % 3) + '%',
              }
        }
      />
    </div>
  )
}
class SceneBoundary extends React.Component<any> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
function View({ mode, index, onPick, paused, poster }) {
  const interactive = mode !== 'map'
  const Display = interactive ? Viewer : Scene
  const background = interactive ? (
    <img
      className="render-poster"
      src={
        mode === 'kit'
          ? references(mode, index)[0].src
          : mode === 'life'
            ? skins[index]
            : '/planet/preview.webp'
      }
      alt={
        mode === 'kit'
          ? kit[index][0]
          : mode === 'life'
            ? String(species[index][0])
            : 'Australia from space'
      }
    />
  ) : (
    <Picture i={poster} />
  )
  let ref = R(null),
    [visible, V] = S(false)
  E(() => {
    let ob = new IntersectionObserver(([e]) => V(e.isIntersecting), {
      rootMargin: '200px',
    })
    ob.observe(ref.current)
    return () => ob.disconnect()
  }, [])
  return (
    <div className={'view ' + mode} ref={ref}>
      {visible && (
        <SceneBoundary fallback={background}>
          <Suspense fallback={<p>Loading scene…</p>}>
            <Display
              key={mode === 'globe' ? mode : index}
              mode={mode}
              index={index}
              pick={onPick}
              paused={paused}
              poster={background}
            />
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  )
}
function Heading({ label, children }) {
  return (
    <div className="heading">
      <div className="kicker">{label}</div>
      <h2>{children}</h2>
    </div>
  )
}
function Rail({ len, i, set }) {
  return (
    <div className="row">
      <button
        className="round"
        aria-label="Previous"
        onClick={() => set((i + len - 1) % len)}
      >
        <ChevronLeft />
      </button>
      <span>
        {i + 1} / {len}
      </span>
      <button
        className="round"
        aria-label="Next"
        onClick={() => set((i + 1) % len)}
      >
        <ChevronRight />
      </button>
    </div>
  )
}
function Tabs({ items, x, set }) {
  return (
    <div className="row tabs">
      {items.map((t, i) => (
        <button
          className={'choice ' + (i === x ? 'selected' : '')}
          aria-pressed={x === i}
          key={t}
          onClick={() => set(i)}
        >
          {t}
        </button>
      ))}
    </div>
  )
}
function Stats({ values, paused }) {
  let ref = R(null),
    [p, P] = S(0)
  E(() => {
    let a = { v: 0 },
      t,
      ob = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) {
          ob.disconnect()
          t = gsap.to(a, {
            v: 1,
            duration: paused ? 0 : 1.8,
            onUpdate: () => P(a.v),
          })
        }
      })
    ob.observe(ref.current)
    return () => {
      t?.kill()
      ob.disconnect()
    }
  }, [paused])
  return (
    <div ref={ref} className="stats">
      {values.map(([v, k]) => (
        <div key={String(k)}>
          <b
            style={{
              background:
                'conic-gradient(var(--a) ' + p * 100 + '%,#ffffff18 0)',
            }}
          >
            <span>{Math.round(v * p)}</span>
          </b>
          {k}
        </div>
      ))}
    </div>
  )
}
const benefits = [
  [
    Users,
    'Individual guidance',
    'Discuss your experience and goals before choosing an outing.',
  ],
  [Anchor, 'Equipment hire', 'Select a rental set or bring your own gear.'],
  [
    Compass,
    'Flexible itineraries',
    'Combine a favourite destination with a private guide.',
  ],
  [MapPin, 'Two coastlines', 'Compare the Coral Sea with the Indian Ocean.'],
  [
    Shell,
    'Wildlife first',
    'Observe from a distance and leave the reef as you found it.',
  ],
  [
    ShieldCheck,
    'Preparation',
    'Review prerequisites and ask about suitability before booking.',
  ],
]
const legal = {
  privacy: [
    'Privacy',
    'This preview stores submitted sample contact details, demo bookings and mailing list addresses in its site database. Use fictitious details. Administrators can see submissions. Remove an email via Unsubscribe. Motion and session preferences stay in this browser. When configured, test checkout, email and concierge requests go to the respective providers.',
  ],
  terms: [
    'Terms of use',
    'This is a portfolio demonstration. Prices, itineraries, staff, reviews and availability are illustrative. A demo booking does not reserve a real dive.',
  ],
  cancellation: [
    'Cancellations',
    'No payment is collected for a demo. Use the enquiry form to request removal of a sample booking. Live refund and weather policies have yet to be supplied.',
  ],
  accessibility: [
    'Accessibility',
    'Use Tab to move between controls and Escape to close a panel. Choose Light up reef for a stationary image. Use the pause control to stop animations. Each scene includes a text alternative or selector.',
  ],
}
const journalCovers = {
  5: ['ningaloo', 'Turquoise reef lagoon and white sand along the red desert coast'],
  4: ['firstdive', 'A dive instructor demonstrating the OK signal to a student in shallow water'],
}

function JournalPicture({ i }: { i: number }) {
  const cover = journalCovers[i]
  return (
    <div className="journal-cover">
      {cover ? (
        <img
          src={`/journal-${cover[0]}.webp`}
          srcSet={`/journal-${cover[0]}-small.webp 900w, /journal-${cover[0]}.webp 1817w`}
          sizes="(max-width: 719px) 96vw, (max-width: 1450px) 61vw, 900px"
          alt={cover[1]}
          loading="lazy"
          decoding="async"
        />
      ) : (
        <Picture i={i} />
      )}
    </div>
  )
}

function Article({ entry, close }) {
  let [p, P] = S(0)
  return (
    <Modal close={close}>
      <div className="meta">{entry[1]} · 1 min read</div>
      <h2>{entry[0]}</h2>
      <progress value={p} max="100" />
      <div
        className="article"
        onScroll={(e) => {
          let x = e.currentTarget
          P((x.scrollTop * 100) / (x.scrollHeight - x.clientHeight))
        }}
      >
        <JournalPicture i={entry[2]} />
        {entry.slice(3).map((t) => (
          <p key={t}>{t}</p>
        ))}
        <button
          className="txt"
          onClick={() =>
            navigator.clipboard.writeText(location.href).then(() => P(101))
          }
        >
          {p === 101 ? 'Link copied' : 'Copy article link'}
        </button>
      </div>
    </Modal>
  )
}
export default function App() {
  let [config, C] = S<any>(defaults),
    [panel, F] = S<any>(null),
    [paused, pause] = S(false),
    [region, site] = S(0),
    [animal, fish] = S(0),
    [gear, equip] = S(0),
    [tour, T] = S(0),
    [g, G] = S(0),
    [j, J] = S(0),
    [review, H] = S(0),
    [search, Q] = S(''),
    [weather, A] = S(''),
    [dive, D] = S(0),
    [guests, N] = S(1),
    [add, U] = S([]),
    [compare, compareSet] = S(false),
    [level, levelSet] = S(0),
    [away, Y] = S(false),
    [story, read] = S(false)
  let {
    dives,
    sites,
    crew,
    journal,
    packages,
    courses,
    faq,
    gallery,
    reviews,
  } = config
  let touch = R(0),
    track = R<any>(null)
  const kind = panel?.kind,
    i = panel?.index ?? 0,
    place = sites[region],
    specific = species[animal],
    trip = quote({ dive, guests, add }, config.prices, config.dives)
  function reload() {
    api('config')
      .then(C)
      .catch(() => {})
  }
  function close() {
    let y = panel?.from
    F(null)
    if (y !== undefined) history.replaceState(null, '', y)
  }
  function open(kind, index = 0, path = '', more = {}) {
    let from = panel?.from ?? location.pathname
    F({ kind, index, from, ...more })
    if (path) history.pushState(null, '', '/' + path)
  }
  function book(dive?, site?, custom = false) {
    open('booking', 0, 'booking', {
      dive,
      site,
      ...(custom ? { guests, add } : {}),
    })
  }
  function reveal(k, index, list) {
    open(
      k,
      index,
      k +
        '/' +
        slug(
          ({
            experiences: defaults.dives,
            destinations: defaults.sites,
            courses: defaults.courses,
            journal: defaults.journal,
          }[k] || list)[index][0],
        ),
    )
  }
  function jump(path) {
    let el = document.getElementById(path || 'home')
    if (el) {
      window.scrollTo({
        top: Math.max(
          0,
          el.getBoundingClientRect().top + scrollY - (path ? 74 : 0),
        ),
        behavior: paused ? 'instant' : 'smooth',
      })
      return true
    }
    return false
  }
  E(() => {
    reload()
    pause(matchMedia('(prefers-reduced-motion: reduce)').matches)
    function route() {
      let path = location.pathname.slice(1).replace(/\/$/, ''),
        [key, item] = path.split('/')
      F(null)
      if (!routes.includes(path)) {
        F({ kind: 'missing', from: '/' })
        return
      }
      if (key === 'booking' || key === 'admin' || legal[key])
        F({
          kind: key,
          from: '/',
          confirm: item
            ? new URLSearchParams(location.search).get('id') ||
              sessionStorage.lastBooking
            : null,
        })
      else if (item) {
        let list = {
          experiences: defaults.dives,
          destinations: defaults.sites,
          courses: defaults.courses,
          journal: defaults.journal,
        }[key]
        let index = list.findIndex((d) => slug(d[0]) === item)
        if (key === 'destinations') site(index)
        F({ kind: key, index, from: '/' + key })
      }
      if (!key) window.scrollTo({ top: 0, behavior: 'instant' })
      if (key && document.getElementById(key))
        requestAnimationFrame(() =>
          window.scrollTo({
            top:
              document.getElementById(key).getBoundingClientRect().top +
              scrollY -
              74,
            behavior: 'instant',
          }),
        )
    }
    function click(e) {
      let a = e.target.closest('a')
      if (
        !a ||
        e.defaultPrevented ||
        a.target ||
        e.metaKey ||
        e.ctrlKey ||
        a.origin !== location.origin ||
        a.className === 'skip'
      )
        return
      let p = a.pathname.slice(1)
      if (document.getElementById(p || 'home') || legal[p] || p === 'admin') {
        e.preventDefault()
        history.pushState(null, '', a.pathname)
        F(null)
        if (!jump(p)) route()
      }
    }
    function scroll() {
      Y(scrollY > innerHeight * 0.65)
    }
    route()
    scroll()
    addEventListener('popstate', route)
    addEventListener('click', click)
    addEventListener('scroll', scroll, { passive: true })
    return () => {
      removeEventListener('popstate', route)
      removeEventListener('click', click)
      removeEventListener('scroll', scroll)
    }
  }, [])
  E(() => {
    let obs = new IntersectionObserver((es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          obs.unobserve(e.target)
          if (!paused)
            gsap.fromTo(
              e.target,
              { y: 27, opacity: 0.12 },
              {
                opacity: 1,
                y: 0,
                duration: 0.85,
                clearProps: 'transform,opacity',
              },
            )
        }
      }),
    )
    document.querySelectorAll('.heading').forEach((e) => obs.observe(e))
    let handle = (e) => {
      if (paused || e.pointerType !== 'mouse') return
      let el = e.target.closest('.benefit,.btn')
      if (!el) return
      let r = el.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width - 0.5,
        y = (e.clientY - r.top) / r.height - 0.5
      el.style.transform = el.classList.contains('btn')
        ? 'translate(' + x * 8 + 'px,' + y * 7 + 'px)'
        : 'perspective(700px) rotateY(' +
          x * 9 +
          'deg) rotateX(' +
          -y * 9 +
          'deg)'
      el.onpointerleave = () => (el.style.transform = '')
    }
    document.addEventListener('pointermove', handle)
    return () => {
      obs.disconnect()
      document.removeEventListener('pointermove', handle)
    }
  }, [paused])
  E(() => {
    let fn = (e) => {
      if (kind === 'light' && ['ArrowLeft', 'ArrowRight'].includes(e.key))
        F((p) => ({
          ...p,
          index:
            (i + (e.key === 'ArrowLeft' ? -1 : 1) + gallery.length) %
            gallery.length,
        }))
    }
    addEventListener('keydown', fn)
    return () => removeEventListener('keydown', fn)
  }, [kind, i])
  let cats = (list) => ['All', ...new Set(list)],
    gc = cats(gallery.map((x) => x[2])),
    jc = cats(journal.map((x) => x[1]))
  function selectScene(p) {
    site(p)
    A('')
  }
  function shift(n) {
    T(n)
    track.current.scrollTo({
      left:
        track.current.children[n].offsetLeft -
        track.current.children[0].offsetLeft,
      behavior: paused ? 'instant' : 'smooth',
    })
  }
  const showPlace = () => reveal('destinations', region, sites)
  return (
    <div className={paused ? 'paused' : ''}>
      <Header book={book} paused={paused} setPause={pause} />
      <Atmosphere paused={paused} />
      <main>
        <Hero book={book} paused={paused} setPause={pause} />
        <div className="ocean">
          <section className="wrap split" id="about">
            <div>
              <Heading label="Our story">The ocean is our second home.</Heading>
              <p>
                Look past the first flash of colour. A turtle lifts from the
                sand, a school of fish folds around you, and the reef begins to
                feel familiar.
              </p>
              <p>
                At Deep Dive Australia, we plan small-group outings around the
                things you want to see, from the coral shelves of Queensland to
                the western edge of Ningaloo.
              </p>
              {story && (
                <p>
                  We make room for quiet observation. That means giving wildlife
                  space, choosing sites with our guides and leaving every shell,
                  coral and stone where it belongs.
                </p>
              )}
              <button className="txt" onClick={() => read(!story)}>
                {story ? 'Show less' : 'Discover our story'} <Plus />
              </button>
            </div>
            <Picture i={0} alt="Diver silhouetted against shafts of light" />
          </section>
          <section className="wrap">
            <Heading label="Why Deep Dive">Every detail. Every dive.</Heading>
            <div className="grid">
              {benefits.map(([Icon, k, t]: any) => (
                <article key={String(k)} className="glass benefit">
                  <Icon />
                  <h3>{k}</h3>
                  <p>{t}</p>
                </article>
              ))}
            </div>
          </section>
          <section className="wrap" id="experiences">
            <div className="spread">
              <Heading label="Diving experiences">
                Choose your adventure.
              </Heading>
              <Rail i={tour} set={shift} len={dives.length} />
            </div>
            <div
              className="rail"
              ref={track}
              onScroll={(e) => {
                let el = e.currentTarget
                let x = Math.round(
                  el.scrollLeft / (el.children[0].clientWidth + 20),
                )
                if (
                  x !== tour &&
                  el.scrollLeft + el.clientWidth < el.scrollWidth - 2
                )
                  T(x)
              }}
            >
              {dives.map((v, n) => (
                <button
                  key={n}
                  className="card"
                  onClick={() => reveal('experiences', n, dives)}
                >
                  <Picture i={v[4]} />
                  <div className="caption">
                    <small>
                      {v[1]} · {v[2]}
                    </small>
                    <h3>{v[0]}</h3>
                    <div className="spread">
                      From {money(config.prices[n] ?? v[3])} <ArrowUpRight />
                    </div>
                  </div>
                </button>
              ))}
            </div>
            <small>Sample itineraries and fares in Australian dollars.</small>
          </section>
          <section id="destinations" className="wrap split">
            <View
              mode="globe"
              index={region}
              onPick={selectScene}
              paused={paused}
              poster={place[5]}
            />
            <div>
              <Heading label="Dive destinations">
                Explore Australia from below.
              </Heading>
              <Select
                label="Choose a destination"
                items={sites.map((s, i) => [i, s[0]])}
                value={region}
                set={selectScene}
              />
              <p>{place[4]}</p>
              <button className="txt" onClick={showPlace}>
                Explore {place[0]} <ArrowUpRight />
              </button>
            </div>
          </section>
          <section className="wrap" id="courses">
            <Heading label="Courses & training">
              From your first breath to mastery.
            </Heading>
            <div className="row">
              <button
                className="btn ghost"
                onClick={() => compareSet(!compare)}
              >
                {compare ? 'Hide details' : 'Compare courses'}
              </button>
              <button className="txt" onClick={() => open('quiz')}>
                Find my course
              </button>
            </div>
            <div className="lines">
              {courses.map(([k, l, t, desc, pre], n) => (
                <button key={n} onClick={() => reveal('courses', n, courses)}>
                  <h3>{k}</h3>
                  <span>{l}</span>
                  <span>{t}</span>
                  <ArrowUpRight />
                  {compare && (
                    <p>
                      {desc} Entry · {pre}
                    </p>
                  )}
                </button>
              ))}
            </div>
            <small>
              Sample learning pathways. Training provider and certification
              details pending.
            </small>
          </section>
          <section className="wrap split" id="marine-life">
            <div>
              <Heading label="Marine life explorer">Meet the locals.</Heading>
              <Select
                label="Explore a species"
                value={animal}
                set={fish}
                items={species.map((v, i) => [i, v[0]])}
              />
              <div className="shoal" role="group" aria-label="Marine species">
                {species.map((v, i) => (
                  <button
                    key={i}
                    aria-pressed={i === animal}
                    title={String(v[0])}
                    aria-label={String(v[0])}
                    onClick={() => fish(i)}
                  >
                    <img src={skins[i]} loading="lazy" alt="" />
                  </button>
                ))}
              </div>
              <p key={animal}>{specific[2]}</p>
              <div className="meta">{specific[1]}</div>
              <button
                className="txt"
                onClick={() => {
                  selectScene(+specific[4])
                  jump('destinations')
                }}
              >
                Explore {sites[+specific[4]][0]} <MapPin />
              </button>
            </div>
            <View
              mode="life"
              index={animal}
              onPick={fish}
              paused={paused}
              poster={specific[3]}
            />
          </section>
          <section className="wrap" id="instructors">
            <Heading label="Illustrative instructor profiles">
              The people behind the adventure.
            </Heading>
            <div className="grid">
              {crew.map(([name, role, focus], n) => (
                <button
                  key={n}
                  className="profile"
                  onClick={() => open('profile', n)}
                >
                  <Picture i={6 + n} alt={name} />
                  <h3>
                    {name} <ArrowUpRight />
                  </h3>
                  <p>
                    {role} · {focus}
                  </p>
                </button>
              ))}
            </div>
          </section>
          <section className="wrap" id="packages">
            <Heading label="Adventure packages · sample fares">
              Your ocean. Your experience.
            </Heading>
            <div className="grid">
              {packages.map(([k, v, t], n) => (
                <button
                  key={String(k)}
                  className={'glass plan ' + (dive === v ? 'selected' : '')}
                  onClick={() => {
                    D(v)
                    U([])
                  }}
                >
                  <div className="meta">{k}</div>
                  <h3>{money(config.prices[v] ?? dives[v][3])}</h3>
                  <p>{t}</p>
                  <small>{dives[v][2]} · per guest</small>
                </button>
              ))}
            </div>
            <div className="calculator glass">
              <div>
                <h3>Custom trip</h3>
                <div className="two">
                  <Select
                    label="Experience"
                    value={dive}
                    set={(v) => {
                      D(v)
                      U([])
                    }}
                    items={dives.map((x, i) => [i, x[0]])}
                  />
                  <Select
                    label="Guests"
                    value={guests}
                    set={N}
                    items={Array.from({ length: 8 }, (_, i) => [i + 1, i + 1])}
                  />
                </div>
                {extras.map(([k, v], n) => (
                  <label key={n} className="check">
                    <input
                      type="checkbox"
                      checked={included(dive, n) || add.includes(n)}
                      disabled={included(dive, n)}
                      onChange={(e) =>
                        U(
                          e.target.checked
                            ? [...add, n]
                            : add.filter((x) => x !== n),
                        )
                      }
                    />
                    {k} ·{' '}
                    {included(dive, n)
                      ? 'Included'
                      : money(+v) + (n ? '' : ' each')}
                  </label>
                ))}
              </div>
              <div>
                {trip.items.map(([k, v]) => (
                  <div className="spread" key={String(k)}>
                    {k}
                    <span>{money(v)}</span>
                  </div>
                ))}
                <div className="spread total">
                  Total <b>{money(trip.total)}</b>
                </div>
                <button
                  className="btn"
                  onClick={() => book(dive, undefined, true)}
                >
                  Choose a date
                </button>
              </div>
            </div>
          </section>
          <section className="wrap split" id="safety">
            <View
              mode="kit"
              index={gear}
              onPick={equip}
              paused={paused}
              poster={0}
            />
            <div>
              <Heading label="Safety & equipment">
                Confidence beneath the surface.
              </Heading>
              <Select
                label="Inspect equipment"
                value={gear}
                items={kit.map((v, n) => [n, v[0]])}
                set={equip}
              />
              <div
                className="shoal equipment"
                role="group"
                aria-label="Dive equipment"
              >
                {kit.map(([name], i) => (
                  <button
                    key={name}
                    title={name}
                    aria-label={name}
                    aria-pressed={gear === i}
                    onClick={() => equip(i)}
                  >
                    <img
                      loading="lazy"
                      alt=""
                      src={references('kit', i)[0].src}
                    />
                  </button>
                ))}
              </div>
              <p>{kit[gear][1]}</p>
              <small>
                Illustrative models only. Your instructor provides the safety
                briefing and practical demonstration.
              </small>
              <a href="/contact" className="txt">
                Ask an instructor
              </a>
            </div>
          </section>
          <section className="wrap" id="gallery">
            <Heading label="Field gallery">Moments below the surface.</Heading>
            <Tabs items={gc} x={g} set={G} />
            <div className="masonry">
              {gallery.map(([k, p, c], n) =>
                !g || gc[g] === c ? (
                  <button
                    className="shot"
                    key={n}
                    onClick={() => open('light', n)}
                  >
                    <Picture i={p} alt={k} />
                    <span>
                      {k} <Maximize2 />
                    </span>
                  </button>
                ) : null,
              )}
            </div>
          </section>
          <section className="wrap">
            <Heading label="The collection">Our journey in numbers.</Heading>
            <Stats
              paused={paused}
              values={[
                [sites.length, 'Destinations'],
                [dives.length, 'Experiences'],
                [courses.length, 'Course pathways'],
                [species.length, 'Species profiles'],
              ]}
            />
          </section>
          <section
            id="reviews"
            className="wrap review"
            onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              let x = touch.current - e.changedTouches[0].clientX
              if (Math.abs(x) > 50)
                H((review + reviews.length + Math.sign(x)) % reviews.length)
            }}
          >
            <Heading label="Sample guest reviews">
              Stories from the deep.
            </Heading>
            <div key={review} className="quote">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} fill="currentColor" />
              ))}
              <blockquote>“{reviews[review][0]}”</blockquote>
              <p>{reviews[review][1]}</p>
            </div>
            <Rail i={review} len={reviews.length} set={H} />
          </section>
          <section className="wrap split" id="map">
            <div>
              <Heading label="Interactive dive map">
                Find your next dive.
              </Heading>
              <Select
                label="Location"
                items={sites.map((s, i) => [i, s[0]])}
                set={selectScene}
                value={region}
              />
              <p>
                {place[1]} · {place[2]}°, {place[3]}°
              </p>
              <button
                className="txt"
                onClick={async () => {
                  A('Checking…')
                  try {
                    let w = await api('conditions?site=' + region)
                    A(
                      'Air ' +
                        w.air +
                        ' °C · Sea ' +
                        w.sea +
                        ' °C · Wind ' +
                        w.wind +
                        ' km/h · ' +
                        w.time +
                        ' UTC',
                    )
                  } catch {
                    A('Local conditions unavailable. Try again later.')
                  }
                }}
              >
                Check current conditions
              </button>
              <p role="status">{weather}</p>
              <small>
                Estimates by{' '}
                <a
                  href="https://open-meteo.com/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Open-Meteo
                </a>
                . Confirm conditions with the operator.
              </small>
              <button
                className="btn ghost"
                onClick={() =>
                  book(
                    dives.findIndex((d) => d[6].includes(region)),
                    region,
                  )
                }
              >
                Plan this trip
              </button>
            </div>
            <View
              mode="map"
              index={region}
              onPick={selectScene}
              paused={paused}
              poster={1}
            />
          </section>
          <section className="wrap" id="journal">
            <Heading label="Travel guides">The dive journal.</Heading>
            <Tabs items={jc} x={j} set={J} />
            <div className="grid articles">
              {journal.map(([k, c, p, body], n) =>
                !j || jc[j] === c ? (
                  <button
                    key={String(k)}
                    className="profile"
                    onClick={() => reveal('journal', n, journal)}
                  >
                    <JournalPicture i={p} />
                    <div className="meta">{c}</div>
                    <h3>{k}</h3>
                    <p>{body}</p>
                  </button>
                ) : null,
              )}
            </div>
          </section>
          <section className="wrap split" id="faq">
            <div>
              <Heading label="Frequently asked questions">
                Before you dive.
              </Heading>
              <label>
                Search questions
                <input
                  type="search"
                  value={search}
                  onChange={(e) => Q(e.target.value)}
                  placeholder="Try equipment or bookings"
                />
              </label>
              <button className="txt" onClick={() => open('chat')}>
                Ask Nereus <MessagesSquare />
              </button>
            </div>
            <div>
              {faq
                .filter((x) =>
                  x.join(' ').toLowerCase().includes(search.toLowerCase()),
                )
                .map(([k, t]) => (
                  <details key={String(k)}>
                    <summary>
                      {k} <Plus />
                    </summary>
                    <p>{t}</p>
                  </details>
                ))}
              {!faq.some((x) =>
                x.join(' ').toLowerCase().includes(search.toLowerCase()),
              ) && <a href="/contact">No matches. Contact us</a>}
            </div>
          </section>
          <section className="booking" id="booking">
            <div className="wrap">
              <Heading label="Book your dive">
                Your adventure begins here.
              </Heading>
              <button className="btn" onClick={() => book()}>
                Plan your dive <ArrowUpRight />
              </button>
              <small>Interactive demo · No real charges or reservations</small>
            </div>
          </section>
          <section className="wrap split" id="contact">
            <div>
              <Heading label="Contact us">
                Let’s plan your next adventure.
              </Heading>
              <p>
                Tell us where you’re headed, who’s coming and what you hope to
                see.
              </p>
              <a href="/map" className="txt">
                Explore dive locations <MapPin />
              </a>
              {config.phone && (
                <a className="txt" href={'https://wa.me/' + config.phone}>
                  WhatsApp
                </a>
              )}
              {config.email && (
                <a className="txt" href={'mailto:' + config.email}>
                  {config.email}
                </a>
              )}
            </div>
            <Contact config={config} />
          </section>
          <section className="wrap split news">
            <div>
              <Heading label="Ocean letters">
                Stay connected to the ocean.
              </Heading>
              <p>Sign up for trip ideas, marine stories and new expeditions.</p>
            </div>
            <Contact config={config} sub />
          </section>
        </div>
      </main>
      <footer>
        <div className="wrap">
          <div className="spread">
            <Logo />
            <a href="/" className="txt">
              Return to surface <ChevronUp />
            </a>
          </div>
          <div className="links">
            {[
              'experiences',
              'destinations',
              'courses',
              'packages',
              'safety',
              'journal',
              'contact',
              'terms',
              'privacy',
              'cancellation',
              'accessibility',
            ].map((k) => (
              <a href={'/' + k} key={String(k)}>
                {k}
              </a>
            ))}
            {config.social && <a href={config.social}>Social</a>}
          </div>
          <small>
            © Deep Dive Australia · Portfolio concept · Sample offerings and
            generated photography
          </small>
        </div>
      </footer>
      {away && !panel && (
        <button
          className="round concierge"
          title="Ask Nereus"
          onClick={() => open('chat')}
        >
          <MessagesSquare />
        </button>
      )}
      {kind === 'booking' && (
        <Booking config={config} start={panel} close={close} />
      )}
      {kind === 'chat' && <Chat {...{ config, close, book }} />}
      {kind === 'admin' && <Admin {...{ config, close, reload }} />}
      {kind === 'journal' && <Article entry={journal[i]} close={close} />}
      {kind === 'light' && (
        <Modal close={close} label="Photo gallery">
          <div
            onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              let d = touch.current - e.changedTouches[0].clientX
              if (Math.abs(d) > 45)
                F({
                  ...panel,
                  index: (i + gallery.length + Math.sign(d)) % gallery.length,
                })
            }}
          >
            <Picture i={gallery[i][1]} alt={gallery[i][0]} className="large" />
            <div className="spread">
              <h3>{gallery[i][0]}</h3>
              <Rail
                i={i}
                set={(index) => F({ ...panel, index })}
                len={gallery.length}
              />
            </div>
          </div>
        </Modal>
      )}
      {kind === 'experiences' && (
        <Modal close={close}>
          <div className="meta">
            {dives[i][1]} · {dives[i][2]}
          </div>
          <h2>{dives[i][0]}</h2>
          <Picture i={dives[i][4]} />
          <p>{dives[i][5]}</p>
          <p>{dives[i][6].map((n) => sites[n][0]).join(' · ')}</p>
          <small>
            Sample fare per guest · Eligibility subject to instructor review.
          </small>
          <button className="btn" onClick={() => book(i)}>
            Plan from {money(config.prices[i] ?? dives[i][3])}
          </button>
        </Modal>
      )}
      {kind === 'destinations' && (
        <Modal close={close}>
          <div className="meta">{sites[i][1]}</div>
          <h2>{sites[i][0]}</h2>
          <Picture i={sites[i][5]} />
          <p>{sites[i][4]}</p>
          {dives.map(
            (d, n) =>
              d[6].includes(i) && (
                <button key={n} className="txt" onClick={() => book(n, i)}>
                  {d[0]} · {money(config.prices[n] ?? d[3])} <ArrowUpRight />
                </button>
              ),
          )}
        </Modal>
      )}
      {kind === 'profile' && (
        <Modal close={close}>
          <div className="meta">Illustrative profile</div>
          <h2>{crew[i][0]}</h2>
          <Picture i={6 + i} />
          <p>{crew[i][4]}</p>
          <p>{crew[i][3]}</p>
          <small>Instructor credentials pending verification.</small>
        </Modal>
      )}
      {kind === 'courses' && (
        <Modal close={close}>
          <div className="meta">
            {courses[i][1]} · {courses[i][2]}
          </div>
          <h2>{courses[i][0]}</h2>
          <p>{courses[i][3]}</p>
          <p>Entry · {courses[i][4]}</p>
          <a href="/contact" className="btn">
            Enquire about training
          </a>
        </Modal>
      )}
      {kind === 'quiz' && (
        <Modal close={close}>
          <h2>Find your course</h2>
          <Select
            label="Which best describes your goal?"
            value={level}
            set={levelSet}
            items={[
              'Try my first dive',
              'Get certified',
              'Build navigation skills',
              'Practice rescue skills',
              'Explore a specialty',
              'Train to lead groups',
            ].map((k, i) => [i, k])}
          />
          <p>
            Explore {courses[level][0]} · {courses[level][2]}
          </p>
          <button
            className="btn"
            onClick={() => reveal('courses', level, courses)}
          >
            View recommendation
          </button>
        </Modal>
      )}
      {legal[kind] && (
        <Modal close={close}>
          <h2>{legal[kind][0]}</h2>
          <p>{legal[kind][1]}</p>
        </Modal>
      )}
      {kind === 'missing' && (
        <Modal close={close}>
          <h2>You’ve drifted off course.</h2>
          <a href="/" className="btn">
            Return to the surface
          </a>
        </Modal>
      )}
    </div>
  )
}
