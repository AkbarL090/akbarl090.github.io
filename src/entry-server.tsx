import { renderToString } from 'react-dom/server'
import { SiteContext, type Lang } from './content/text'
import type { Slug } from './content/projects'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import ProjectPage from './pages/ProjectPage'

export { projects, projectPath } from './content/projects'
export { homeMeta, owner, social, email } from './content/site'

export function render(name: string, lang: Lang, base: string) {
  const content = name === 'home' ? <Home /> : name === 'not-found' ? <NotFound /> : <ProjectPage slug={name as Slug} />
  return renderToString(<SiteContext value={{ lang, base }}>{content}</SiteContext>)
}
