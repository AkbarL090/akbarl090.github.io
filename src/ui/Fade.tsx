import { useEffect, useRef } from 'react'

const colours = { night: '#131b2b', navy: '#1b263b', sky: '#111a2a', mist: '#f5f5f5', white: '#ffffff' }
type Tone = keyof typeof colours

/** Campuran di ruang OKLab, supaya bagian tengah gradien tetap biru dan tidak menjadi abu-abu kusam. */
const linear = (value: number) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
const gamma = (value: number) => (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055)
function toLab(hex: string) {
  const [r, g, b] = [1, 3, 5].map((at) => linear(parseInt(hex.slice(at, at + 2), 16) / 255))
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b)
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s]
}
function toRgb([L, a, b]: number[]) {
  const l = (L + 0.3963 * a + 0.2158 * b) ** 3, m = (L - 0.1056 * a - 0.0639 * b) ** 3, s = (L - 0.0895 * a - 1.2915 * b) ** 3
  return [4.0767 * l - 3.3077 * m + 0.231 * s, -1.2684 * l + 2.6098 * m - 0.3413 * s, -0.0042 * l - 0.7034 * m + 1.7076 * s]
    .map((value) => Math.round(gamma(Math.max(0, Math.min(1, value))) * 255))
}
export function ramp(from: Tone, to: Tone) {
  const [a, b] = [toLab(colours[from]), toLab(colours[to])]
  const steps = 16
  const stops = Array.from({ length: steps + 1 }, (_, index) => {
    const t = index / steps, ease = t * t * (3 - 2 * t)
    const blue = Math.sin(ease * Math.PI) * 0.045
    const mixed = a.map((value, channel) => value + (b[channel] - value) * ease)
    // Ujungnya memakai warna asli agar menyatu tepat dengan bagian di atas dan di bawahnya.
    if (index === 0 || index === steps) return `${colours[index ? to : from]} ${t * 100}%`
    return `rgb(${toRgb([mixed[0], mixed[1] - blue * 0.35, mixed[2] - blue]).join(' ')}) ${t * 100}%`
  })
  return `linear-gradient(${stops.join(', ')})`
}

/** Peralihan warna antar bagian. Titik lapangan larut ke warna berikutnya dan menyala di dekat kursor. */
export function Fade({ from, to, className = '' }: { from: Tone; to: Tone; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const sheet = canvas.current!, context = sheet.getContext('2d')
    if (!context) return
    const rising = to === 'mist' || to === 'white'
    const now = { x: 0, y: 0, on: 0 }, goal = { x: 0, y: 0, on: 0 }
    let width = 0, height = 0, frame = 0, dots: number[][] = []

    function draw() {
      const scale = Math.min(devicePixelRatio, 2)
      context!.setTransform(scale, 0, 0, scale, 0, 0)
      context!.clearRect(0, 0, width, height)
      for (const [x, y, size, alpha, light] of dots) {
        const near = now.on * Math.exp(-((x - now.x) ** 2 + (y - now.y) ** 2) / 9000)
        context!.globalAlpha = Math.min(1, alpha + near * 0.75)
        context!.fillStyle = near > 0.12 ? '#f26a1b' : light ? '#8fb4d2' : '#2f6289'
        context!.beginPath()
        context!.arc(x, y - near * 10, size * (1 + near * 1.5), 0, 7)
        context!.fill()
      }
    }
    function tick() {
      frame = 0
      let moving = false
      for (const key of ['x', 'y', 'on'] as const) {
        now[key] += (goal[key] - now[key]) * 0.16
        if (Math.abs(goal[key] - now[key]) > 0.01) moving = true
      }
      draw()
      if (moving) ask()
    }
    const ask = () => { frame ||= requestAnimationFrame(tick) }
    const observer = new ResizeObserver(() => {
      width = sheet.clientWidth; height = sheet.clientHeight
      const scale = Math.min(devicePixelRatio, 2), gap = width < 700 ? 15 : 19
      sheet.width = Math.round(width * scale); sheet.height = Math.round(height * scale)
      dots = []
      for (let row = 0, y = gap / 2; y < height; row++, y += gap * 0.8)
        for (let x = row % 2 ? 0 : gap / 2; x < width; x += gap) {
          // Pola acak yang tetap, sehingga titik tidak berubah saat ukuran layar berubah.
          const noise = Math.abs(Math.sin(row * 127.1 + Math.round(x / gap) * 311.7) * 43758.5) % 1
          const down = y / height, dark = rising ? 1 - down : down
          const bell = Math.min(1, down * 5) * Math.min(1, (1 - down) * 5)
          if (noise > 0.25 + dark * 0.75) continue
          dots.push([x + (noise - 0.5) * 5, y + (noise - 0.5) * 7, 0.6 + dark * 1.3 * (0.5 + noise), bell * (0.16 + dark * 0.42) * (0.5 + noise * 0.5), dark > 0.5 ? 1 : 0])
        }
      draw()
    })
    observer.observe(sheet)
    const host = sheet.parentElement!
    const move = (event: PointerEvent) => {
      const box = sheet.getBoundingClientRect()
      goal.x = event.clientX - box.left; goal.y = event.clientY - box.top
      if (!goal.on) { now.x = goal.x; now.y = goal.y }
      goal.on = 1
      ask()
    }
    const leave = () => { goal.on = 0; ask() }
    const lively = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches
    if (lively) { host.addEventListener('pointermove', move); host.addEventListener('pointerleave', leave) }
    return () => { cancelAnimationFrame(frame); observer.disconnect(); host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave) }
  }, [to])
  return (
    <div aria-hidden="true" data-fade className={`relative h-[clamp(190px,24vw,400px)] ${className}`} style={{ background: ramp(from, to) }}>
      <canvas ref={canvas} className="absolute inset-0 size-full" />
    </div>
  )
}
