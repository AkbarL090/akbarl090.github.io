import { createPoints, fill, seeded } from './gl'

/**
 * Lapangan sepak bola dari titik. Kursor menggiring bola, klik menendangnya ke gawang.
 * Satuan dunia kira-kira meter. Kamera menghadap -z, y ke atas.
 */
const GRASS = 0, LINE = 1, CROWD = 2, GOAL = 3, DUST = 4, BALL = 5
const EYE = 1.42, HALF_FOV = 0.344, HORIZON = 0.2
const wide = { x: 0.7, z: -11.4, half: 1.35, height: 1, depth: 0.8 }
type Goal = typeof wide
/** Layar tegak hanya memuat lapangan yang sempit, jadi gawangnya lebih kecil dan di tengah. */
const tall: Goal = { ...wide, x: 0, half: 0.82, height: 0.9 }
const RADIUS = 0.17
const NEAR = -4.2, FAR = -10.4

const vertex = `
layout(location=0) in vec3 place;
layout(location=1) in vec3 trait; // jenis, acak, tambahan
uniform vec2 view, spread; uniform vec3 eye, ball, shock, net; uniform mat3 roll;
uniform float time, focal, tilt, cheer, glow, wake, scale; uniform vec4 quiet[6];
out vec4 tint;
void main() {
  float kind = trait.x, seed = trait.y, extra = trait.z;
  vec3 p = place; vec3 colour; float alpha = 1., size = .02;
  float toBall = distance(p.xz, ball.xz);
  float light = exp(-toBall * toBall / 2.6) * glow;
  float ring = distance(p.xz, shock.xy), age = time - shock.z;
  float wave = age > 0. && age < 3. ? exp(-pow((ring - age * 5.2) / .5, 2.)) * exp(-age * 1.2) : 0.;
  if (kind < 1.5) {
    float swell = .05 * sin(p.x * 1.1 + time * .7) * sin(p.z * .8 - time * .5);
    float bow = exp(-pow((toBall - .62) / .3, 2.)) * (.05 + .2 * wake);
    float dent = exp(-toBall * toBall / .09) * .06;
    p.y += swell + bow + wave * .42 - dent;
    vec2 away = (p.xz - ball.xz) / max(toBall, .05);
    p.xz += away * exp(-toBall * toBall / .3) * .16;
    if (kind < .5) { colour = mix(vec3(.23,.49,.65), vec3(.42,.62,.78), seed); alpha = .3 + .4 * seed; size = .021; }
    else { colour = vec3(.93,.95,.98); alpha = .85; size = .026; }
    colour = mix(colour, vec3(1.,.5,.16), min(1., light * .95 + wave * .7));
    alpha = min(1., alpha + light * .75 + wave * .8);
    size *= 1. + light * .7 + wave * .8;
  } else if (kind < 2.5) {
    float jump = max(0., sin(time * 11. + seed * 40.)) * cheer;
    p.y += jump * .22;
    float blink = pow(.5 + .5 * sin(time * (.5 + seed) + seed * 90.), 8.);
    colour = mix(vec3(.3,.42,.58), vec3(.95,.45,.12), step(.86, extra) * .9 + cheer * step(.45, extra));
    alpha = .34 + .34 * seed + blink * .5 + cheer * .4; size = .04;
  } else if (kind < 3.5) {
    float hit = distance(p.xy, net.xy);
    p.z -= extra * net.z * .75 * exp(-hit * hit / .5);
    colour = extra > 0. ? vec3(.66,.74,.84) : vec3(1.); alpha = extra > 0. ? .42 : 1.; size = extra > 0. ? .02 : .042;
    colour = mix(colour, vec3(1.,.5,.16), clamp(net.z * extra, 0., 1.) * exp(-hit * hit));
  } else if (kind < 4.5) {
    p.x += sin(time * .17 + seed * 60.) * .5;
    p.y += sin(time * .23 + seed * 30.) * .25;
    p.xy += (spread * extra) * .35;
    colour = mix(vec3(.55,.7,.85), vec3(1.,.55,.2), step(.8, seed)); alpha = .16 + .4 * seed * seed; size = .017 + .02 * seed;
  } else {
    vec3 n = roll * p;
    p = ball + n * ${RADIUS.toFixed(2)};
    float face = dot(n, normalize(eye - p));
    float shade = .55 + .45 * clamp(n.y * .7 + .5, 0., 1.);
    colour = mix(vec3(1.,.47,.12), vec3(1.,.93,.86), extra) * shade;
    alpha = smoothstep(-.05, .3, face); size = .026;
  }
  vec3 q = p - eye; float depth = -q.z;
  float s = sin(tilt), c = cos(tilt);
  vec3 cam = vec3(q.x, q.y * c + depth * s, depth * c - q.y * s);
  vec2 ndc = vec2(cam.x * focal * view.y / view.x, cam.y * focal) / cam.z;
  float far = kind > 1.5 && kind < 2.5 ? 1. : smoothstep(19., 9., cam.z);
  // Titik di belakang tulisan diredupkan supaya teks tetap mudah dibaca.
  vec2 spot = vec2(ndc.x + 1., 1. - ndc.y) * .5 * view / scale;
  float hush = 0., over = 0.;
  for (int i = 0; i < 6; i++) {
    vec2 gap = max(abs(spot - quiet[i].xy) - quiet[i].zw, 0.);
    if (quiet[i].z > 0.) over = max(over, 1. - smoothstep(2., 16., length(gap)));
    if (quiet[i].z > 0.) hush = max(hush, 1. - smoothstep(6., 70., length(gap)));
  }
  // Bola menjadi samar hanya di tempat ia melewati tulisan.
  if (kind > 4.5) alpha *= mix(1., .16, over);
  if (kind < 4.5) alpha *= mix(.2, 1., far) * smoothstep(1.6, 3., cam.z) * mix(1., .13, hush);
  gl_Position = vec4(ndc, 0., 1.);
  if (cam.z < .3) gl_Position = vec4(2., 2., 0., 1.);
  gl_PointSize = clamp(size * focal * view.y * .5 / cam.z, 1.25, 26.);
  tint = vec4(colour * alpha, alpha * (kind > 4.5 ? .95 : .55));
}`
const fragment = `
in vec4 tint; out vec4 result;
void main() {
  float d = length(gl_PointCoord - .5);
  float a = smoothstep(.5, .28, d);
  if (a <= 0.) discard;
  result = tint * a;
}`

