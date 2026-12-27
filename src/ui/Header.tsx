import type { MouseEvent } from 'react'
import { navigation, owner } from '../content/site'
import { useSite, type Lang } from '../content/text'

const languages: { code: Lang; label: string }[] = [{ code: 'en', label: 'English' }, { code: 'id', label: 'Bahasa Indonesia' }]

/** Tautan bahasa membuka bagian yang sama pada halaman terjemahannya. */
function keepPlace(event: MouseEvent<HTMLAnchorElement>) {
  const sections = [...document.querySelectorAll<HTMLElement>('main [id], footer[id]')]
  const current = sections.filter((element) => element.getBoundingClientRect().top < innerHeight / 2).pop()
  if (current && scrollY > 200) event.currentTarget.hash = current.id
}

export function Header({ path }: { path: string }) {
  const { lang, page } = useSite()
  const home = path === ''
  return (
    <header className="shell relative z-10 flex flex-wrap items-center justify-between gap-x-6 text-mist lg:min-h-21">
      <a href="#content" className="absolute left-4 top-2 z-20 -translate-y-20 bg-orange px-4 py-2 font-semibold text-night focus:translate-y-0">
        {lang === 'en' ? 'Skip to content' : 'Langsung ke isi'}
      </a>
      <a href={home ? '#content' : page('')} className="py-4 font-semibold no-underline [font-stretch:110%]" aria-label={owner}>Akbar Iqvi</a>
      <div className="flex border border-[#5b6a82] lg:order-3">
        {languages.map(({ code, label }) => (
          <a
            key={code} href={page(path, code)} hrefLang={code} aria-label={`${code.toUpperCase()}, ${label}`} onClick={keepPlace}
            aria-current={code === lang ? 'true' : undefined}
            className={`grid size-11 place-items-center no-underline ${code === lang ? 'bg-mist text-navy' : 'hover:bg-[#2a3852]'}`}
          >{code.toUpperCase()}</a>
        ))}
      </div>
      <nav aria-label={lang === 'en' ? 'Primary' : 'Utama'} className="flex w-full justify-between lg:ml-auto lg:w-auto lg:gap-9">
        {navigation.map(({ anchor, label }) => (
          <a key={anchor} href={home ? `#${anchor}` : page(`#${anchor}`)} className="link py-2.5 no-underline hover:underline">{label[lang]}</a>
        ))}
      </nav>
    </header>
  )
}
