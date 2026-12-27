import { useEffect, useState } from 'react'
import { useSite, type Text } from '../content/text'

const stages: { name: Text; note: Text; center: [number, number]; spread: [number, number] }[] = [
  { name: { en: 'Starting pose', id: 'Pose awal' }, note: { en: 'Nearby poses describe the initial uncertainty.', id: 'Pose yang berdekatan menggambarkan ketidakpastian awal.' }, center: [156, 148], spread: [28, 20] },
  { name: { en: 'Predict motion', id: 'Prediksi gerak' }, note: { en: 'The odometry step moves the estimate forward and spreads the candidate poses.', id: 'Langkah odometri memajukan perkiraan dan menyebarkan kandidat pose.' }, center: [247, 108], spread: [65, 42] },
  { name: { en: 'Weigh the observation', id: 'Beri bobot pengamatan' }, note: { en: 'A synthetic field observation gives more weight to poses near the observed position.', id: 'Pengamatan lapangan sintetis memberi bobot lebih pada pose di dekat posisi teramati.' }, center: [247, 108], spread: [65, 42] },
  { name: { en: 'Resample', id: 'Resampling' }, note: { en: 'The next set concentrates around poses that agreed with the observation.', id: 'Kumpulan berikutnya memusat pada pose yang sesuai dengan pengamatan.' }, center: [259, 100], spread: [24, 16] },
]
const particles = Array.from({ length: 96 }, (_, index) => ({ angle: index * 2.39996, radius: Math.sqrt((index + 0.5) / 96) }))
const fixed = (value: number) => Number(value.toFixed(2))

export function LocalizationDemo() {
  const { t } = useSite()
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => { if (step < 3) setStep(step + 1); else setPlaying(false) }, 1000)
    return () => clearTimeout(timer)
  }, [step, playing])

  const { center, spread, name, note } = stages[step]
  const points = particles.map(({ angle, radius }) => {
    const x = center[0] + radius * Math.cos(angle) * spread[0], y = center[1] + radius * Math.sin(angle) * spread[1]
    return { x, y, weight: step === 2 ? Math.exp(-((x - 259) ** 2 + (y - 100) ** 2) / 340) : 1 }
  })
  const total = points.reduce((sum, point) => sum + point.weight, 0)
  const mean = points.reduce((sum, { x, y, weight }) => ({ x: sum.x + (x * weight) / total, y: sum.y + (y * weight) / total }), { x: 0, y: 0 })
  return (
    <div className="flex flex-col gap-5">
      <svg viewBox="0 0 480 240" role="img" aria-label={t(name)} className="block w-full bg-navy">
        <g fill="none" stroke="#8392aa"><rect x="12" y="12" width="456" height="216" /><path d="M240 12v216M12 57h90v126H12M468 57h-90v126h90" /><circle cx="240" cy="120" r="39" /></g>
        <path d={step ? 'M75 180L156 148L247 108' : 'M75 180L156 148'} fill="none" stroke="#f5f5f5" strokeDasharray="5 4" />
        {points.map(({ x, y, weight }, index) => (
          <circle key={index} className="motion-safe:transition-all motion-safe:duration-500" cx={fixed(x)} cy={fixed(y)} r={fixed(2 + weight)} opacity={fixed(0.25 + 0.6 * weight)} fill="#7fb8dc" />
        ))}
        <circle className="motion-safe:transition-all motion-safe:duration-500" cx={fixed(mean.x)} cy={fixed(mean.y)} r="9" fill="none" stroke="#f26a1b" strokeWidth="3" />
      </svg>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="min-h-11 bg-orange px-5 font-semibold text-night" onClick={() => { if (!playing) setStep(0); setPlaying(!playing) }}>{playing ? t({ en: 'Pause', id: 'Jeda' }) : t({ en: 'Play', id: 'Putar' })}</button>
        {stages.map((stage, index) => (
          <button key={stage.name.en} type="button" aria-pressed={index === step} onClick={() => { setStep(index); setPlaying(false) }} className={`min-h-11 border border-navy px-4 text-[15px] ${index === step ? 'bg-navy text-white' : 'text-navy hover:bg-white'}`}>{t(stage.name)}</button>
        ))}
      </div>
      <p aria-live="polite">{t(note)} {t({ en: 'Each dot is a possible robot position. The ring marks their weighted mean.', id: 'Setiap titik adalah kemungkinan posisi robot. Lingkaran menandai rata-rata berbobotnya.' })}</p>
    </div>
  )
}
