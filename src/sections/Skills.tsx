import { useEffect, useRef, useState } from 'react'
import { skills } from '../content/site'
import { useSite } from '../content/text'
import type { Cloud } from '../robot/cloud'

export function Skills() {
  const { t, asset } = useSite()
  const section = useRef<HTMLElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const cloud = useRef<Cloud | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const area = section.current!, sheet = canvas.current!, photo = image.current!
    let disposed = false
    const near = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return
      near.disconnect()
      photo.loading = 'eager'
      try { await photo.decode() } catch { return }
      const { createCloud } = await import('../robot/cloud')
      if (disposed) return
      cloud.current = createCloud(sheet, photo)
      if (!cloud.current) return
      setReady(true)
      seen.observe(sheet)
    }, { rootMargin: '500px' })
    // Titik berkumpul menjadi robot saat bagian ini terlihat.
    const seen = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { seen.disconnect(); cloud.current?.gather() } }, { threshold: 0.3 })
    near.observe(area)
    const mouse = matchMedia('(hover: hover) and (pointer: fine)')
    const move = (event: PointerEvent) => {
      if (!mouse.matches) return
      const box = sheet.getBoundingClientRect()
      const x = ((event.clientX - box.left) / box.width) * 2 - 1, y = 1 - ((event.clientY - box.top) / box.height) * 2
      cloud.current?.point(x, y, Math.abs(x) < 1.1 && Math.abs(y) < 1.1)
    }
    const leave = () => cloud.current?.leave()
    area.addEventListener('pointermove', move)
    area.addEventListener('pointerleave', leave)
    return () => {
      disposed = true
      near.disconnect(); seen.disconnect()
      area.removeEventListener('pointermove', move)
      area.removeEventListener('pointerleave', leave)
      cloud.current?.dispose(); cloud.current = null
    }
  }, [])

  const column = (side: 'left' | 'right') => (
    <ul className={`flex flex-col justify-around gap-7 ${side === 'right' ? 'lg:text-right' : ''}`}>
      {skills[side].map((skill) => (
        <li
          key={skill.name.en} className={`group relative pb-3.5 ${side === 'left' ? 'lg:-mr-12' : 'lg:-ml-12'}`}
          onPointerEnter={() => cloud.current?.show(skill.part)} onPointerLeave={() => cloud.current?.show(null)}
        >
          <h3 className="text-2xl font-semibold leading-snug text-navy">{t(skill.name)}</h3>
          <p>{t(skill.items)}</p>
          <span data-draw className={`absolute inset-x-0 bottom-0 h-px bg-navy ${side === 'left' ? 'origin-left' : 'origin-left lg:origin-right'}`} />
          <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-[3px] scale-x-0 bg-orange transition-transform duration-300 group-hover:scale-x-100 ${side === 'left' ? 'origin-left' : 'origin-right'}`} />
        </li>
      ))}
    </ul>
  )
  return (
    <section ref={section} id="skills" className="overflow-hidden bg-mist pb-10 pt-18 lg:pb-12 lg:pt-20">
      <div className="shell flex flex-col gap-8 lg:gap-10">
        <h2 className="display text-[clamp(2.2rem,4vw,3.4rem)] text-navy">{t({ en: 'What I use, and where it goes', id: 'Yang saya pakai, dan letaknya' })}</h2>
        <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_420px_minmax(0,1fr)] lg:gap-0">
          {column('left')}
          <div className="relative -order-1 mx-auto lg:order-none">
            <img ref={image} src={asset('robot/front.webp')} width={900} height={1300} loading="lazy" className={`h-[480px] w-auto object-contain lg:h-[640px] ${ready ? 'opacity-0' : ''}`} alt={t({ en: 'Front view of the adult-size humanoid', id: 'Humanoid adult-size tampak depan' })} />
            <canvas ref={canvas} aria-hidden="true" data-cloud={ready ? 'ready' : undefined} className={`pointer-events-none absolute inset-y-0 left-1/2 h-full w-[min(100vw,760px)] -translate-x-1/2 ${ready ? '' : 'invisible'}`} />
          </div>
          {column('right')}
        </div>
      </div>
    </section>
  )
}
