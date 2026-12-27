import {
  ACESFilmicToneMapping, BoxGeometry, BufferGeometry, CapsuleGeometry, CylinderGeometry, DirectionalLight, GridHelper, Group,
  HemisphereLight, MathUtils, Mesh, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, ShadowMaterial, SphereGeometry, Vector3, WebGLRenderer,
} from 'three'
import robot from './robot.json'
import type { Pose } from './motion'

type Shape = [kind: string, position: number[], size: number[], material: string, name: string]
type Body = { n: string; p: number[]; a?: number[]; g: Shape[]; c: Body[] }
export type StudioScene = { show: (pose: Pose) => void; dispose: () => void }

/** Pemetaan sudut Studio ke sendi model demo, termasuk mekanisme paralel lutut dan pergelangan. */
function toJoints(pose: Pose) {
  const angles: Record<string, number> = {}
  for (const [name, value] of Object.entries(pose)) {
    const degrees = name.endsWith('_shoulder_pitch') ? value - 90 : name.endsWith('_ankle_pitch') ? -value : value
    angles[name] = MathUtils.degToRad(degrees)
  }
  for (const side of ['left', 'right']) {
    angles[`${side}_knee_return`] = -angles[`${side}_hip_pitch`]
    angles[`${side}_ankle_return`] = -angles[`${side}_ankle_pitch`]
  }
  return angles
}

function geometry(kind: string, size: number[]): BufferGeometry {
  switch (kind) {
    case 'box': return new BoxGeometry(size[0] * 2, size[1] * 2, size[2] * 2)
    case 'sph': return new SphereGeometry(size[0], 32, 20)
    case 'ell': return new SphereGeometry(1, 40, 28).scale(size[0], size[1], size[2])
    case 'cap': return new CapsuleGeometry(size[0], size[1] * 2, 10, 28).rotateX(Math.PI / 2)
    default: return new CylinderGeometry(size[0], size[0], size[1] * 2, 32).rotateX(Math.PI / 2)
  }
}

