import { useState } from 'react'
import { useSite, type Text } from '../content/text'
import { Slider } from '../ui/Slider'

const passes: { name: Text; note: Text }[] = [
  { name: { en: 'Raw returns', id: 'Titik mentah' }, note: { en: 'Dense returns include points away from the dominant surface.', id: 'Titik yang rapat juga memuat titik di luar permukaan dominan.' } },
  { name: { en: 'Voxel sample', id: 'Sampel voxel' }, note: { en: 'A voxel grid groups nearby points and keeps one representative sample.', id: 'Voxel grid mengelompokkan titik berdekatan dan menyimpan satu wakilnya.' } },
  { name: { en: 'Plane fit', id: 'Pencocokan bidang' }, note: { en: 'RANSAC tests candidate planes against point support. The angle between the normal and vertical gives the slope.', id: 'RANSAC menguji kandidat bidang terhadap dukungan titik. Sudut antara normal dan garis vertikal adalah kemiringannya.' } },
]
const fixed = (value: number) => Number(value.toFixed(2))

export function DepthDemo() {
  const { t } = useSite()
  const [angle, setAngle] = useState(24)
  const [pass, setPass] = useState(2)
  const tilt = (angle * Math.PI) / 180
  const project = (x: number, y: number, z: number) => [fixed(240 + x * 0.94 + z * 0.48), fixed(148 - y * 0.93 + z * 0.45)]
  const surface = (x: number, z: number) => project(x * Math.cos(tilt), x * Math.sin(tilt), z)
  const corners = [[-115, -65], [115, -65], [115, 65], [-115, 65]].map(([x, z]) => surface(x, z).join(',')).join(' ')
  const [nx, ny] = project(-85 * Math.sin(tilt), 85 * Math.cos(tilt), 0)
  const stride = pass === 0 ? 8 : 20
  const dots: { x: number; y: number }[] = []
  for (let x = -110; x <= 110; x += stride)
    for (let z = -60; z <= 60; z += stride) {
      const [px, py] = surface(x, z)
      dots.push({ x: px, y: fixed(py + Math.sin(x * 1.5 + z) * 2) })
    }
  return (
    <div className="flex flex-col gap-5">
      <svg viewBox="0 0 480 265" role="img" aria-label={`${t(passes[pass].name)}, ${angle}°`} className="block w-full bg-navy">
        <path d="M240 148V44" stroke="#8392aa" strokeDasharray="4 4" />
        {pass === 2 && <polygon points={corners} fill="#3a7ca5" fillOpacity=".5" stroke="#7fb8dc" />}
        {dots.map(({ x, y }, index) => <circle key={index} cx={x} cy={y} r={pass === 0 ? 1.5 : 2.4} fill="#c9d1dd" />)}
        {pass < 2 && Array.from({ length: 13 }, (_, index) => <circle key={index} cx={123 + index * 18} cy={53 + ((index * 47) % 132)} r="2.4" fill="#8392aa" />)}
        {pass === 2 && <g stroke="#f26a1b" fill="#f26a1b"><path d={`M240 148L${nx} ${ny}`} strokeWidth="3" /><circle cx={nx} cy={ny} r="4" /></g>}
      </svg>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <p className="text-[clamp(1.6rem,3vw,2.5rem)] font-semibold leading-tight [font-stretch:112%]">{t({ en: 'Slope', id: 'Kemiringan' })} {angle}°</p>
        <Slider className="w-full sm:w-72" label={t({ en: 'Tilt the surface', id: 'Miringkan permukaan' })} min={0} max={55} value={angle} unit="°" onChange={setAngle} />
      </div>
      <div className="flex flex-wrap gap-2">
        {passes.map((item, index) => (
          <button key={item.name.en} type="button" aria-pressed={index === pass} onClick={() => setPass(index)} className={`min-h-11 border border-navy px-4 text-[15px] ${index === pass ? 'bg-navy text-white' : 'text-navy hover:bg-white'}`}>{t(item.name)}</button>
        ))}
      </div>
      <p aria-live="polite">{t(passes[pass].note)}</p>
    </div>
  )
}
