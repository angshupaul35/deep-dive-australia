import React, { useEffect, useRef } from 'react'
import atlas from 'world-atlas/land-110m.json'
import { feature } from 'topojson-client'
import { sites } from './data'
const land: any = feature(atlas as any, atlas.objects.land as any)
function chart(c, flat) {
  const w = (c.width = flat ? 960 : 1536),
    h = (c.height = flat ? 840 : 768),
    ctx = c.getContext('2d')
  const project = (lat, lon) =>
    flat
      ? [((lon - 108) * w) / 50, ((-lat - 5) * h) / 44]
      : [((lon + 180) * w) / 360, ((90 - lat) * h) / 180]
  ctx.fillStyle = '#062338'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = '#6cefe32a'
  ctx.lineWidth = 1
  for (let i = 0; i < w; i += w / (flat ? 10 : 24)) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i, h)
    ctx.moveTo(0, i)
    ctx.lineTo(w, i)
    ctx.stroke()
  }
  ctx.fillStyle = '#125064'
  ctx.strokeStyle = '#6eb8b7'
  ctx.lineWidth = 1.4
  for (let poly of (land.geometry || land.features[0].geometry).coordinates)
    for (let ring of poly) {
      ctx.beginPath()
      for (let [x, y] of ring) {
        let [a, b] = project(y, x)
        ctx.lineTo(a, b)
      }
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }
  return project
}
export default function Scene({ index, pick }: any) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    let project = chart(c, true),
      ctx = c.getContext('2d')
    let points = sites.map((v, j) => {
      let [x, y] = project(v[2], v[3])
      if (j === 3) x += 17
      if (j === 2) y -= 16
      if (j === 0) y += 16
      return [x, y]
    })
    function paint(j) {
      let [x, y] = points[j]
      ctx.beginPath()
      ctx.arc(x, y, j === index ? 14 : 9, 0, 7)
      ctx.fillStyle = j === index ? '#fff' : '#43fce6'
      ctx.shadowBlur = 17
      ctx.shadowColor = '#00F0D4'
      ctx.fill()
    }
    points.forEach((p, j) => paint(j))
    paint(index)
    ctx.shadowBlur = 0
    ctx.fillStyle = 'white'
    ctx.font = '30px Arial'
    ctx.textAlign = 'center'
    ctx.fillText(sites[index][0] as string, 480, 420)
    c.onclick = (e) => {
      let b = c.getBoundingClientRect(),
        x = (e.offsetX * c.width) / b.width,
        y = (e.offsetY * c.height) / b.height
      let d = points.map(([a, b]) => Math.hypot(x - a, y - b))
      if (Math.min(...d) < 55) pick(d.indexOf(Math.min(...d)))
    }
    return () => {
      c.onclick = null
    }
  }, [index, pick])
  return (
    <>
      <canvas
        ref={ref}
        aria-label="Australian destinations. Use the location selector for keyboard navigation."
      />
      <small>Select a marker &middot; Illustrative map</small>
    </>
  )
}
