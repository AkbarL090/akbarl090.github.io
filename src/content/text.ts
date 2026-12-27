import { createContext, useContext } from 'react'

export type Lang = 'en' | 'id'
export type Text = { en: string; id: string }
export const both = (value: string): Text => ({ en: value, id: value })

/** `base` adalah awalan menuju akar situs. Nilainya '/' di GitHub Pages dan relatif pada pratinjau. */
export type Site = { lang: Lang; base: string }
export const SiteContext = createContext<Site>({ lang: 'en', base: '/' })

export function useSite() {
  const { lang, base } = useContext(SiteContext)
  const page = (path: string, target: Lang = lang) => {
    const [folder, hash] = path.split('#')
    const file = base === '/' ? '' : 'index.html'
    return `${base}${target === 'id' ? 'id/' : ''}${folder}${file}${hash ? `#${hash}` : ''}`
  }
  return {
    lang,
    t: (text: Text) => text[lang],
    /** Berkas di folder public. */
    asset: (path: string) => base + path,
    /** Halaman situs dalam bahasa aktif, misalnya page('work/goalkeeper/') atau page('#about'). */
    page,
  }
}
