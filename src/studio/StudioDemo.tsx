import { useCallback, useEffect, useRef, useState } from 'react'
import { useSite } from '../content/text'
import { Slider } from '../ui/Slider'
import { joints, sample, totalDuration, wave, type Channel, type Keyframe } from './motion'
import type { StudioScene } from './scene'

export function StudioDemo() {
  const { t, asset } = useSite()
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<StudioScene | null>(null)
  const clock = useRef(0)
  const greeted = useRef(false)
  const [frames, setFrames] = useState<Keyframe[]>(wave)
  const [selected, setSelected] = useState(2)
  const [time, setTime] = useState<number | null>(null)
  const playing = time !== null
  const current = playing ? sample(frames, time) : { pose: frames[selected].pose, index: selected }
  const latest = useRef(current.pose)

  useEffect(() => {
    latest.current = current.pose
    scene.current?.show(current.pose)
  })

  const stop = useCallback(() => { cancelAnimationFrame(clock.current); setTime(null) }, [])
  const play = useCallback((keyframes: Keyframe[]) => {
    cancelAnimationFrame(clock.current)
    const total = totalDuration(keyframes), start = performance.now()
    const step = () => {
      const elapsed = (performance.now() - start) / 1000
      if (elapsed >= total) { setTime(null); setSelected(keyframes.length - 1); return }
      setTime(elapsed)
      clock.current = requestAnimationFrame(step)
    }
    setTime(0)
    clock.current = requestAnimationFrame(step)
  }, [])

  useEffect(() => {
    const element = host.current!
    let disposed = false
    const near = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return
      near.disconnect()
      const { createStudioScene } = await import('./scene')
      if (disposed) return
      scene.current = createStudioScene(element)
      scene.current?.show(latest.current)
    }, { rootMargin: '700px' })
    near.observe(element)
    // Robot menyapa sekali saat demo pertama kali terlihat.
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || !scene.current || greeted.current) return
      greeted.current = true
      seen.disconnect()
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) play(wave)
    }, { threshold: [0.6, 0.8, 1] })
    seen.observe(element)
    return () => { disposed = true; near.disconnect(); seen.disconnect(); cancelAnimationFrame(clock.current); scene.current?.dispose(); scene.current = null }
  }, [play])

  function edit(channel: Channel, value: number) {
    greeted.current = true
    stop()
    setSelected(current.index)
    setFrames((all) => all.map((frame, index) => (index === current.index ? { ...frame, pose: { ...frame.pose, [channel]: value } } : frame)))
  }

  return (
    <div className="border border-navy" data-studio>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_380px]">
        <div ref={host} role="img" aria-label={t({ en: 'Demo humanoid from BFC Motion Studio in its current pose', id: 'Humanoid demo BFC Motion Studio pada pose saat ini' })} className="relative h-[420px] overflow-hidden bg-mist lg:h-[540px]">
          <img src={asset('studio/pose.webp')} alt="" loading="lazy" className="absolute inset-0 size-full object-contain [&:has(+canvas)]:hidden" />
        </div>
        <div className="flex flex-col gap-2.5 border-t border-fog p-5 lg:border-l lg:border-t-0 lg:p-7">
          <h3 className="pb-1 text-xl font-semibold text-navy">{t({ en: 'Joint angles in pose', id: 'Sudut sendi pada pose' })} {current.index + 1}</h3>
          {joints.map(({ channel, label, min, max }) => (
            <Slider key={channel} label={t(label)} value={current.pose[channel]} min={min} max={max} unit="°" onChange={(value) => edit(channel, value)} />
          ))}
          <button type="button" className="mt-auto min-h-11 self-start border border-navy px-4 text-navy transition-colors hover:bg-navy hover:text-mist" onClick={() => { stop(); setFrames(wave); setSelected(2) }}>
            {t({ en: 'Restore the wave', id: 'Kembalikan gerakan sapa' })}
          </button>
        </div>
      </div>
      <div className="flex flex-col border-t border-navy sm:flex-row">
        <button type="button" className="min-h-14 bg-orange text-lg font-semibold text-night transition-colors hover:bg-[#ff8a42] sm:min-h-21 sm:w-33 sm:flex-none" onClick={() => { greeted.current = true; if (playing) stop(); else play(frames) }}>
          {playing ? t({ en: 'Stop', id: 'Berhenti' }) : t({ en: 'Play', id: 'Putar' })}
        </button>
        <div className="relative flex min-w-0 flex-1">
          {frames.map((frame, index) => (
            <button
              key={frame.name.en} type="button" aria-pressed={index === current.index} style={{ flexGrow: frame.duration }}
              className={`min-w-0 basis-0 border-l border-fog px-2.5 py-3 text-left text-[15px] leading-tight transition-colors sm:px-3 ${index === current.index ? 'bg-navy text-white' : 'bg-white hover:bg-mist'}`}
              onClick={() => { greeted.current = true; stop(); setSelected(index) }}
            ><strong className="block font-semibold">{t(frame.name)}</strong><span className="tabular-nums">{frame.duration.toFixed(1)} s</span></button>
          ))}
          {playing && <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-[3px] bg-orange" style={{ left: `${(time / totalDuration(frames)) * 100}%` }} />}
        </div>
      </div>
    </div>
  )
}
