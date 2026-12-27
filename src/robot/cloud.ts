import { createPoints, fill, seeded } from '../field/gl'

/**
 * Robot tampak depan yang disusun ulang dari titik.
 * Titik diambil dari foto yang memang sudah tampil di halaman. Kedalamannya perkiraan dari lebar siluet, bukan dari model robot.
 */
const vertex = `
layout(location=0) in vec3 place;
layout(location=1) in vec3 shade;
layout(location=2) in vec4 trait; // arah hambur, acak
uniform vec2 view; uniform vec3 cursor; uniform vec2 turn, band; uniform float form, lit, grain;
out vec4 tint;
void main() {
  float seed = trait.w;
  float t = clamp(form * 1.7 - seed * .7, 0., 1.); t = 1. - pow(1. - t, 3.);
  vec3 p = place;
  float part = smoothstep(band.x - .012, band.x + .012, p.y) * smoothstep(band.y + .012, band.y - .012, p.y) * lit;
  p.z += part * .05 * (.4 + seed);
  float cy = cos(turn.x), sy = sin(turn.x), cx = cos(turn.y), sx = sin(turn.y);
  p = vec3(p.x * cy + p.z * sy, p.y, p.z * cy - p.x * sy);
  p = vec3(p.x, p.y * cx - p.z * sx, p.z * cx + p.y * sx);
  vec2 away = p.xy - cursor.xy; float d = length(away);
  float push = exp(-d * d / .0075) * cursor.z;
  p.xy += away / max(d, .02) * push * (.05 + .07 * seed);
  p.z += push * (.12 + .3 * seed);
  vec3 loose = p + trait.xyz * vec3(.75, .35, .6) + vec3(0., (seed - .5) * .5, 0.);
  p = mix(loose, p, t);
  float depth = 2.4 - p.z;
  vec2 ndc = p.xy * 2.4 / depth * 1.92; ndc.x *= view.y / view.x;
  gl_Position = vec4(ndc, 0., 1.);
  float near = clamp(.75 + p.z * 1.6, .45, 1.25);
  gl_PointSize = view.y * grain * (1.3 + part * .35 + push * 1.2) * near * 2.4 / depth;
  vec3 colour = mix(shade, vec3(.86,.33,.03), clamp(part * .82 + push * .9, 0., 1.));
  float alpha = mix(.0, 1., smoothstep(0., .5, t));
  tint = vec4(colour * alpha, alpha);
}`
const fragment = `
in vec4 tint; out vec4 result;
void main() { float a = smoothstep(.5, .34, length(gl_PointCoord - .5)); if (a <= 0.) discard; result = tint * a; }`

export type Cloud = {
  /** Posisi kursor dari -1 sampai 1 terhadap kanvas. `over` benar saat kursor dekat robot. */
  point: (x: number, y: number, over: boolean) => void
  leave: () => void
  /** Bagian tubuh yang disorot, dari kaki (0) sampai kepala (1). */
  show: (band: [number, number] | null) => void
  gather: () => void
  dispose: () => void
}

