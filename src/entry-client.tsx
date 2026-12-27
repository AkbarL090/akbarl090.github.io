import './styles/main.css'
import { createRoot, hydrateRoot } from 'react-dom/client'
import type { ReactNode } from 'react'
import { SiteContext, type Lang } from './content/text'
import type { Slug } from './content/projects'

/** Isi halaman sudah ada di HTML. Skrip hanya memuat kode untuk halaman yang sedang dibuka. */
async function start() {
  const root = document.getElementById('root')!
  const { dataset } = document.documentElement
  let name = dataset.page ?? 'home', lang = document.documentElement.lang as Lang
  if (import.meta.env.DEV) {
    const match = location.pathname.match(/^\/(id\/)?(?:work\/([\w-]+)\/?)?$/)
    lang = match?.[1] ? 'id' : 'en'
    name = match ? match[2] ?? 'home' : 'not-found'
  }
  let content: ReactNode
  if (name === 'home') { const { default: Home } = await import('./pages/Home'); content = <Home /> }
  else if (name === 'not-found') { const { default: NotFound } = await import('./pages/NotFound'); content = <NotFound /> }
  else { const { default: ProjectPage } = await import('./pages/ProjectPage'); content = <ProjectPage slug={name as Slug} /> }
  const app = <SiteContext value={{ lang, base: dataset.base ?? '/' }}>{content}</SiteContext>
  if (root.firstElementChild) hydrateRoot(root, app)
  else createRoot(root).render(app)

  const motion = () => import('./motion/scroll').then(({ startScrollMotion }) => startScrollMotion())
  if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    if ('requestIdleCallback' in window) requestIdleCallback(motion, { timeout: 2000 })
    else setTimeout(motion, 600)
  }
}
start()
