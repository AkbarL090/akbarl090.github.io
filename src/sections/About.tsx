import { journey, owner } from '../content/site'
import { useSite } from '../content/text'

export function About() {
  const { t, asset } = useSite()
  return (
    <section id="about" className="@container overflow-x-clip bg-[linear-gradient(var(--color-mist),#fff_320px,#fff_calc(100%-320px),var(--color-mist))] py-18 lg:py-20">
      <div className="mx-auto grid max-w-[1440px] items-end gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:gap-14 lg:pl-16">
        <img src={asset('media/akbar.webp')} width={274} height={474} loading="lazy" className="order-2 mx-5 w-[270px] lg:order-1 lg:mx-0 lg:w-[290px]" alt={t({ en: `${owner} in the Barelang FC team shirt, arms crossed`, id: `${owner} mengenakan seragam tim Barelang FC dengan tangan bersilang` })} />
        <div className="flex flex-col gap-7 lg:order-2">
          <h2 className="display px-5 text-[clamp(2.1rem,4vw,3.4rem)] leading-[1.08] text-navy lg:px-0">{t({ en: 'Polibatam’s humanoid teams drew me into robotics in 2024.', id: 'Tim humanoid Polibatam membawa saya ke dunia robotika pada 2024.' })}</h2>
          <p className="max-w-[62ch] px-5 text-lg lg:px-0">{t({
            en: 'I study Robotics Engineering in the Electrical Engineering department at Politeknik Negeri Batam. Working on the goalkeeper gave me a question I could test on the field, and it led me to localization, depth vision and motion tools.',
            id: 'Saya kuliah di Program Studi Rekayasa Robotika, Jurusan Elektro, Politeknik Negeri Batam. Mengerjakan kiper memberi saya pertanyaan yang bisa diuji di lapangan, lalu membawa saya ke lokalisasi, depth vision, dan alat penyusun gerakan.',
          })}</p>
          <div data-open data-depth className="depth lg:mr-[min(0px,calc((1440px-100cqw)/2))]"><img src={asset('media/incheon.webp')} width={1080} height={727} loading="lazy" className="aspect-[2.05] w-full object-cover object-[50%_30%]" alt={t({ en: 'The Barelang FC team with its banner at RoboCup in Incheon', id: 'Tim Barelang FC dengan benderanya di RoboCup Incheon' })} /></div>
        </div>
      </div>
      <div className="shell" id="journey">
        <span data-draw className="block h-0.5 origin-left bg-navy" />
        <h2 className="display pb-8 pt-7 text-[clamp(1.8rem,2.8vw,2.4rem)] text-navy">{t({ en: 'Engineering journey', id: 'Perjalanan engineering' })}</h2>
        <ol className="grid gap-8 md:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_2.6fr]">
          {journey.map(({ period, entries }) => (
            <li key={period.en} className="flex flex-col gap-4 md:last:col-span-3 lg:last:col-span-1">
              <h3 className="text-3xl font-semibold leading-tight text-navy [font-stretch:112%]">{t(period)}</h3>
              <ul className={`grid gap-x-8 gap-y-5 ${entries.length > 1 ? 'sm:grid-cols-2' : ''}`}>
                {entries.map((entry) => (
                  <li key={entry.title.en}>
                    <h4 className="font-semibold leading-snug text-navy">{entry.href ? <a className="link" href={entry.href}>{t(entry.title)}</a> : t(entry.title)}</h4>
                    <p className="leading-normal">{t(entry.body)}</p>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