function build(dense: boolean, goal: Goal) {
  const random = seeded(7)
  const data: number[] = []
  const add = (kind: number, x: number, y: number, z: number, extra = 0) => data.push(x, y, z, kind, random(), extra)
  const gap = dense ? 0.115 : 0.16
  for (let z = -13; z < -2.2; z += gap)
    for (let x = -8.4; x < 8.4; x += gap) add(GRASS, x + (random() - 0.5) * gap * 0.5, 0, z + (random() - 0.5) * gap * 0.5)

  const step = dense ? 0.035 : 0.055
  const stroke = (x1: number, z1: number, x2: number, z2: number) => {
    const count = Math.ceil(Math.hypot(x2 - x1, z2 - z1) / step)
    for (let i = 0; i <= count; i++)
      for (const side of [-0.02, 0.02]) add(LINE, x1 + ((x2 - x1) * i) / count + side + (random() - 0.5) * 0.02, 0.01, z1 + ((z2 - z1) * i) / count + side)
  }
  const box = (half: number, deep: number) => {
    stroke(goal.x - half, goal.z, goal.x - half, goal.z + deep)
    stroke(goal.x + half, goal.z, goal.x + half, goal.z + deep)
    stroke(goal.x - half, goal.z + deep, goal.x + half, goal.z + deep)
  }
  stroke(-6.4, goal.z, 6.4, goal.z); stroke(-6.4, goal.z, -6.4, -2.4); stroke(6.4, goal.z, 6.4, -2.4)
  stroke(-6.4, -5.1, 6.4, -5.1)
  box(3.4, 2.7); box(2.2, 1.1)
  for (let angle = 0; angle < Math.PI * 2; angle += step / 1.5) add(LINE, goal.x + Math.cos(angle) * 1.5, 0.01, -5.1 + Math.sin(angle) * 1.5)

  // Tribun bertingkat di belakang gawang dan di kedua sisi.
  const seat = dense ? 0.17 : 0.25
  for (let row = 0; row < 15; row++) {
    const lift = 0.35 + row * 0.2, back = row * 0.34
    for (let x = -11; x < 11; x += seat) if (random() > 0.22) add(CROWD, x + random() * 0.08, lift + random() * 0.05, -13.2 - back, random())
    for (const side of [-1, 1])
      for (let z = -13; z < -3.4; z += seat) if (random() > 0.22) add(CROWD, side * (7.6 + back), lift + random() * 0.05, z, random())
  }

  const { x, z, half, height, depth } = goal
  for (let i = 0; i <= 1; i += dense ? 0.012 : 0.02) {
    add(GOAL, x - half, height * i, z); add(GOAL, x + half, height * i, z); add(GOAL, x - half + half * 2 * i, height, z)
  }
  for (let i = 0; i <= 32; i++)
    for (let j = 0; j <= 60; j++) {
      const across = i / 32, along = j / 60
      add(GOAL, x - half + half * 2 * across, height * along, z - depth, 1)
      if (i % 2 === 0) add(GOAL, x - half + half * 2 * along, height * across, z - depth, 1)
      if (i % 3 === 0 && j % 2 === 0) { add(GOAL, x - half, height * across, z - depth * along, 0.4); add(GOAL, x + half, height * across, z - depth * along, 0.4); add(GOAL, x - half + half * 2 * across, height, z - depth * along, 0.4) }
    }
  for (let i = 0; i < (dense ? 420 : 200); i++) add(DUST, (random() - 0.5) * 12, 0.2 + random() * 3.2, -2.6 - random() * 9, 0.2 + random())

  // Pola bola: bercak di sekitar 12 titik sudut ikosahedron.
  const golden = (1 + Math.sqrt(5)) / 2, scale = Math.hypot(1, golden)
  const patches = [-1, 1].flatMap((a) => [-golden, golden].flatMap((b) => [[0, a, b], [a, b, 0], [b, 0, a]])).map((v) => v.map((value) => value / scale))
  const total = dense ? 1100 : 700
  for (let i = 0; i < total; i++) {
    const y = 1 - (2 * (i + 0.5)) / total, radius = Math.sqrt(1 - y * y), angle = i * 2.399963
    const point = [Math.cos(angle) * radius, y, Math.sin(angle) * radius]
    const near = Math.max(...patches.map((patch) => patch[0] * point[0] + patch[1] * point[1] + patch[2] * point[2]))
    add(BALL, point[0], point[1], point[2], near > 0.93 ? 1 : 0)
  }
  return new Float32Array(data)
}

