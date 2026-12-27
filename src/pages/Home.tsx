import { About } from '../sections/About'
import { Contact } from '../sections/Contact'
import { Goalkeeper } from '../sections/Goalkeeper'
import { Hero } from '../sections/Hero'
import { MoreProjects } from '../sections/MoreProjects'
import { Skills } from '../sections/Skills'
import { Studio } from '../sections/Studio'
import { Team } from '../sections/Team'

export default function Home() {
  return (
    <>
      <main id="content">
        <Hero />
        <Team />
        <Studio />
        <Goalkeeper />
        <MoreProjects />
        <About />
        <Skills />
      </main>
      <Contact />
    </>
  )
}
