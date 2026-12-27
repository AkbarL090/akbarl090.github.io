import { project, projectPath, type Slug } from '../content/projects'
import { useSite, type Text } from '../content/text'

const rows: { slug: Slug; image: string; width: number; height: number; position: string; alt: Text }[] = [
  { slug: 'localization', image: 'media/localization.webp', width: 325, height: 218, position: '50% 50%', alt: { en: 'Candidate robot positions spread on a pitch', id: 'Kandidat posisi robot tersebar di lapangan' } },
  { slug: 'surface-inclination', image: 'media/depth-plane.webp', width: 344, height: 301, position: '50% 45%', alt: { en: 'A fitted plane with its normal vector', id: 'Bidang hasil pencocokan dengan vektor normalnya' } },
  { slug: 'smorphi', image: 'media/singapore.webp', width: 768, height: 533, position: '50% 30%', alt: { en: 'The Polibatam team at RoboRoarZ in Singapore', id: 'Tim Polibatam di RoboRoarZ Singapore' } },
]

export function MoreProjects() {
  const { t, page, asset } = useSite()
  const arena = project('robo-soccer-arena')
  return (
    <section id="projects" className="bg-mist py-18 lg:py-20">
      <div className="mx-auto max-w-[1440px]">
        <article className="grid items-center gap-7 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] lg:gap-14 lg:pr-16">
          <a href={page(projectPath(arena.slug))} data-open aria-hidden="true" tabIndex={-1} className="block">
            <img src={asset('media/robo-soccer-arena.webp')} width={960} height={540} loading="lazy" alt="" className="block w-full" />
          </a>
          <div className="flex flex-col gap-4 px-5 lg:px-0">
            <h2 className="display text-[clamp(2.2rem,3.6vw,3rem)] text-navy"><a className="link no-underline hover:underline" href={page(projectPath(arena.slug))}>{t(arena.name)}</a></h2>
            <p>{t(arena.summary)}</p>
            <p>{arena.tools}</p>
            <p className="flex flex-wrap gap-x-7 gap-y-2 font-semibold text-navy">{arena.links.map((link) => <a key={link.href} className="link" href={link.href}>{t(link.label)}</a>)}</p>
          </div>
        </article>
      </div>
      <div className="shell mt-14 lg:mt-18">
        {rows.map(({ slug, image, width, height, position, alt }) => {
          const item = project(slug)
          return (
            <article key={slug} className="group relative grid items-center gap-4 py-5 lg:grid-cols-[325px_minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-12">
              <span data-draw className="absolute inset-x-0 top-0 h-px origin-left bg-navy" />
              <img src={asset(image)} width={width} height={height} loading="lazy" alt={t(alt)} style={{ objectPosition: position }} className="h-[185px] w-full object-cover lg:h-[170px]" />
              <h3 className="text-[1.75rem] font-semibold leading-tight text-navy"><a className="no-underline decoration-1 underline-offset-[6px] after:absolute after:inset-0 group-hover:underline" href={page(projectPath(slug))}>{t(item.name)}</a></h3>
              <p>{t(item.summary)}</p>
            </article>
          )
        })}
        <span data-draw className="block h-px origin-left bg-navy" />
      </div>
    </section>
  )
}
