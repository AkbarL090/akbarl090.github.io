import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'
import { PitchField } from '../field/PitchField'
import { Header } from '../ui/Header'
import { both, useSite, type Text } from '../content/text'
import { createTurntable, type Turntable } from '../robot/turntable'

const notes: { text: [Text, Text]; top: number; width: number }[] = [
  { text: [{ en: 'Camera head', id: 'Kepala kamera' }, { en: 'pans and tilts', id: 'pan dan tilt' }], top: 0.145, width: 0.294 },
  { text: [{ en: 'Three joints', id: 'Tiga sendi' }, { en: 'in each arm', id: 'tiap lengan' }], top: 0.382, width: 0.2235 },
  { text: [{ en: 'Parallel links', id: 'Mekanisme paralel' }, { en: 'in both legs', id: 'di kedua kaki' }], top: 0.624, width: 0.2776 },
]
const DEGREES_PER_PIXEL = 0.45
/** Pada sudut 0 robot menghadap 30 derajat ke kanan kamera. */
const REST = 30

type RobotProps = { box: RefObject<HTMLDivElement | null>; table: RefObject<Turntable | null>; degrees: number; setDegrees: (value: number) => void }

function Robot({ box, table: tableRef, degrees, setDegrees }: RobotProps) {
  const { t, asset } = useSite()
  const canvas = useRef<HTMLCanvasElement>(null)
  const grip = useRef<{ x: number; time: number; speed: number } | null>(null)
  const sent = useRef(0)

  useEffect(() => {
    const element = canvas.current!
    const turntable = createTurntable(
      element,
      (index, small) => asset(`robot/${small ? 'small' : 'large'}/${String(index).padStart(2, '0')}.webp`),
      (value) => { sent.current = value; setDegrees(value) },
    )
    tableRef.current = turntable
    const hero = element.closest('section')!
    const connection = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    const load = () => turntable.load()
    const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 2500 }) : setTimeout(load, 800))
    // Pada mode hemat data atau jaringan lambat, gambar baru dimuat saat pengunjung memutar robot.
    if (!connection?.saveData && (connection?.effectiveType ?? '4g') === '4g') {
      if (document.readyState === 'complete') idle()
      else window.addEventListener('load', idle, { once: true })
    }
    const scroll = () => {
      const passed = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / hero.offsetHeight))
      turntable.lean('scroll', passed * 70)
    }
    window.addEventListener('scroll', scroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('load', idle)
      turntable.dispose()
    }
    // Panggung dibuat sekali. Alamat berkas tidak berubah selama halaman terbuka.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (degrees === sent.current) return
    sent.current = degrees
    tableRef.current?.load()
    tableRef.current?.turnTo(degrees)
  }, [degrees, tableRef])

  function grab(event: PointerEvent<HTMLDivElement>) {
    if (event.button) return
    event.currentTarget.setPointerCapture(event.pointerId)
    grip.current = { x: event.clientX, time: event.timeStamp, speed: 0 }
    tableRef.current?.load()
  }
  function drag(event: PointerEvent<HTMLDivElement>) {
    const from = grip.current
    if (!from) return
    const turned = (event.clientX - from.x) * DEGREES_PER_PIXEL
    const elapsed = Math.max(1, event.timeStamp - from.time)
    grip.current = { x: event.clientX, time: event.timeStamp, speed: from.speed * 0.6 + (turned / elapsed) * 1000 * 0.4 }
    tableRef.current?.drag(turned)
  }
  function drop(event: PointerEvent<HTMLDivElement>) {
    const from = grip.current
    grip.current = null
    if (from) tableRef.current?.release(event.timeStamp - from.time > 90 ? 0 : from.speed)
  }

  return (
    <div
      ref={box} data-robot
      className="lights relative mx-auto h-(--h) w-[calc(var(--h)*.7333)] cursor-grab touch-pan-y select-none active:cursor-grabbing lg:absolute lg:right-[calc(var(--h)*.0612+var(--edge))] lg:top-[-34px] lg:mx-0"
      onPointerDown={grab} onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop}
    >
      <canvas ref={canvas} aria-hidden="true" className="peer absolute inset-0 size-full" />
      <img
        src={asset('robot/hero.webp')} srcSet={`${asset('robot/hero-660.webp')} 660w, ${asset('robot/hero.webp')} 1100w`} sizes="(min-width: 64rem) 624px, 90vw"
        width={1100} height={1500} fetchPriority="high" draggable={false} className="absolute inset-0 size-full peer-data-[frame]:invisible"
        alt={t({ en: 'The new adult-size Barelang FC humanoid, in development for FIRA, on a turntable with degree marks', id: 'Humanoid adult-size baru Barelang FC yang sedang dikembangkan untuk FIRA, di atas meja putar berskala derajat' })}
      />
    </div>
  )
}

