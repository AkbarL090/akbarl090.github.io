import { useState, type PointerEvent } from 'react'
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

  function place(event: PointerEvent<SVGSVGElement>) {
    const matrix = event.currentTarget.getScreenCTM()
    if (!matrix) return
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
    setBall({ x: clamp(point.x, 12, 468), y: clamp(point.y, 12, 228) })
  }
  const muted = dark ? 'text-[#d9dce1]' : 'text-ink'
  return (
    <div className="flex flex-col gap-5" data-keeper>
      <svg
        viewBox="0 0 480 240" role="img" aria-label={t({ en: 'Pitch seen from above with a goalkeeper and a ball you can drag', id: 'Lapangan dari atas dengan kiper dan bola yang bisa digeser' })}
        className="block w-full cursor-crosshair touch-pan-y bg-navy"
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); place(event) }}
        onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) place(event) }}
      >
        <rect x="12" y="57" width="90" height="126" fill="#3a7ca5" fillOpacity=".38" />
        <g fill="none" stroke="#8392aa"><rect x="12" y="12" width="456" height="216" /><path d="M240 12v216M12 57h90v126H12M468 57h-90v126h90" /><circle cx="240" cy="120" r="39" /></g>
        <line x1={keeper} y1="120" x2={ball.x} y2={ball.y} stroke="#f5f5f5" strokeDasharray="4 4" />
        <circle cx={keeper} cy="120" r="9" fill="#f2b61b" /><circle cx={ball.x} cy={ball.y} r="7" fill="#f26a1b" />
      </svg>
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