export type Pitch = {
  /** Posisi kursor dalam piksel terhadap kanvas, atau null saat kursor pergi. */
  point: (x: number, y: number) => void
  leave: () => void
  kick: () => void
  /** Tempat meja putar robot dalam piksel, supaya bola tidak menembusnya. */
  robot: (x: number, y: number, radius: number) => void
  /** Kotak tulisan dalam piksel: pusat x, pusat y, setengah lebar, setengah tinggi. Paling banyak enam. */
  quiet: (boxes: number[][]) => void
  scroll: (passed: number) => void
  run: (running: boolean) => void
  dispose: () => void
}
type Options = { onGoal: () => void; onBall: (facing: number) => void }

export function createPitch(canvas: HTMLCanvasElement, { onGoal, onBall }: Options): Pitch | null {
  const coarse = matchMedia('(pointer: coarse)').matches || innerWidth < 1024
  const points = createPoints(canvas, vertex, fragment)
  if (!points) return null
  const { gl, uniform } = points
  const goal = innerWidth < innerHeight ? tall : wide
  const data = build(!coarse, goal)
  fill(gl, data, [3, 3])
  const count = data.length / 6

  const ball = { x: -0.6, y: RADIUS, z: -6, vx: 0, vy: 0, vz: 0 }
  const aim = { x: -0.6, z: -6, active: false, since: -10 }
  const gaze = { x: 0, y: 0, tx: 0, ty: 0 }
  const table = { x: 1.6, z: -4.6, r: 0 }
  const shot = { phase: 'none' as 'none' | 'fly' | 'rest', start: 0, length: 0.7, x: 0, y: 0, z: 0, tx: 0, ty: 0 }
  const shock = [0, 0, -99], net = [0, 0, 0]
  let roll = [1, 0, 0, 0, 1, 0, 0, 0, 1]
  const hushed = new Float32Array(24)
  let cheer = 0, wake = 0, passed = 0, time = 0, last = 0, frame = 0, running = false, ratio = coarse ? 1.5 : 2
  let width = 1, height = 1, slow = 0, seen = 0, focal = 1 / HALF_FOV, placed: [number, number, number] | null = null
  const tilt = Math.atan(HORIZON * HALF_FOV)

  const eye = () => [gaze.x * 0.45, EYE + gaze.y * 0.22 + passed * 1.5, passed * 0.9] as const

  /** Titik di rumput yang berada tepat di bawah piksel ini. */
  function ground(px: number, py: number) {
    const nx = ((px / width) * 2 - 1) * (width / height) / focal, ny = (1 - (py / height) * 2) / focal
    const down = ny * Math.cos(tilt) - Math.sin(tilt)
    const ahead = Math.cos(tilt) + ny * Math.sin(tilt)
    const [x, y, z] = eye()
    const reach = down < -0.01 ? y / -down : 200
    return { x: x + nx * reach, z: z - ahead * reach }
  }
  function settle() {
    if (!placed) return
    const middle = ground(placed[0], placed[1]), edge = ground(placed[0] + placed[2], placed[1])
    Object.assign(table, { x: middle.x, z: middle.z, r: edge.x - middle.x + RADIUS * 1.3 })
  }
  function spin(dx: number, dz: number) {
    const angle = Math.hypot(dx, dz) / RADIUS
    if (angle < 1e-5) return
    const x = dz / RADIUS / angle, z = -dx / RADIUS / angle, s = Math.sin(angle), c = Math.cos(angle), k = 1 - c
    const m = [c + x * x * k, z * s, x * z * k, -z * s, c, x * s, x * z * k, -x * s, c + z * z * k]
    const r = roll, out: number[] = []
    for (let column = 0; column < 3; column++) for (let row = 0; row < 3; row++) out.push(m[row] * r[column * 3] + m[3 + row] * r[column * 3 + 1] + m[6 + row] * r[column * 3 + 2])
    roll = out
  }

  function move(delta: number) {
    const fromX = ball.x, fromZ = ball.z
    if (shot.phase === 'fly') {
      const s = Math.min(1, (time - shot.start) / shot.length)
      ball.x = shot.x + (shot.tx - shot.x) * s
      ball.z = shot.z + (goal.z - goal.depth * 0.8 - shot.z) * s
      ball.y = shot.y + (shot.ty - shot.y) * s + 4 * 0.55 * s * (1 - s)
      if (s === 1) {
        shot.phase = 'rest'; shot.start = time
        net[0] = ball.x; net[1] = ball.y; net[2] = 1.4
        shock[0] = ball.x; shock[1] = goal.z; shock[2] = time
        cheer = 1; ball.vy = 0; onGoal()
      }
    } else if (shot.phase === 'rest') {
      ball.vy -= 6 * delta
      ball.y += ball.vy * delta
      if (ball.y < RADIUS) { ball.y = RADIUS; ball.vy *= -0.45 }
      if (time - shot.start > 1.3) { shot.phase = 'none'; ball.y = RADIUS; ball.vx = ball.vz = 0 }
    } else {
      if (!aim.active && time - aim.since > 2.5) {
        // Tanpa kursor, bola berkeliling pelan di sekitar robot.
        aim.x = -0.7 + Math.sin(time * 0.42) * 1.9
        aim.z = -6.4 + Math.sin(time * 0.61 + 1) * 1.9
      }
      ball.vx += ((aim.x - ball.x) * 26 - ball.vx * 7.5) * delta
      ball.vz += ((aim.z - ball.z) * 26 - ball.vz * 7.5) * delta
      const speed = Math.hypot(ball.vx, ball.vz), top = 9
      if (speed > top) { ball.vx *= top / speed; ball.vz *= top / speed }
      ball.x += ball.vx * delta; ball.z += ball.vz * delta
      const gapX = ball.x - table.x, gapZ = ball.z - table.z, gap = Math.hypot(gapX, gapZ)
      if (gap < table.r && gap > 0.001) { ball.x = table.x + (gapX / gap) * table.r; ball.z = table.z + (gapZ / gap) * table.r }
    }
    spin(ball.x - fromX, ball.z - fromZ)
    const speed = Math.hypot(ball.x - fromX, ball.z - fromZ) / Math.max(delta, 0.001)
    wake += (Math.min(1, speed / 5) - wake) * Math.min(1, delta * 6)
    cheer *= Math.exp(-delta * 0.75)
    net[2] *= Math.exp(-delta * 3.2)
    gaze.x += (gaze.tx - gaze.x) * Math.min(1, delta * 3)
    gaze.y += (gaze.ty - gaze.y) * Math.min(1, delta * 3)
    onBall((Math.atan2(ball.x - table.x, ball.z - table.z) * 180) / Math.PI)
  }

  function draw() {
    const [x, y, z] = eye()
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(uniform('view'), canvas.width, canvas.height)
    gl.uniform2f(uniform('spread'), -gaze.x, -gaze.y)
    gl.uniform3f(uniform('eye'), x, y, z)
    gl.uniform3f(uniform('ball'), ball.x, ball.y, ball.z)
    gl.uniform3f(uniform('shock'), shock[0], shock[1], shock[2])
    gl.uniform3f(uniform('net'), net[0], net[1], net[2])
    gl.uniformMatrix3fv(uniform('roll'), false, roll)
    gl.uniform1f(uniform('time'), time)
    gl.uniform1f(uniform('focal'), focal)
    gl.uniform1f(uniform('tilt'), tilt)
    gl.uniform1f(uniform('cheer'), cheer)
    gl.uniform1f(uniform('glow'), shot.phase === 'none' ? 1 : 0.7)
    gl.uniform1f(uniform('wake'), shot.phase === 'none' ? wake : 0)
    gl.uniform1f(uniform('scale'), canvas.width / width)
    gl.uniform4fv(uniform('quiet'), hushed)
    gl.drawArrays(gl.POINTS, 0, count)
  }

  function tick(now: number) {
    frame = 0
    const gap = (now - last) / 1000
    last = now
    // Perangkat yang lambat mendapat resolusi lebih rendah, bukan gerakan yang tersendat.
    if (gap < 0.5) { seen++; slow += gap; if (seen === 45) { if (slow / seen > 0.024 && ratio > 0.75) { ratio = Math.max(0.75, ratio * 0.7); size() } seen = 0; slow = 0 } }
    const delta = Math.min(gap, 0.05)
    time += delta
    move(delta / 2); move(delta / 2)
    draw()
    if (running) frame = requestAnimationFrame(tick)
  }

  function size() {
    width = canvas.clientWidth || 1; height = canvas.clientHeight || 1
    const scale = Math.min(devicePixelRatio, ratio)
    canvas.width = Math.round(width * scale); canvas.height = Math.round(height * scale)
    focal = 1 / HALF_FOV
    settle()
    if (!frame) draw()
  }
  const observer = new ResizeObserver(size)
  observer.observe(canvas)
  size()

  return {
    point(x, y) {
      const spot = ground(x, y)
      aim.active = true
      const [, high, back] = eye()
      aim.z = Math.max(FAR, Math.min(back + (NEAR * high) / EYE, spot.z))
      const reach = (width / height) * HALF_FOV * (back - aim.z) * 0.94
      aim.x = Math.max(-reach, Math.min(reach, spot.z < FAR ? (spot.x * FAR) / spot.z : spot.x))
      gaze.tx = (x / width) * 2 - 1; gaze.ty = 1 - (y / height) * 2
    },
    leave() { aim.active = false; aim.since = time; gaze.tx = gaze.ty = 0 },
    kick() {
      if (shot.phase !== 'none') return
      const side = Math.random() * 2 - 1
      Object.assign(shot, {
        phase: 'fly', start: time, x: ball.x, y: ball.y, z: ball.z, tx: goal.x + side * goal.half * 0.78, ty: 0.3 + Math.random() * 0.7,
        length: Math.max(0.42, Math.min(0.85, Math.hypot(goal.x - ball.x, goal.z - ball.z) / 10)),
      })
      shock[0] = ball.x; shock[1] = ball.z; shock[2] = time
    },
    robot(x, y, radius) { placed = [x, y, radius]; settle() },
    quiet(boxes) { hushed.fill(0); boxes.slice(0, 6).forEach((box, index) => hushed.set(box, index * 4)) },
    scroll(value) { passed = value; settle() },
    run(value) {
      running = value
      if (running && !frame) { last = performance.now(); frame = requestAnimationFrame(tick) }
      if (!running) { cancelAnimationFrame(frame); frame = 0; draw() }
    },
    dispose() { running = false; cancelAnimationFrame(frame); observer.disconnect(); points.dispose() },
  }
}
