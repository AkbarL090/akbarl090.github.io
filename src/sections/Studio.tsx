import { project, projectPath } from '../content/projects'
import { useSite } from '../content/text'
import { StudioDemo } from '../studio/StudioDemo'

export function Studio() {
  const { t, page } = useSite()
  const item = project('bfc-motion-studio')
  const facts = [
    { en: 'I put the MuJoCo simulation next to the joint controls, so I can change an angle and watch the robot in one window.', id: 'Saya menempatkan simulasi MuJoCo di sebelah kontrol sendi, jadi sudut bisa diubah sambil melihat robotnya di satu jendela.' },
    { en: 'Poses and durations are saved as Lua files. A different robot can be opened from its URDF and gets its own timeline.', id: 'Pose dan durasi disimpan sebagai berkas Lua. Robot lain bisa dibuka dari URDF dan mendapat timeline sendiri.' },
    { en: 'With Barelang FC I also contributed to get-up, kicking and diving motions, and to archery motion for FIRA.', id: 'Bersama Barelang FC saya juga berkontribusi pada gerakan bangun, menendang, dan diving, serta gerakan panahan untuk FIRA.' },
  ]
  return (
    <section id="studio" className="bg-white pb-12 pt-6 lg:pb-14 lg:pt-8">
      <div className="shell flex flex-col gap-10 lg:gap-12">
        <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-14">
          <h2 className="display text-[clamp(2.8rem,7.6vw,6.6rem)] text-navy">BFC Motion Studio</h2>
          <p className="text-xl leading-snug">{t(item.summary)}</p>
        </div>
        <StudioDemo />
        <div className="grid gap-5 lg:grid-cols-3 lg:gap-10">{facts.map((fact) => <p key={fact.en}>{t(fact)}</p>)}</div>
        <p className="flex flex-wrap gap-x-8 gap-y-3 font-semibold text-navy">
          <a className="link" href={page(projectPath(item.slug))}>{t({ en: 'How I built it', id: 'Cara saya membuatnya' })}</a>
          {item.links.map((link) => <a key={link.href} className="link" href={link.href}>{t(link.label)}</a>)}
          <span className="font-normal text-ink">{item.tools}</span>
        </p>
      </div>
    </section>
  )
}
