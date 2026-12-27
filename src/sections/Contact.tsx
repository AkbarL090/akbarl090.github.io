import { email, owner, social } from '../content/site'
import { useSite } from '../content/text'

export function Contact() {
  const { t, asset, lang } = useSite()
  const [first, second] = t({ en: 'See you|on the field', id: 'Sampai jumpa|di lapangan' }).split('|')
  return (
    <footer id="contact" className="stage relative overflow-hidden text-mist lg:min-h-[790px]">
      <div className="shell relative flex flex-col gap-7 pb-10 pt-18 lg:gap-9 lg:pb-12 lg:pt-26">
        <h2 className={`relative z-[1] ${lang === 'id' ? 'text-[clamp(2.5rem,7.2vw,6.3rem)]' : 'text-[clamp(3.1rem,8.4vw,7.3rem)]'} font-semibold leading-[.92] tracking-[-.03em] [font-stretch:116%]`}>{first}<br />{second}</h2>
        <p className="relative z-[1] max-w-[26em] text-xl leading-snug text-fog">{t({ en: 'For research, internships, team work or a question about a project, write to me.', id: 'Untuk riset, magang, kerja tim, atau pertanyaan tentang proyek, silakan tulis kepada saya.' })}</p>
        <p className="relative z-[1] text-[clamp(1.17rem,2.4vw,2rem)] font-semibold"><a className="link" href={`mailto:${email}`}>{email}</a></p>
        <ul className="relative z-[1] flex flex-wrap gap-x-8 gap-y-3 text-lg">{social.map(({ name, href }) => <li key={name}><a className="link inline-block py-2" href={href} rel="me">{name}</a></li>)}</ul>
        <img src={asset('robot/back.webp')} srcSet={`${asset('robot/back-660.webp')} 660w, ${asset('robot/back.webp')} 1100w`} sizes="(min-width: 64rem) 630px, 86vw" width={1100} height={1500} loading="lazy" className="mx-auto h-[112vw] max-h-[640px] w-auto max-w-none lg:absolute lg:right-[90px] lg:top-0 lg:h-[clamp(620px,60vw,860px)] lg:max-h-none" alt={t({ en: 'The same robot seen from behind on the turntable', id: 'Robot yang sama dari belakang di atas meja putar' })} />
        <p className="relative z-[1] text-[15px] text-fog lg:mt-8">{owner}, Batam, Indonesia</p>
      </div>
    </footer>
  )
}
