import type { ReactNode } from 'react'
import { project, projectPath, projects, type Slug } from '../content/projects'
import { useSite, type Text } from '../content/text'
import { DepthDemo } from '../projects/DepthDemo'
import { Fade } from '../ui/Fade'
import { KeeperDemo } from '../projects/KeeperDemo'
import { LocalizationDemo } from '../projects/LocalizationDemo'
import { Recording } from '../projects/Recording'
import { Contact } from '../sections/Contact'
import { StudioDemo } from '../studio/StudioDemo'
import { Header } from '../ui/Header'

function Picture({ file, width, height, caption }: { file: string; width: number; height: number; caption: Text }) {
  const { t, asset } = useSite()
  return (
    <figure className="flex flex-col gap-2">
      <img src={asset(file)} width={width} height={height} className="block w-full bg-navy" style={{ maxWidth: width * 1.6 }} alt="" />
      <figcaption className="text-[15px]">{t(caption)}</figcaption>
    </figure>
  )
}

function Evidence({ slug }: { slug: Slug }) {
  const { t, asset } = useSite()
  switch (slug) {
    case 'bfc-motion-studio':
      return <Picture file="studio/studio.webp" width={1440} height={940} caption={{ en: 'The desktop editor playing the wave example, with the head camera at the top right', id: 'Editor desktop memutar contoh gerakan sapa, dengan kamera kepala di kanan atas' }} />
    case 'goalkeeper':
      return <Recording />
    case 'robo-soccer-arena':
      return (
        <figure className="flex flex-col gap-2">
          <video controls muted playsInline preload="none" width={960} height={540} poster={asset('media/robo-soccer-arena.webp')} src={asset('media/robo-soccer-arena.mp4')} className="aspect-video w-full bg-navy" aria-label={t({ en: 'Silent gameplay capture of Robo Soccer Arena 3D', id: 'Rekaman permainan Robo Soccer Arena 3D tanpa suara' })} />
          <figcaption className="text-[15px]">{t({ en: 'Gameplay capture, both teams on AI, no sound', id: 'Rekaman permainan, kedua tim digerakkan AI, tanpa suara' })}</figcaption>
        </figure>
      )
    case 'localization':
      return <Picture file="media/localization.webp" width={325} height={218} caption={{ en: 'Field view from the original localization screen', id: 'Tampilan lapangan dari layar lokalisasi asli' }} />
    case 'surface-inclination':
      return (
        <div className="grid items-end gap-4 sm:grid-cols-[1.5fr_1fr]">
          <Picture file="media/depth-input.webp" width={529} height={239} caption={{ en: 'Depth input from the sensor', id: 'Masukan kedalaman dari sensor' }} />
          <Picture file="media/depth-plane.webp" width={344} height={301} caption={{ en: 'Fitted plane and its normal', id: 'Bidang hasil pencocokan dan normalnya' }} />
        </div>
      )
    case 'smorphi':
      return <Picture file="media/singapore.webp" width={768} height={533} caption={{ en: 'The Politeknik Negeri Batam team at RoboRoarZ Singapore', id: 'Tim Politeknik Negeri Batam di RoboRoarZ Singapore' }} />
  }
}

const demos: Partial<Record<Slug, { heading: Text; demo: ReactNode; note?: Text }>> = {
  'bfc-motion-studio': {
    heading: { en: 'Edit the wave yourself', id: 'Ubah sendiri gerakan sapanya' }, demo: <StudioDemo />,
    note: { en: 'This page uses the public demo model and the wave example from the repository, in kinematic mode. The desktop editor adds physics, arenas and file export.', id: 'Halaman ini memakai model demo publik dan contoh gerakan sapa dari repositori, dalam mode kinematik. Editor desktop menambahkan fisika, arena, dan ekspor berkas.' },
  },
  goalkeeper: { heading: { en: 'Read the ball', id: 'Baca arah bola' }, demo: <KeeperDemo dark={false} /> },
  localization: { heading: { en: 'Follow a pose estimate', id: 'Ikuti perkiraan pose' }, demo: <LocalizationDemo />, note: { en: 'Browser teaching model with synthetic inputs.', id: 'Model belajar di browser dengan masukan sintetis.' } },
  'surface-inclination': { heading: { en: 'Measure a slope', id: 'Ukur kemiringan' }, demo: <DepthDemo />, note: { en: 'Browser teaching model with a synthetic surface.', id: 'Model belajar di browser dengan permukaan sintetis.' } },
}

