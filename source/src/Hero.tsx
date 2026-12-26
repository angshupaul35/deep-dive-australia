import React, { useState as S, useEffect as E, useRef as R } from 'react'
import {
  ArrowUpRight,
  Flashlight,
  FlashlightOff,
  Mouse,
  Menu,
  X,
  ChevronDown,
  VolumeX,
  Volume2,
  Waves,
  Pause,
  Play,
} from 'lucide-react'
export function Logo() {
  return (
    <a className="logo" href="/">
      <img width="62" height="46" alt="" src="/wave.svg" />
      <span>
        DEEP DIVE<small>AUSTRALIA</small>
      </span>
    </a>
  )
}
export function Header({ book, paused, setPause }) {
  const [open, toggle] = S(false),
    [sound, setSound] = S(false),
    [fixed, setFixed] = S(false),
    [depth, D] = S(0),
    [active, A] = S('')
  const links = [
    ['', 'Home'],
    ['experiences', 'Experiences'],
    ['destinations', 'Destinations'],
    ['courses', 'Courses'],
    ['about', 'Our Story'],
    ['gallery', 'Gallery'],
    ['contact', 'Contact'],
  ]
  E(() => {
    function scroll() {
      let y = scrollY
      setFixed(y > 42)
      D(
        Math.min(
          1000,
          Math.max(
            0,
            Math.round(
              (y * 1000) /
                Math.max(1, document.body.scrollHeight - innerHeight),
            ),
          ),
        ),
      )
      A(
        links
          .filter(
            ([k]) =>
              k &&
              document.getElementById(k)?.getBoundingClientRect().top <= 150,
          )
          .sort(
            (a, b) =>
              document.getElementById(b[0]).offsetTop -
              document.getElementById(a[0]).offsetTop,
          )[0]?.[0] || '',
      )
    }
    function close(e) {
      if (e.key === 'Escape') toggle(false)
    }
    scroll()
    addEventListener('scroll', scroll, { passive: true })
    addEventListener('keydown', close)
    return () => {
      removeEventListener('scroll', scroll)
      removeEventListener('keydown', close)
    }
  }, [])
  E(() => {
    if (!sound) return
    let c = new AudioContext(),
      g = c.createGain(),
      src = c.createBufferSource(),
      f = c.createBiquadFilter(),
      b = c.createBuffer(1, c.sampleRate * 6, c.sampleRate),
      a = b.getChannelData(0)
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
    src.buffer = b
    src.loop = true
    f.frequency.value = 300
    g.gain.value = 0
    g.gain.linearRampToValueAtTime(0.38, c.currentTime + 1.7)
    src.connect(f).connect(g).connect(c.destination)
    src.start()
    let lfo = c.createOscillator(),
      v = c.createGain()
    v.gain.value = 120
    lfo.frequency.value = 0.13
    lfo.connect(v).connect(f.frequency)
    lfo.start()
    let id = setInterval(() => {
      if (c.state !== 'running') return
      let t = c.currentTime,
        o = c.createOscillator(),
        m = c.createGain()
      o.frequency.value = 260 + Math.random() * 410
      o.frequency.exponentialRampToValueAtTime(
        o.frequency.value * 1.45,
        t + 0.13,
      )
      m.gain.value = 0.0001
      m.gain.exponentialRampToValueAtTime(0.018, t + 0.016)
      m.gain.exponentialRampToValueAtTime(0.0001, t + 0.14)
      o.connect(m).connect(g)
      o.start()
      o.stop(t + 0.15)
    }, 780)
    let hide = () => (document.hidden ? c.suspend() : c.resume())
    document.addEventListener('visibilitychange', hide)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', hide)
      g.gain.setTargetAtTime(0, c.currentTime, 0.04)
      setTimeout(() => c.close(), 230)
    }
  }, [sound])
  return (
    <>
      <a className="skip" href="/experiences">
        Skip to experiences
      </a>
      <header
        className={fixed || open ? 'solid' : ''}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a')) toggle(false)
        }}
      >
        <Logo />
        <nav className={open ? 'open' : ''}>
          {links.map(([id, name]) => (
            <a
              className={id === active ? 'active' : ''}
              href={'/' + id}
              key={id}
            >
              {name}
            </a>
          ))}
        </nav>
        <div className="actions">
          <button
            className="round audio"
            title={sound ? 'Sound off' : 'Sound on'}
            aria-pressed={sound}
            onClick={() => {
              localStorage.setItem('oceanSound', String(!sound))
              setSound(!sound)
            }}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            className="btn top"
            onClick={() => {
              toggle(false)
              book()
            }}
          >
            Book Now <ArrowUpRight />
          </button>
          <button
            className="menu round"
            aria-label="Toggle navigation"
            aria-expanded={open}
            onClick={() => toggle(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <aside className="depth" aria-label="Story depth, visual progress only">
        <div />
        <b>
          {String(depth).padStart(4, '0')} <em>M</em>
        </b>
        <div />
      </aside>
      {fixed && (
        <button
          className="motion round"
          aria-label={paused ? 'Resume motion' : 'Pause motion'}
          onClick={() => setPause(!paused)}
        >
          {paused ? <Play /> : <Pause />}
        </button>
      )}
    </>
  )
}
export function Atmosphere({ paused }) {
  const canvas = R<HTMLCanvasElement>(null)
  E(() => {
    const c = canvas.current,
      ctx = c.getContext('2d')
    let id, w, h
    function size() {
      w = c.width = innerWidth
      h = c.height = innerHeight
    }
    size()
    addEventListener('resize', size)
    const dots = Array.from({ length: w > 750 ? 125 : 48 }, () => [
      Math.random(),
      Math.random(),
      Math.random() ** 4 * 2.6 + 0.45,
      Math.random() * 10,
    ])
    function draw(t) {
      ctx.clearRect(0, 0, w, h)
      for (const p of dots) {
        const [u, y, r, s] = p
        let a = u * w + Math.sin(s + t / 2200) * 9,
          b = h - ((y * h + t * 0.007 * r + scrollY * 0.04 * r) % (h + 12))
        ctx.beginPath()
        ctx.arc(a, b, r, 0, 7)
        ctx.fillStyle =
          'rgba(197,245,255,' + (0.15 + 0.12 * Math.sin(t * 0.001 + s)) + ')'
        if (r > 2) {
          ctx.strokeStyle = '#cdfcff55'
          ctx.lineWidth = 0.6
          ctx.stroke()
          ctx.beginPath()
          ctx.arc(a - 0.6, b - 1, 0.8, 0, 7)
        }
        ctx.fill()
      }
      if (!paused) id = requestAnimationFrame(draw)
    }
    draw(0)
    return () => {
      cancelAnimationFrame(id)
      removeEventListener('resize', size)
    }
  }, [paused])
  return <canvas className="dust" ref={canvas} aria-hidden />
}
export function Hero({ book, paused, setPause }) {
  const [lit, L] = S(false),
    [loading, load] = S(true),
    box = R<HTMLElement>(null),
    photo = R<HTMLImageElement>(null)
  E(() => {
    let done = () => {
      load(false)
      sessionStorage.setItem('surfaced', '1')
    }
    if (sessionStorage.surfaced || paused || location.pathname !== '/') done()
    photo.current.decode().then(done, done)
    let id = setTimeout(done, 1700)
    return () => clearTimeout(id)
  }, [])
  E(() => {
    let el = box.current,
      raf,
      tx,
      ty,
      x,
      y,
      changed = 0,
      inside = false,
      on = true
    function rest() {
      tx = el.clientWidth * (innerWidth < 720 ? 0.55 : 0.69)
      ty = el.clientHeight * (innerWidth < 720 ? 0.32 : 0.46)
    }
    rest()
    x = tx
    y = ty
    function move(e) {
      let b = el.getBoundingClientRect()
      tx = e.clientX - b.left
      ty = e.clientY - b.top
      inside = true
      changed = performance.now()
      el.style.setProperty('--cx', tx + 'px')
      el.style.setProperty('--cy', ty + 'px')
      el.classList.toggle(
        'pointing',
        e.pointerType === 'mouse' && !e.target.closest('button,a'),
      )
    }
    function out() {
      inside = false
      rest()
      up()
      el.classList.remove('pointing')
    }
    function down(e) {
      if (!e.target.closest('button,a')) {
        el.classList.add('boost')
        move(e)
        if (!paused) {
          const wave = document.createElement('i')
          wave.className = 'ping'
          wave.style.left = tx + 'px'
          wave.style.top = ty + 'px'
          el.appendChild(wave)
          setTimeout(() => wave.remove(), 950)
        }
      }
    }
    function up() {
      el.classList.remove('boost')
    }
    function draw(t) {
      if (!on) return
      if (!inside || (!paused && t - changed > 5000)) {
        rest()
        if (!paused) {
          tx += Math.sin(t / 3200) * el.clientWidth * 0.029
          ty += Math.cos(t / 2500) * 18
        }
      }
      x += (tx - x) * (paused ? 1 : 0.135)
      y += (ty - y) * (paused ? 1 : 0.135)
      el.style.setProperty('--x', x + 'px')
      el.style.setProperty('--y', y + 'px')
      raf = requestAnimationFrame(draw)
    }
    let obs = new IntersectionObserver(([e]) => {
      on = e.isIntersecting
      cancelAnimationFrame(raf)
      if (on) draw(performance.now())
    })
    obs.observe(el)
    let events = {
      pointermove: move,
      pointerleave: out,
      pointercancel: out,
      pointerdown: down,
      pointerup: up,
    }
    for (let k in events) el.addEventListener(k, events[k])
    return () => {
      obs.disconnect()
      cancelAnimationFrame(raf)
      for (let k in events) el.removeEventListener(k, events[k])
    }
  }, [paused])
  return (
    <section className={'hero ' + (lit ? 'lit' : '')} ref={box} id="home">
      {loading && (
        <div className="loader">
          <img alt="" src="/wave.svg" />
          <span>Preparing your descent</span>
          <progress aria-label="Loading reef" />
          <button onClick={() => load(false)}>Skip</button>
        </div>
      )}
      <img
        className="reef"
        src="/reef.webp"
        alt="A diver and green turtle above a coral reef"
        ref={photo}
        fetchPriority="high"
      />
      <div className="veil" />
      <div className="rays" />
      <div className="caustic" />
      <div className="shade" />
      <div className="cursor" />
      <div className="intro">
        <div className="kicker">Australia’s underwater adventures</div>
        <h1>
          BEYOND THE
          <br />
          SURFACE<span>.</span>
        </h1>
        <p>
          Discover extraordinary reefs, encounter remarkable marine life and
          explore Australia’s underwater wilderness.
        </p>
        <div className="row">
          <a className="btn" href="/experiences">
            Explore Experiences <ArrowUpRight />
          </a>
          <button className="btn ghost" onClick={() => book()}>
            Book Your Dive
          </button>
        </div>
      </div>
      <div className="edge">
        <span className="hint">
          <Mouse />
          <span>Move your cursor to illuminate the ocean</span>
        </span>
        <a href="/about" className="descend">
          Begin your descent
          <ChevronDown />
        </a>
        <div className="row">
          <button
            className="lamp"
            title="Touch or move over the reef to explore"
            aria-pressed={lit}
            onClick={() => L(!lit)}
          >
            {lit ? <FlashlightOff /> : <Flashlight />}
            {lit ? 'Restore torch' : 'Light up reef'}
          </button>
          <button
            className="round"
            title={paused ? 'Resume motion' : 'Pause motion'}
            onClick={() => setPause(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
        </div>
      </div>
    </section>
  )
}
