import { useId } from 'react'

type Props = { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (value: number) => void; className?: string }

export function Slider({ label, value, min, max, step = 1, unit = '', onChange, className = '' }: Props) {
  // <output> juga bisa diberi label, jadi pasangannya ditulis eksplisit agar pembaca layar menuju slider.
  const id = useId()
  return (
    <div className={`grid grid-cols-[1fr_auto] text-[15px] leading-snug ${className}`}>
      <label htmlFor={id}>{label}</label>
      <span aria-hidden="true" className="font-semibold tabular-nums">{Math.round(value)}{unit}</span>
      <input id={id} className="col-span-2" type="range" min={min} max={max} step={step} value={Math.round(value)} aria-valuetext={`${Math.round(value)}${unit}`} onChange={(event) => onChange(Number(event.target.value))} />
    </div>
  )
}
