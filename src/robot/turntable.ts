/**
 * Putaran robot memakai 72 gambar hasil render, satu untuk tiap 5 derajat.
 * Model 3D robot tidak diterbitkan karena tim hanya mengizinkan robot dilihat.
 * Tidak ada gambar yang digambar ulang saat robot diam.
 */
export const FRAMES = 72
const STEP = 360 / FRAMES

export type Turntable = {
  /** Sudut pilihan pengunjung dalam derajat. */
  turnTo: (degrees: number) => void
  /** Simpangan karena robot mengikuti bola atau halaman digulir. */
  lean: (source: 'ball' | 'scroll', degrees: number) => void
  drag: (degrees: number) => void
  release: (velocity: number) => void
  load: () => void
  dispose: () => void
}

export function createTurntable(canvas: HTMLCanvasElement, frameUrl: (index: number, small: boolean) => string, onTurn: (degrees: number) => void): Turntable {
  const context = canvas.getContext('2d')
  const small = matchMedia('(max-width: 63.99rem)').matches
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  // Ponsel memuat setiap gambar kedua.
  const stride = small ? 2 : 1
  const images = new Map<number, HTMLImageElement>()
  const lean = { ball: 0, scroll: 0 }
  let target = 0, shown = 0, momentum = 0, frame = 0, last = 0, drawn = -1, loading = false, disposed = false

  const wrap = (value: number) => ((value % 360) + 360) % 360

  function nearest(index: number) {
    for (let distance = 0; distance <= FRAMES / 2; distance++)
      for (const candidate of [index + distance, index - distance]) {
        const key = ((candidate % FRAMES) + FRAMES) % FRAMES
        if (images.has(key)) return key
      }
    return -1
  }

  function paint() {
    const index = nearest(Math.round(wrap(shown) / STEP) % FRAMES)
    if (index < 0 || index === drawn || !context) return
    const image = images.get(index)!
    if (canvas.width !== image.naturalWidth) { canvas.width = image.naturalWidth; canvas.height = image.naturalHeight }
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0)
    canvas.dataset.frame = String(index)
    drawn = index
  }

  function tick(now: number) {
    frame = 0
    const delta = Math.min((now - last) / 1000, 0.05)
    last = now
    if (Math.abs(momentum) > 4) {
      target += momentum * delta
      momentum *= Math.exp(-3.2 * delta)
      onTurn(wrap(target))
    } else momentum = 0
    const goal = target + lean.ball + lean.scroll
    shown = still.matches ? goal : goal + (shown - goal) * Math.exp(-9 * delta)
    if (Math.abs(goal - shown) < 0.4) shown = goal
    paint()
    if (momentum || shown !== goal) ask()
  }
  function ask() {
    if (frame || disposed) return
    if (!last || performance.now() - last > 100) last = performance.now()
    frame = requestAnimationFrame(tick)
  }

  async function load() {
    if (loading) return
    loading = true
    // Dari kasar ke halus, sehingga robot sudah bisa diputar sebelum semua gambar tiba.
    const order = [8, 4, 2, 1].flatMap((gap) => Array.from({ length: FRAMES / gap }, (_, i) => i * gap))
      .filter((index, position, all) => index % stride === 0 && all.indexOf(index) === position)
    const queue = [...order]
    await Promise.all(Array.from({ length: 6 }, async () => {
      while (queue.length && !disposed) {
        const index = queue.shift()!
        const image = new Image()
        image.src = frameUrl(index, small)
        try { await image.decode(); images.set(index, image); if (index !== drawn) ask() } catch { /* Gambar terdekat dipakai sebagai gantinya. */ }
      }
    }))
    canvas.dataset.ready = 'true'
  }

  return {
    turnTo(degrees) {
      momentum = 0
      const current = wrap(target)
      const change = ((degrees - current + 540) % 360) - 180
      target += change
      ask()
    },
    lean(source, degrees) { if (!still.matches && Math.abs(lean[source] - degrees) > 0.5) { lean[source] = degrees; ask() } },
    drag(degrees) { momentum = 0; target += degrees; onTurn(wrap(target)); ask() },
    release(velocity) { momentum = still.matches ? 0 : Math.max(-540, Math.min(540, velocity)); ask() },
    load,
    dispose() { disposed = true; cancelAnimationFrame(frame); images.clear() },
  }
}
