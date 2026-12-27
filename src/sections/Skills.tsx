import { skills } from '../content/site'
import { useSite } from '../content/text'

export function Skills() {
  const { t, asset } = useSite()
  const column = (side: 'left' | 'right') => (
    <ul className={`flex flex-col justify-around gap-7 ${side === 'right' ? 'lg:text-right' : ''}`}>
      {skills[side].map((skill) => (
        <li key={skill.name.en} className={`relative pb-3.5 ${side === 'left' ? 'lg:-mr-12' : 'lg:-ml-12'}`}>
          <h3 className="text-2xl font-semibold leading-snug text-navy">{t(skill.name)}</h3>
          <p>{t(skill.items)}</p>
          <span data-draw className={`absolute inset-x-0 bottom-0 h-px bg-navy ${side === 'left' ? 'origin-left' : 'origin-left lg:origin-right'}`} />
        </li>
      ))}
    </ul>
  )
  return (
    <section id="skills" className="bg-mist py-18 lg:py-20">
      <div className="shell flex flex-col gap-8 lg:gap-10">
        <h2 className="display text-[clamp(2.2rem,4vw,3.4rem)] text-navy">{t({ en: 'What I use, and where it goes', id: 'Yang saya pakai, dan letaknya' })}</h2>
        <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_420px_minmax(0,1fr)] lg:gap-0">
          {column('left')}
          <img src={asset('robot/front.webp')} width={900} height={1300} loading="lazy" className="-order-1 mx-auto h-[480px] w-auto object-contain lg:order-none lg:h-[640px]" alt={t({ en: 'Front view of the adult-size humanoid', id: 'Humanoid adult-size tampak depan' })} />
          {column('right')}
        </div>
      </div>
    </section>
  )
}