export function createCloud(canvas: HTMLCanvasElement, image: HTMLImageElement): Cloud | null {
  const points = createPoints(canvas, vertex, fragment)
  if (!points) return null
  const { gl, uniform } = points
  const columns = innerWidth < 1024 ? 210 : 340, rows = Math.round((columns * image.naturalHeight) / image.naturalWidth)
  const sheet = document.createElement('canvas')
  sheet.width = columns; sheet.height = rows
  const context = sheet.getContext('2d', { willReadFrequently: true })!
  context.drawImage(image, 0, 0, columns, rows)
  const pixels = context.getImageData(0, 0, columns, rows).data
  const solid = (x: number, y: number) => x >= 0 && x < columns && pixels[(y * columns + x) * 4 + 3] > 130
  const random = seeded(3), data: number[] = []
  for (let y = 0; y < rows; y++) {
    let from = 0
    for (let x = 0; x < columns; x++) {
      if (!solid(x, y)) { from = x + 1; continue }
      let to = x
      while (solid(to + 1, y)) to++
      const at = (y * columns + x) * 4, across = to > from ? (x - from) / (to - from) : 0.5
      const [r, g, b] = [pixels[at] / 255, pixels[at + 1] / 255, pixels[at + 2] / 255]
      const light = r * 0.3 + g * 0.6 + b * 0.1, blue = Math.max(0, b - r)
      // Abu-abu terang dibuat lebih gelap agar terbaca di atas latar terang.
      const tone = Math.pow(light, 1.35)
      const colour = [0.09 + tone * 0.6 - blue * 0.12, 0.13 + tone * 0.6 + blue * 0.1, 0.21 + tone * 0.6 + blue * 0.42]
      const bulge = Math.sin(across * Math.PI) * Math.min(0.09, ((to - from) / columns) * 0.36)
      const angle = random() * Math.PI * 2
      data.push((x + 0.5 + (random() - 0.5) * 0.5 - columns / 2) / rows, 0.5 - (y + 0.5) / rows, bulge + light * 0.02, ...colour, Math.cos(angle), Math.sin(angle), random() - 0.5, random())
    }
  }
  const field = new Float32Array(data)
  fill(gl, field, [3, 3, 4])
  const count = field.length / 10

  const now = { x: 0, y: 0, over: 0, turn: 0, tip: 0, lit: 0, form: 0 }
  const goal = { x: 0, y: 0, over: 0, turn: 0, tip: 0, lit: 0, form: 0 }
  let band: [number, number] = [0, 1], frame = 0, last = 0

  function draw() {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(uniform('view'), canvas.width, canvas.height)
    const aspect = canvas.width / canvas.height
    gl.uniform3f(uniform('cursor'), (now.x * aspect) / 1.92, now.y / 1.92, now.over)
    gl.uniform2f(uniform('turn'), now.turn, now.tip)
    // Robot mengisi 8 sampai 91 persen tinggi foto.
    gl.uniform2f(uniform('band'), -0.424 + band[0] * 0.838, -0.424 + band[1] * 0.838)
    gl.uniform1f(uniform('form'), now.form)
    gl.uniform1f(uniform('lit'), now.lit)
    gl.uniform1f(uniform('grain'), 0.96 / rows)
    gl.drawArrays(gl.POINTS, 0, count)
  }
  function tick(time: number) {
    frame = 0
    const delta = Math.min((time - last) / 1000, 0.05)
    last = time
    let moving = false
    for (const name of ['x', 'y', 'over', 'turn', 'tip', 'lit'] as const) {
      now[name] += (goal[name] - now[name]) * (1 - Math.exp(-(name === 'x' || name === 'y' ? 14 : 7) * delta))
      if (Math.abs(goal[name] - now[name]) > 0.002) moving = true
      else now[name] = goal[name]
    }
    if (now.form < goal.form) { now.form = Math.min(1, now.form + delta / 1.9); moving = true }
    draw()
    // Berhenti menggambar begitu semua titik sampai di tempatnya.
    if (moving) ask()
  }
  function ask() { if (!frame) { if (performance.now() - last > 100) last = performance.now(); frame = requestAnimationFrame(tick) } }

  const observer = new ResizeObserver(() => {
    const scale = Math.min(devicePixelRatio, 2)
    canvas.width = Math.round(canvas.clientWidth * scale); canvas.height = Math.round(canvas.clientHeight * scale)
    draw()
  })
  observer.observe(canvas)

  return {
    point(x, y, over) { goal.x = x; goal.y = y; goal.over = over ? 1 : 0; goal.turn = Math.max(-1, Math.min(1, x)) * 0.62; goal.tip = Math.max(-1, Math.min(1, y)) * -0.12; ask() },
    leave() { goal.over = goal.turn = goal.tip = 0; ask() },
    show(part) { if (part) band = part; goal.lit = part ? 1 : 0; ask() },
    gather() { goal.form = 1; ask() },
    dispose() { cancelAnimationFrame(frame); observer.disconnect(); points.dispose() },
  }
}
