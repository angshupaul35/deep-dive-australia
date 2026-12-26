import React, { useEffect, useRef, useState } from 'react'
import {
  Pause,
  Play,
  Minus,
  Plus,
  RotateCcw,
  MoveHorizontal,
} from 'lucide-react'
import * as T from 'three'
import { planet } from './planet'
import { animal } from './wildlife'
import { sites, species } from './data'

import { kit, references } from './references'
import { equipment } from './equipment'
const rad = Math.PI / 180
const clamp = T.MathUtils.clamp
export default function Viewer({ mode, index, pick, paused, poster }) {
  const globe = mode === 'globe'
  const gear = mode === 'kit'
  const views = references(mode, index)
  const [angle, selectAngle] = useState(views.length ? 0 : -1)
  const selected = useRef(angle)
  const [spin, setSpin] = useState(!paused)
  useEffect(() => setSpin(!paused), [paused])
  const ref = useRef<HTMLCanvasElement>(null)
  const props = useRef({ paused: globe ? !spin : paused, pick })
  props.current = { paused: globe ? !spin : paused, pick }
  const controls = useRef<(key: string) => void>(() => {})
  const [state, set] = useState('loading')
  const [zoom, Z] = useState(1)
  const focus = useRef(1)
  const description = globe
    ? 'Earth with dive sites around Australia'
    : gear
      ? kit[index][0]
      : species[index][0]
  useEffect(() => {
    const canvas = ref.current
    set('loading')
    let renderer: T.WebGLRenderer
    try {
      renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
    } catch {
      set('failed')
      return
    }
    const scene = new T.Scene(),
      root = new T.Group(),
      rig = new T.Group(),
      resources: T.Texture[] = []
    scene.add(root)
    root.add(rig)
    const span = globe ? 1.19 : 1.11
    const camera = new T.OrthographicCamera(-span, span, span, -span, 0.1, 30)
    camera.position.z = 6
    const resize = new ResizeObserver(() => {
      dirty = true
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    })
    resize.observe(canvas)
    let stopped = false,
      frame = 0,
      ts = 0,
      last = 0,
      dirty = true
    let manual = false,
      resumeAt = 0,
      yaw = 0,
      pitch = 0,
      drag = null,
      animate = (t: number) => {},
      choose = null
    const start = () => {
      pitch = globe
        ? (focus.current > 1 ? Number(sites[index][2]) : -8) * rad
        : 0
      yaw = globe
        ? -((focus.current > 1 ? Number(sites[index][3]) : 137) + 90) * rad
        : 0
      dirty = true
    }
    const zoomTo = (amount: number) => {
      const before = focus.current
      focus.current = clamp(amount, 1, globe ? 3 : 2)
      if (globe && before === 1 && focus.current > 1 && !manual) start()
      camera.zoom = focus.current
      camera.updateProjectionMatrix()
      Z(focus.current)
      dirty = true
    }
    if (!globe) focus.current = 1
    start()
    zoomTo(focus.current)
    const turn = () => {
      if (selected.current < 0) return
      selected.current = -1
      selectAngle(-1)
      dirty = true
    }
    controls.current = (key) => {
      if (globe) resumeAt = performance.now() + 2600
      if (key.startsWith('Arrow') || key === '3D') {
        turn()
        manual = true
      }
      if (key.startsWith('view:')) {
        const i = Number(key.slice(5))
        selected.current = i
        selectAngle(i)
        const side = views[i].label
        yaw =
          side === 'Right' || side === 'Back'
            ? Math.PI
            : side === 'Front' && !gear
              ? Math.PI / 2
              : 0
        pitch = 0
        if (side === 'Underside') yaw = Math.PI
        if (index === 1 && !gear && side === 'Right') yaw = -0.72
        zoomTo(1)
      }
      if (key === 'Home') {
        if (views.length) {
          selected.current = 0
          selectAngle(0)
        }
        manual = false
        ts = 0
        zoomTo(1)
        start()
      }
      if (key === '+' || key === '=') zoomTo(focus.current + 0.25)
      if (key === '-') zoomTo(focus.current - 0.25)
      if (key === 'ArrowLeft') yaw -= 0.22
      if (key === 'ArrowRight') yaw += 0.22
      if (key === 'ArrowUp') pitch = clamp(pitch - 0.2, -1.56, 1.56)
      if (key === 'ArrowDown') pitch = clamp(pitch + 0.2, -1.56, 1.56)
      dirty = true
    }
    canvas.onkeydown = (e) => {
      if (
        [
          'Home',
          '+',
          '=',
          '-',
          'ArrowUp',
          'ArrowDown',
          'ArrowRight',
          'ArrowLeft',
        ].includes(e.key)
      ) {
        e.preventDefault()
        controls.current(e.key)
      }
    }
    canvas.onpointerdown = (e) => {
      if (!e.isPrimary) return
      canvas.setPointerCapture(e.pointerId)
      drag = { x: e.clientX, y: e.clientY, yaw, pitch, travel: 0 }
    }
    const hit = (e: PointerEvent) => {
      if (!choose) return -1
      const b = canvas.getBoundingClientRect()
      return choose(
        ((e.clientX - b.left) * 2) / b.width - 1,
        1 - ((e.clientY - b.top) * 2) / b.height,
        camera,
        Math.max(0.054, 29 / b.width),
      )
    }
    canvas.onpointermove = (e) => {
      if (!e.isPrimary) return
      if (!drag) {
        canvas.style.cursor = hit(e) >= 0 ? 'pointer' : 'grab'
        return
      }
      const x = e.clientX - drag.x,
        y = e.clientY - drag.y
      drag.travel = Math.max(drag.travel, Math.hypot(x, y))
      const ratio = (globe ? 3.1 : 5.5) / (canvas.clientWidth * focus.current)
      if (drag.travel > 3) {
        turn()
        manual = true
      }
      yaw = drag.yaw + x * ratio
      pitch = clamp(drag.pitch + y * ratio, -1.56, 1.56)
      dirty = true
      canvas.style.cursor = 'grabbing'
    }
    canvas.onpointerup = (e) => {
      if (!drag || !e.isPrimary) return
      if (drag.travel < 7 && choose) {
        let i = hit(e)
        if (i >= 0) props.current.pick(i)
      }
      resumeAt = performance.now() + 2600
      drag = null
      canvas.style.cursor = 'grab'
    }
    canvas.onlostpointercapture = canvas.onpointercancel = () => {
      resumeAt = performance.now() + 2600
      drag = null
      canvas.style.cursor = 'grab'
    }
    function draw(now: number) {
      frame = requestAnimationFrame(draw)
      if (now - last < 30 && !dirty) return
      const moving =
        !gear &&
        !props.current.paused &&
        !drag &&
        selected.current < 0 &&
        (!globe || now >= resumeAt)
      if (moving) {
        const dt = Math.min(60, now - last) * 0.001
        ts += dt
        if (globe) yaw += (dt * 0.105) / focus.current
      }
      last = now
      if (!moving && !dirty) return
      dirty = false
      const drift = globe || gear ? 0 : 0.065
      root.rotation.set(pitch, yaw + drift * Math.sin(0.55 * ts), 0, 'XYZ')
      if (!globe && !gear) {
        const factor = Math.abs(Math.sin(root.rotation.y))
        rig.scale.setScalar(1 - (index === 0 ? 0.13 : 0.045) * factor)
      }
      animate(ts)
      renderer.render(scene, camera)
    }
    function dispose() {
      root.traverse((m: any) => {
        if (!m.isSprite) m.geometry?.dispose()
        m.material?.dispose()
      })
      resources.forEach((t) => t.dispose())
    }
    async function init() {
      if (globe) {
        const world = await planet(index, rig, resources)
        choose = world.choose
        animate = world.animate
      } else {
        const loader = new T.TextureLoader()
        const textures = await Promise.all(
          (views.length ? views.map((v) => v.src) : [poster.props.src]).map(
            async (src) => {
              const tex = await loader.loadAsync(src)
              tex.colorSpace = T.SRGBColorSpace
              tex.anisotropy = 4
              if (stopped) tex.dispose()
              else resources.push(tex)
              return tex
            },
          ),
        )
        if (!stopped) {
          if (gear) equipment(rig, textures, index)
          else animate = animal(rig, textures[0], index, textures)
        }
      }
      if (stopped) {
        dispose()
        return
      }
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
      draw(performance.now())
      set('ready')
    }
    init().catch((e) => {
      if (!stopped) {
        console.error(e)
        set('failed')
      }
    })
    return () => {
      stopped = true
      cancelAnimationFrame(frame)
      resize.disconnect()
      canvas.onpointerdown =
        canvas.onpointermove =
        canvas.onpointerup =
        canvas.onpointercancel =
        canvas.onlostpointercapture =
        canvas.onkeydown =
          null
      dispose()
      renderer.dispose()
    }
  }, [mode, index])
  return (
    <>
      {views.length > 0 && (angle >= 0 || state === 'failed') ? (
        <div className="photo-angle">
          <img
            draggable={false}
            key={angle}
            src={views[Math.max(0, angle)].src}
            alt={description + ' · ' + views[Math.max(0, angle)].label}
            style={{ transform: 'scale(' + zoom + ')' }}
          />
        </div>
      ) : (
        state !== 'ready' && poster
      )}
      <canvas
        ref={ref}
        style={{
          visibility: state === 'ready' ? 'visible' : 'hidden',
          opacity: angle >= 0 ? 0 : 1,
        }}
        tabIndex={0}
        aria-label={
          description +
          '. Drag or use arrow keys to rotate, plus or minus to zoom, Home to reset.'
        }
      />
      {views.length > 0 && (
        <div
          role="group"
          className="angle-bar"
          aria-label={description + ' views'}
        >
          {views.map(({ label }, i) => (
            <button
              key={label}
              aria-pressed={angle === i}
              onClick={() => {
                if (state === 'failed') selectAngle(i)
                else controls.current('view:' + i)
              }}
            >
              {label}
            </button>
          ))}
          {state === 'ready' && (
            <button
              aria-pressed={angle < 0}
              onClick={() => controls.current('3D')}
            >
              3D
            </button>
          )}
        </div>
      )}
      {state === 'ready' && (
        <div className="model-tools">
          <span>
            <MoveHorizontal size={16} />
            Drag to rotate
          </span>
          {globe && (
            <button
              aria-label={
                spin ? 'Pause Earth rotation' : 'Start Earth rotation'
              }
              title={spin ? 'Pause Earth rotation' : 'Start Earth rotation'}
              onClick={() => setSpin(!spin)}
            >
              {spin ? <Pause /> : <Play />}
            </button>
          )}
          <button
            aria-label="Zoom out"
            disabled={zoom <= 1}
            onClick={() => controls.current('-')}
          >
            <Minus />
          </button>
          <button
            aria-label="Zoom in"
            disabled={zoom >= (globe ? 3 : 2)}
            onClick={() => controls.current('+')}
          >
            <Plus />
          </button>
          <button
            aria-label="Reset view"
            onClick={() => controls.current('Home')}
          >
            <RotateCcw />
          </button>
        </div>
      )}
    </>
  )
}
