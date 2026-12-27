import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { startDepth } from './depth'

/**
 * Dua gerakan saja: garis digambar dan foto dibuka saat masuk layar.
 * Hanya elemen di bawah layar yang disiapkan, jadi tidak ada isi yang berkedip atau hilang tanpa skrip.
 */
export function startScrollMotion() {
  gsap.registerPlugin(ScrollTrigger)
  startDepth()
  const media = gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const below = (selector: string) => gsap.utils.toArray<HTMLElement>(selector).filter((element) => element.getBoundingClientRect().top > innerHeight)
    for (const line of below('[data-draw]'))
      gsap.from(line, { scaleX: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: line.parentElement, start: 'top 88%', once: true } })
    for (const photo of below('[data-open]'))
      gsap.from(photo, { clipPath: 'inset(12% 0% 0% 14%)', duration: 1.1, ease: 'power3.out', clearProps: 'clipPath', scrollTrigger: { trigger: photo, start: 'top 85%', once: true } })
  })
}