export default function ProjectPage({ slug }: { slug: Slug }) {
  const { t, page } = useSite()
  const item = project(slug)
  const next = projects[(projects.indexOf(item) + 1) % projects.length]
  const demo = demos[slug]
  const wide = slug === 'bfc-motion-studio'
  return (
    <>
      <main id="content">
        <div className="stage fade-grid text-mist">
          <Header path={projectPath(slug)} />
          <div className="shell flex flex-col gap-5 pb-14 pt-8 lg:pb-18 lg:pt-14">
            <p><a className="link text-fog" href={page('#projects')}>{t({ en: 'All projects', id: 'Semua proyek' })}</a></p>
            <h1 className="display max-w-[13em] text-[clamp(2.7rem,7.4vw,6.4rem)]">{t(item.title)}</h1>
            <p className="text-xl">{t(item.name)}</p>
          </div>
        </div>
        <Fade from="navy" to="white" />
        <div className="shell grid items-start gap-10 pb-14 pt-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16 lg:pb-20 lg:pt-8">
          <Evidence slug={slug} />
          <div className="flex flex-col gap-7">
            <div><h2 className="mb-2 text-xl font-semibold text-navy">{t({ en: 'The problem', id: 'Masalahnya' })}</h2><p className="text-[clamp(1.3rem,1.9vw,1.65rem)] leading-snug">{t(item.problem)}</p></div>
            <div><h2 className="mb-2 text-xl font-semibold text-navy">{t({ en: 'My contribution', id: 'Kontribusi saya' })}</h2><p>{t(item.contribution)}</p></div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
              <dt className="font-semibold text-navy">{t({ en: 'Category', id: 'Kategori' })}</dt><dd>{t(item.category)}</dd>
              {item.tools && <><dt className="font-semibold text-navy">{t({ en: 'Built with', id: 'Teknologi' })}</dt><dd>{item.tools}</dd></>}
            </dl>
            {item.links.length > 0 && <p className="flex flex-wrap gap-x-7 gap-y-2 font-semibold text-navy">{item.links.map((link) => <a key={link.href} className="link" href={link.href}>{t(link.label)}</a>)}</p>}
          </div>
        </div>
        {demo && (
          <section className="bg-[linear-gradient(#fff,var(--color-mist)_220px,var(--color-mist)_calc(100%-220px),#fff)] py-14 lg:py-20">
            <div className={`shell grid gap-8 ${wide ? '' : 'lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16'}`}>
              <div className="flex flex-col gap-4"><h2 className="display text-[clamp(2rem,3.6vw,3rem)] text-navy">{t(demo.heading)}</h2>{demo.note && <p className="max-w-[62ch]">{t(demo.note)}</p>}</div>
              {demo.demo}
            </div>
          </section>
        )}
        <div className="shell grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-3 lg:gap-14 lg:py-20">
          {item.sections.map((section) => <section key={section.heading.en}><h2 className="mb-2 text-xl font-semibold text-navy">{t(section.heading)}</h2><p>{t(section.body)}</p></section>)}
        </div>
        {wide && (
          <div className="shell grid gap-8 pb-14 lg:grid-cols-2 lg:gap-14 lg:pb-20">
            <Picture file="studio/climbing.webp" width={1440} height={940} caption={{ en: 'Rock climbing arena for checking reach', id: 'Arena panjat dinding untuk memeriksa jangkauan' }} />
            <Picture file="studio/urdf.webp" width={1190} height={750} caption={{ en: 'The editor adapts to a small three-joint URDF', id: 'Editor menyesuaikan diri dengan URDF kecil tiga sendi' }} />
          </div>
        )}
        <nav className="shell pb-18" aria-label={t({ en: 'Next project', id: 'Proyek berikutnya' })}>
          <a href={page(projectPath(next.slug))} className="group flex flex-col gap-2 border-t-2 border-navy pt-6 text-navy no-underline">
            <span className="text-ink">{t({ en: 'Next project', id: 'Proyek berikutnya' })}</span>
            <span className="display text-[clamp(1.9rem,4vw,3.4rem)] decoration-2 underline-offset-8 group-hover:underline">{t(next.name)}</span>
          </a>
        </nav>
      </main>
      <Contact after="white" />
    </>
  )
}
