import { useSite } from '../content/text'

export function Team() {
  const { t, asset } = useSite()
  return (
    <section className="@container overflow-x-clip bg-night pt-10 text-mist lg:pt-6">
      <div className="mx-auto grid max-w-[1440px] items-end gap-7 lg:grid-cols-[minmax(0,2.6fr)_minmax(0,1fr)] lg:gap-14 lg:pr-16">
        <figure className="relative lg:ml-[min(0px,calc((1440px-100cqw)/2))]" data-depth>
          <div className="depth melt"><img src={asset('media/lineup.webp')} width={1280} height={853} loading="lazy" className="block w-full" alt={t({ en: 'Six Barelang FC humanoids standing in a row behind a football on green turf', id: 'Enam humanoid Barelang FC berbaris di belakang bola di atas rumput hijau' })} /></div>
          <figcaption>
            <span className="afloat absolute left-3 top-[7%] bg-mist px-2.5 py-1 text-[15px] font-semibold text-navy sm:left-[27%] sm:top-[6%]">6, adult-size</span>
            <span className="afloat absolute right-3 top-[7%] bg-orange px-2.5 py-1 text-[15px] font-semibold text-night sm:right-[2.5%] sm:top-[21%]">{t({ en: '1, my robot at RoboCup', id: '1, robot saya di RoboCup' })}</span>
          </figcaption>
        </figure>
        <div className="flex flex-col gap-5 px-5 lg:self-center lg:px-0">
          <h2 className="display text-[clamp(2.1rem,3.2vw,2.9rem)] ">{t({ en: 'I handled number\u00a01 at RoboCup', id: 'Saya menangani nomor\u00a01 di RoboCup' })}</h2>
          <p className="text-fog">{t({
            en: 'Barelang FC is the humanoid soccer team at Politeknik Negeri Batam. Number 1, in yellow, is the goalkeeper. Number 6 is our earlier adult\u2011size robot.',
            id: 'Barelang FC adalah tim sepak bola humanoid Politeknik Negeri Batam. Nomor 1 yang kuning adalah kiper. Nomor 6 adalah robot adult\u2011size kami sebelumnya.',
          })}</p>
        </div>
      </div>
    </section>
  )
}
