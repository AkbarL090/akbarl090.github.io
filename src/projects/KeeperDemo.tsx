import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { useSite } from '../content/text'
import { Slider } from '../ui/Slider'

const PENALTY_LINE = 102, SAVE_DISTANCE = 55
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(value)))

export function KeeperDemo({ dark = true }: { dark?: boolean }) {
  const { t } = useSite()
  const [ball, setBall] = useState({ x: 210, y: 86 })
  const [keeper, setKeeper] = useState(66)
  const ahead = ball.x - keeper
  const distance = Math.hypot(ahead, ball.y - 120)
  const decision =
    keeper > PENALTY_LINE ? { en: 'Retreat into the area', id: 'Mundur ke area' }
    : distance < SAVE_DISTANCE ? { en: 'Prepare to save', id: 'Bersiap menyelamatkan' }
    : ahead > 0 ? { en: 'Advance within the area', id: 'Maju di dalam area' }
    : { en: 'Hold position', id: 'Tahan posisi' }

  const scene = useRef<HTMLDivElement>(null)
  /** Koordinat lokal tetap benar walau lapangan dimiringkan. */
  function place({ currentTarget, nativeEvent }: PointerEvent<HTMLDivElement>) {
    setBall({ x: clamp((nativeEvent.offsetX / currentTarget.offsetWidth) * 480, 12, 468), y: clamp((nativeEvent.offsetY / currentTarget.offsetHeight) * 240, 12, 228) })
  }
  function sway(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || event.buttons) return
    const box = event.currentTarget.getBoundingClientRect()
    scene.current?.style.setProperty('--sway', String(((event.clientX - box.left) / box.width) * 2 - 1))
    scene.current?.style.setProperty('--nod', String(((event.clientY - box.top) / box.height) * 2 - 1))
  }
  const at = (x: number, y: number): CSSProperties => ({ left: `${(x / 480) * 100}%`, top: `${(y / 240) * 100}%` })
  const muted = dark ? 'text-[#d9dce1]' : 'text-ink'
  return (
    <div className="flex flex-col gap-5" data-keeper>
      <div className="pitch3d bg-navy" onPointerMove={sway} onPointerLeave={() => { scene.current?.style.setProperty('--sway', '0'); scene.current?.style.setProperty('--nod', '0') }}>
        <div ref={scene} className="pitch3d-plane" role="img" aria-label={t({ en: 'Pitch in perspective with a goalkeeper and a ball you can drag', id: 'Lapangan dalam perspektif dengan kiper dan bola yang bisa digeser' })}>
          <svg viewBox="0 0 480 240" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
            <rect width="480" height="240" fill="#22304a" />
            {[1, 3, 5, 7].map((stripe) => <rect key={stripe} x={stripe * 60} width="60" height="240" fill="#263654" />)}
            <rect x="12" y="57" width="90" height="126" fill="#3a7ca5" fillOpacity=".42" />
            <g fill="none" stroke="#c9d1dd" strokeWidth="1.4"><rect x="12" y="12" width="456" height="216" /><path d="M240 12v216M12 57h90v126H12M468 57h-90v126h90" /><circle cx="240" cy="120" r="39" /></g>
            <circle cx={keeper} cy="120" r={SAVE_DISTANCE} fill="#f2b61b" fillOpacity={distance < SAVE_DISTANCE ? 0.3 : 0.08} stroke="#f2b61b" strokeDasharray="3 4" />
            <line x1={keeper} y1="120" x2={ball.x} y2={ball.y} stroke="#f5f5f5" strokeWidth="1.6" strokeDasharray="5 4" />
            <ellipse cx={ball.x} cy={ball.y} rx="8" ry="6" fill="#0b1220" fillOpacity=".55" /><ellipse cx={keeper} cy="120" rx="12" ry="8" fill="#0b1220" fillOpacity=".5" />
          </svg>
          <span className="goal3d" style={{ left: '2.5%' }} /><span className="goal3d" style={{ left: '97.5%' }} />
          <span className="stand3d" style={at(keeper, 120)}>
            <svg viewBox="0 0 60 96" aria-hidden="true" className="w-[6.6cqw]">
              <path d="M19 62h8v30H15v-5l4-3zM33 62h8v22l4 3v5H33z" fill="#1b263b" stroke="#c9d1dd" />
              <path d="M12 34 4 56l5 3 9-17zM48 34l8 22-5 3-9-17z" fill="#e9edf1" />
              <rect x="13" y="29" width="34" height="34" rx="3" fill="#f2b61b" /><path d="M28 39l4-3v20" fill="none" stroke="#1b263b" strokeWidth="4" />
              <rect x="19" y="5" width="22" height="20" rx="5" fill="#e9edf1" /><rect x="22" y="11" width="16" height="7" rx="3" fill="#131b2b" /><rect x="27" y="24" width="6" height="6" fill="#8392aa" />
            </svg>
          </span>
          <span className="stand3d ball3d" style={at(ball.x, ball.y)}><i /></span>
          <div
            className="absolute inset-0 cursor-crosshair touch-pan-y"
            onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); place(event) }}
            onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) place(event) }}
          />
        </div>
      </div>
      <p aria-live="polite" className="text-[clamp(1.6rem,3vw,2.5rem)] font-semibold leading-tight [font-stretch:112%]">{t(decision)}</p>
      <div className="grid gap-x-8 gap-y-3 sm:grid-cols-3">
        <Slider label={t({ en: 'Keeper from goal', id: 'Kiper dari gawang' })} min={12} max={130} value={keeper} onChange={setKeeper} />
        <Slider label={t({ en: 'Ball from goal', id: 'Bola dari gawang' })} min={12} max={468} value={ball.x} onChange={(x) => setBall({ ...ball, x })} />
        <Slider label={t({ en: 'Ball across goal', id: 'Bola sejajar gawang' })} min={12} max={228} value={ball.y} onChange={(y) => setBall({ ...ball, y })} />
      </div>
      <p className={`text-[15px] ${muted}`}>{t({
        en: 'Drag the ball. This teaching model uses made-up units and thresholds, not match data.',
        id: 'Geser bolanya. Model belajar ini memakai satuan dan ambang ilustratif, bukan data pertandingan.',
      })}</p>
    </div>
  )
}
