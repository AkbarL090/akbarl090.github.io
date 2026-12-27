import { project, projectPath } from '../content/projects'
import { useSite } from '../content/text'
import { KeeperDemo } from '../projects/KeeperDemo'
import { recordingFrames } from '../projects/Recording'

export function Goalkeeper() {
  const { t, page, asset } = useSite()
  const item = project('goalkeeper')
  return (
    <section id="goalkeeper" className="bg-night pb-10 pt-8 text-mist lg:pb-12 lg:pt-10">
      <div className="shell grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)] lg:gap-18">
        <div className="flex flex-col gap-6">
          <h2 className="display text-[clamp(2.6rem,5vw,4.2rem)]">{t(item.title)}</h2>
          <p className="text-xl leading-snug">{t({ en: 'Seeing the ball is one thing. Knowing when to leave the goal is another.', id: 'Melihat bola itu satu hal. Tahu kapan harus meninggalkan gawang adalah hal lain.' })}</p>
          <p className="text-[#d9dce1]">{t(item.summary)}</p>
          <div className="grid grid-cols-3 gap-2 pt-3">
            {recordingFrames.map((frame) => (
              <a key={frame.time} href={`${page(projectPath(item.slug))}#t-${frame.time}`} className="block" aria-label={`${t({ en: 'Open the recording at second', id: 'Buka rekaman pada detik ke' })} ${frame.time}`}>
                <img src={asset(frame.image)} width={420} height={246} loading="lazy" alt="" className="block w-full transition-opacity hover:opacity-75" />
              </a>
            ))}
          </div>
          <p className="text-[15px] text-[#d9dce1]">{t({ en: 'Frames from a 35-second field recording.', id: 'Potongan dari rekaman lapangan berdurasi 35 detik.' })} <a className="link text-mist" href={page(projectPath(item.slug))}>{t({ en: 'Watch the recording', id: 'Lihat rekamannya' })}</a></p>
        </div>
        <KeeperDemo />
      </div>
    </section>
  )
}
