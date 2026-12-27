import { useEffect, useRef, useState, type RefObject } from 'react'
import { useSite } from '../content/text'
import { isPaused, onPause, setPaused, usePaused } from './pause'
import type { Pitch } from './pitch'

type Props = {
  /** Gambar robot yang berdiri di lapangan ini. */
  robot: RefObject<HTMLElement | null>
  /** Arah bola dari robot dalam derajat, 0 berarti ke arah kamera. */
  onBall?: (facing: number) => void
  className?: string
}
/** Bagian yang sudah punya fungsi klik sendiri tidak ikut menendang bola. */
const BUSY = 'a, button, input, label, [data-robot]'

/** Lapangan titik di belakang satu bagian halaman, beserta tombol tendang dan jedanya. */
export function PitchField({ robot, onBall, className = '' }: Props) {
  const { t } = useSite()
  const canvas = useRef<HTMLCanvasElement>(null)
  const pitch = useRef<Pitch | null>(null)
  const report = useRef(onBall)
  const [ready, setReady] = useState(false)
  const [goals, setGoals] = useState(0)
  const paused = usePaused()

  useEffect(() => { report.current = onBall })
  useEffect(() => {
    // Tanpa animasi, lapangan tetap digambar sekali sebagai latar diam.
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const element = canvas.current!
    const section = element.closest<HTMLElement>('[data-field]')!
    const mouse = matchMedia('(hover: hover) and (pointer: fine)')
    let disposed = false, visible = false
    const update = () => pitch.current?.run(visible && !calm && !document.hidden && !isPaused())
    const place = () => {
      const stand = robot.current?.getBoundingClientRect(), home = element.getBoundingClientRect()
      if (stand) pitch.current?.robot(stand.left - home.left + stand.width * 0.5, stand.top - home.top + stand.height * 0.873, stand.width * 0.425)
      pitch.current?.quiet([...section.querySelectorAll('[data-quiet]')].map((text) => text.getBoundingClientRect()).filter((text) => text.width)
        .map((text) => [text.left - home.left + text.width / 2, text.top - home.top + text.height / 2, text.width / 2, text.height / 2]))
    }
    const move = (event: PointerEvent) => {
      if (calm || !mouse.matches) return
      const home = element.getBoundingClientRect()
      pitch.current?.point(event.clientX - home.left, event.clientY - home.top)
    }
    const leave = () => pitch.current?.leave()
    const click = (event: MouseEvent) => { if (!calm && !isPaused() && !(event.target as Element).closest(BUSY) && !getSelection()?.toString()) pitch.current?.kick() }
    const scroll = () => {
      if (calm) return
      const box = section.getBoundingClientRect()
      pitch.current?.scroll(Math.min(1, Math.max(0, -box.top / box.height)))
    }
    async function start() {
      const { createPitch } = await import('./pitch')
      if (disposed) return
      pitch.current = createPitch(element, { onGoal: () => setGoals((value) => value + 1), onBall: (facing) => report.current?.(facing) })
      if (!pitch.current) return
      place(); scroll(); update(); setReady(true)
    }
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !pitch.current) void start()
      update()
    }, { rootMargin: '80px' })
    const resize = new ResizeObserver(() => { place(); update() })
    // Tulisan dan robot tampil lebih dulu, baru lapangannya.
    const begin = () => { watch.observe(section); resize.observe(section) }
    if (document.readyState === 'complete') begin()
    else window.addEventListener('load', begin, { once: true })
    const forget = onPause(update)
    document.addEventListener('visibilitychange', update)
    section.addEventListener('pointermove', move)
    section.addEventListener('pointerleave', leave)
    section.addEventListener('click', click)
    window.addEventListener('scroll', scroll, { passive: true })
    return () => {
      disposed = true
      watch.disconnect(); resize.disconnect(); forget()
      window.removeEventListener('load', begin)
      document.removeEventListener('visibilitychange', update)
      section.removeEventListener('pointermove', move)
      section.removeEventListener('pointerleave', leave)
      section.removeEventListener('click', click)
      window.removeEventListener('scroll', scroll)
      pitch.current?.dispose(); pitch.current = null
    }
  }, [robot])

  const button = 'min-h-11 border border-rule bg-night px-4 transition-colors hover:border-mist hover:bg-[#2a3852]'
  return (
    <>
      <canvas ref={canvas} aria-hidden="true" data-pitch={ready ? 'ready' : undefined} className={`pointer-events-none absolute inset-0 -z-10 size-full [mask-image:linear-gradient(#000_88%,transparent)] transition-opacity duration-1000 motion-reduce:transition-none ${ready ? 'opacity-100' : 'opacity-0'}`} />
      <div className={`z-[3] flex flex-col gap-3 text-[15px] ${ready ? '' : 'invisible'} motion-reduce:hidden ${className}`}>
        <p role="status" className="min-h-9 text-2xl font-semibold leading-9 tabular-nums [font-stretch:112%]">{goals > 0 && t({ en: `${goals} ${goals === 1 ? 'goal' : 'goals'}`, id: `${goals} gol` })}</p>
        <p data-quiet className="text-fog lg:hidden xl:block">
          <span className="hidden pointer-fine:inline">{t({ en: 'Move the cursor to dribble. Click the pitch to shoot.', id: 'Gerakkan kursor untuk menggiring. Klik lapangan untuk menendang.' })}</span>
          <span className="pointer-fine:hidden">{t({ en: 'Tap the pitch to shoot.', id: 'Ketuk lapangan untuk menendang.' })}</span>
        </p>
        <p className="flex flex-wrap items-center gap-2">
          <button type="button" className={button} disabled={paused} onClick={() => pitch.current?.kick()}>{t({ en: 'Shoot', id: 'Tendang' })}</button>
          <button type="button" className={button} onClick={() => setPaused(!paused)}>{paused ? t({ en: 'Resume', id: 'Lanjut' }) : t({ en: 'Pause', id: 'Jeda' })}</button>
        </p>
      </div>
    </>
  )
}