export function Hero() {
  const { t, lang } = useSite()
  const [degrees, setDegrees] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const table = useRef<Turntable | null>(null)
  /** Robot menoleh ke bola selama pengunjung belum memutarnya sendiri. */
  const watch = (facing: number) => {
    const chosen = Math.min(degrees, 360 - degrees) > 3
    table.current?.lean('ball', chosen ? 0 : Math.max(-72, Math.min(72, facing)) - REST)
  }
  return (
    <section data-field className="floodlit hero relative isolate overflow-hidden text-mist">
      <Header path="" />
      <div className="shell relative flex flex-col pb-8 lg:block lg:h-[calc(var(--h)-14px)] lg:pb-0">
        <h1 className="relative z-[1] pt-2 text-[clamp(3.1rem,14vw,6rem)] font-semibold leading-[.9] tracking-[-.045em] [font-stretch:112%] lg:pt-14 lg:text-[min(calc(10.3vw-19px),134px)]">
          Muhammad<br />Akbar Iqvi
        </h1>
        <div data-quiet className="relative z-[3] mt-6 flex flex-col gap-5 lg:mt-[clamp(1.5rem,5vw,5rem)] lg:w-[min(440px,36vw)]">
          <p className="text-2xl font-medium leading-tight">{t({ en: 'Robotics engineering student at Politeknik Negeri Batam', id: 'Mahasiswa Rekayasa Robotika di Politeknik Negeri Batam' })}</p>
          <p className="text-fog">{t({
            en: 'I work on how a humanoid goalkeeper decides when to move, and I build tools for editing humanoid motion.',
            id: 'Saya mengerjakan cara kiper humanoid memutuskan kapan bergerak, dan membuat alat untuk menyusun gerakan humanoid.',
          })}</p>
          <p className="flex flex-wrap gap-3 pt-1">
            <a href="#studio" className="bg-orange px-6 py-3.5 font-semibold text-night no-underline transition-colors hover:bg-[#ff8a42]">{t({ en: 'Explore projects', id: 'Lihat proyek' })}</a>
            <a href="#contact" className="border border-rule px-6 py-[13px] no-underline transition-colors hover:border-mist hover:bg-[#2a3852]">{t({ en: 'Contact me', id: 'Hubungi saya' })}</a>
          </p>
        </div>
        <Robot box={box} table={table} degrees={degrees} setDegrees={setDegrees} />
        {notes.map(({ text, top, width }) => (
          <p
            key={text[0].en}
            data-quiet className="leader absolute right-16 z-[2] hidden -translate-y-full border-b border-rule pb-1.5 text-right text-[15px] leading-tight text-fog lg:block"
            style={{ top: `calc(var(--h) * ${top} - 34px)`, width: `calc(var(--h) * ${width})` }}
          >{t(text[0])}<br />{t(text[1])}</p>
        ))}
        <div data-quiet className="relative z-[3] mt-3 lg:absolute lg:bottom-9 lg:left-16 lg:mt-0 lg:w-[min(440px,36vw)]">
          <p>{t({ en: 'Our new adult-size robot, in development for FIRA', id: 'Robot adult-size baru kami, sedang dikembangkan untuk FIRA' })}</p>
          <label className="grid grid-cols-[auto_1fr_3rem] items-center gap-4 text-[15px] text-fog">
            <span>{t({ en: 'Turn it around', id: 'Putar robotnya' })}</span>
            <input type="range" min={0} max={355} step={5} value={Math.round(degrees / 5) * 5 % 360} onChange={(event) => setDegrees(Number(event.target.value))} aria-valuetext={`${Math.round(degrees)} ${lang === 'en' ? 'degrees' : 'derajat'}`} />
            <output className="text-right tabular-nums text-mist">{t(both(String(Math.round(degrees) % 360)))}°</output>
          </label>
        </div>
      </div>
      <PitchField robot={box} onBall={watch} className="relative px-5 pb-9 lg:absolute lg:bottom-9 lg:left-[calc(max(0px,50vw-720px)+min(440px,36vw)+88px)] lg:w-[196px] lg:p-0" />
    </section>
  )
}