export function createStudioScene(host: HTMLElement): StudioScene | null {
  // Uji dulu agar perangkat tanpa WebGL tidak menulis error di console.
  const probe = document.createElement('canvas')
  if (!probe.getContext('webgl2')) return null
  const renderer = new WebGLRenderer({ antialias: true, alpha: true })
  const modest = (navigator.hardwareConcurrency ?? 4) <= 4 || matchMedia('(pointer: coarse)').matches
  renderer.setPixelRatio(Math.min(devicePixelRatio, modest ? 1.5 : 2))
  renderer.shadowMap.enabled = true
  renderer.toneMapping = ACESFilmicToneMapping
  const canvas = renderer.domElement
  canvas.className = 'absolute inset-0 size-full cursor-grab touch-pan-y active:cursor-grabbing'
  canvas.setAttribute('aria-hidden', 'true')

  const scene = new Scene()
  const camera = new PerspectiveCamera(26, 1, 0.1, 20)
  camera.up.set(0, 0, 1)
  const materials: Record<string, MeshStandardMaterial> = {
    shell: new MeshStandardMaterial({ color: 0xe9edf1, roughness: 0.42, metalness: 0.08 }),
    joint: new MeshStandardMaterial({ color: 0x1b263b, roughness: 0.45, metalness: 0.25 }),
    accent: new MeshStandardMaterial({ color: 0xf26a1b, roughness: 0.5 }),
    visor: new MeshStandardMaterial({ color: 0x0d1422, roughness: 0.18, metalness: 0.3 }),
  }
  scene.add(new HemisphereLight(0xffffff, 0xb9c4d2, 1.5))
  const key = new DirectionalLight(0xffffff, 2.6)
  key.position.set(1.6, -1.2, 2.4)
  key.castShadow = true
  key.shadow.mapSize.setScalar(modest ? 512 : 1024)
  Object.assign(key.shadow.camera, { left: -0.8, right: 0.8, top: 0.9, bottom: -0.6, near: 0.5, far: 6 })
  const fill = new DirectionalLight(0x9cc3e0, 0.9)
  fill.position.set(-1.5, 1.6, 1)
  const floor = new Mesh(new PlaneGeometry(8, 8), new ShadowMaterial({ opacity: 0.2 }))
  floor.receiveShadow = true
  const grid = new GridHelper(2.4, 24, 0x3a7ca5, 0xb9c4d0)
  grid.rotation.x = Math.PI / 2
  grid.position.z = 0.0005
  Object.assign(grid.material, { transparent: true, opacity: 0.55 })
  scene.add(key, fill, floor, grid)

  const jointGroups = new Map<string, { group: Group; axis: Vector3 }>()
  const soles: { mesh: Mesh; size: number[] }[] = []
  function build(body: Body, parent: Group | Scene) {
    const group = new Group()
    group.position.fromArray(body.p)
    parent.add(group)
    if (body.a) jointGroups.set(body.n, { group, axis: new Vector3().fromArray(body.a) })
    for (const [kind, position, size, material, name] of body.g) {
      const mesh = new Mesh(geometry(kind, size), materials[material])
      mesh.position.fromArray(position)
      mesh.castShadow = mesh.receiveShadow = true
      group.add(mesh)
      if (name.endsWith('sole')) soles.push({ mesh, size })
    }
    body.c.forEach((child) => build(child, group))
    return group
  }
  const root = build(robot as unknown as Body, scene)

  let azimuth = -0.62, sway = 0, rise = 0, towardX = 0, towardY = 0, frame = 0
  function draw() {
    frame = 0
    sway += (towardX - sway) * 0.1
    rise += (towardY - rise) * 0.1
    camera.position.set(Math.cos(azimuth + sway) * 2.75, Math.sin(azimuth + sway) * 2.75, 0.95 + rise)
    camera.lookAt(0, 0, 0.43)
    renderer.render(scene, camera)
    if (!canvas.isConnected) host.append(canvas)
    if (Math.abs(towardX - sway) + Math.abs(towardY - rise) > 0.002) ask()
  }
  const ask = () => { frame ||= requestAnimationFrame(draw) }
  const observer = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = host
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.fov = camera.aspect < 0.8 ? 34 : 26
    camera.updateProjectionMatrix()
    ask()
  })
  observer.observe(host)

  let grip: number | null = null
  canvas.addEventListener('pointerdown', (event) => { grip = event.clientX; canvas.setPointerCapture(event.pointerId) })
  canvas.addEventListener('pointermove', (event) => {
    if (grip === null) return
    azimuth -= (event.clientX - grip) * 0.009
    grip = event.clientX
    ask()
  })
  // Kamera sedikit bergeser mengikuti kursor supaya bentuk robot terasa tiga dimensi.
  if (matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
    host.addEventListener('pointermove', (event) => {
      const box = host.getBoundingClientRect()
      towardX = (0.5 - (event.clientX - box.left) / box.width) * 0.55
      towardY = ((event.clientY - box.top) / box.height - 0.5) * 0.5
      ask()
    })
    host.addEventListener('pointerleave', () => { towardX = towardY = 0; ask() })
  }
  const drop = () => { grip = null }
  canvas.addEventListener('pointerup', drop)
  canvas.addEventListener('pointercancel', drop)

  const corner = new Vector3()
  return {
    show(pose) {
      const angles = toJoints(pose)
      for (const [name, { group, axis }] of jointGroups) if (name in angles) group.quaternion.setFromAxisAngle(axis, angles[name])
      // Turunkan badan sampai sudut telapak terendah menyentuh lantai.
      root.position.z = 0
      scene.updateMatrixWorld(true)
      let lowest = Infinity
      for (const { mesh, size } of soles)
        for (let i = 0; i < 8; i++) {
          corner.set(i & 1 ? size[0] : -size[0], i & 2 ? size[1] : -size[1], i & 4 ? size[2] : -size[2]).applyMatrix4(mesh.matrixWorld)
          lowest = Math.min(lowest, corner.z)
        }
      root.position.z = -lowest
      ask()
    },
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      scene.traverse((object) => { if (object instanceof Mesh) object.geometry.dispose() })
      Object.values(materials).forEach((material) => material.dispose())
      renderer.dispose()
      canvas.remove()
    },
  }
}
