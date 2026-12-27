// Dijalankan setelah vite build. Menulis satu HTML berisi penuh untuk tiap halaman dan bahasa,
// sehingga isi terbaca tanpa JavaScript dan setiap alamat bisa dibuka langsung.
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { email, homeMeta, owner, projectPath, projects, render, social } from '../dist-ssr/entry-server.js'

const preview = Boolean(process.env.PREVIEW_BUILD)
const site = new URL(process.env.SITE_URL ?? 'http://127.0.0.1:4173')
if (site.pathname !== '/') throw new Error(`Situs harus berada di akar domain, bukan ${site.href}.`)

const template = await readFile('dist/index.html', 'utf8')
const chunks = await readdir('dist/assets')
const chunk = (name) => chunks.find((file) => file.startsWith(`${name}-`) && file.endsWith('.js'))
const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const languages = ['en', 'id']
const folder = (lang, path) => `${lang === 'id' ? 'id/' : ''}${path}`

const pages = [
  { name: 'home', path: '', ...homeMeta, image: 'robot/og.jpg' },
  ...projects.map((item) => ({
    name: item.slug, path: projectPath(item.slug), image: item.image,
    title: { en: `${item.name.en}, ${owner}`, id: `${item.name.id}, ${owner}` }, description: item.contribution,
  })),
]

const person = {
  '@context': 'https://schema.org', '@type': 'Person', name: owner, url: site.href, email: `mailto:${email}`,
  affiliation: { '@type': 'CollegeOrUniversity', name: 'Politeknik Negeri Batam' }, sameAs: social.map(({ href }) => href),
}

function html({ name, path, title, description, image }, lang) {
  const place = folder(lang, path)
  const base = preview ? './' + '../'.repeat(place.split('/').length - 1) : '/'
  const url = new URL(place, site).href
  const text = (value) => escape(value[lang])
  const head = [
    `<title>${text(title)}</title>`,
    `<meta name="description" content="${text(description)}">`,
    `<link rel="canonical" href="${url}">`,
    ...languages.map((code) => `<link rel="alternate" hreflang="${code}" href="${new URL(folder(code, path), site).href}">`),
    `<link rel="alternate" hreflang="x-default" href="${new URL(path, site).href}">`,
    `<meta property="og:type" content="website"><meta property="og:locale" content="${lang === 'id' ? 'id_ID' : 'en_US'}">`,
    `<meta property="og:url" content="${url}"><meta property="og:title" content="${text(title)}"><meta property="og:description" content="${text(description)}">`,
    `<meta property="og:image" content="${new URL(image, site).href}"><meta name="twitter:card" content="summary_large_image">`,
    `<link rel="preload" href="${base}fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>`,
    `<link rel="modulepreload" crossorigin href="${base}assets/${chunk(name === 'home' ? 'Home' : name === 'not-found' ? 'NotFound' : 'ProjectPage')}">`,
    name === 'home' ? `<link rel="preload" as="image" fetchpriority="high" href="${base}robot/hero.webp" imagesrcset="${base}robot/hero-660.webp 660w, ${base}robot/hero.webp 1100w" imagesizes="(min-width: 64rem) 624px, 90vw">` : '',
    name === 'home' ? `<script type="application/ld+json">${JSON.stringify(person)}</script>` : '',
  ].join('\n')
  let page = template
    .replace(/<html[^>]*>/, `<html lang="${lang}" data-page="${name}" data-base="${base}">`)
    .replace(/<title>.*?<\/title>\s*/, '')
    .replace('<!--head-->', () => head)
    .replace('<!--app-->', () => render(name, lang, base))
  if (preview) page = page.replace(/(src|href)="\.\/assets\//g, `$1="${base}assets/`)
  return page
}

async function save(path, content) {
  await mkdir(`dist/${path}`.replace(/[^/]*$/, ''), { recursive: true })
  await writeFile(`dist/${path}`, content)
}
for (const page of pages) for (const lang of languages) await save(`${folder(lang, page.path)}index.html`, html(page, lang))

const missing = html({ name: 'not-found', path: '', title: { en: `Page not found, ${owner}` }, description: homeMeta.description, image: 'robot/og.jpg' }, 'en')
await save('404.html', missing.replace(/<link rel="(canonical|alternate)"[^>]*>\n?/g, '').replace('</head>', '<meta name="robots" content="noindex">\n</head>'))

// Alamat lama dari situs sebelumnya diarahkan ke penggantinya.
const target = projectPath('bfc-motion-studio')
await save('work/humanoid-motion/index.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>BFC Motion Studio</title><link rel="canonical" href="${new URL(target, site).href}"><meta http-equiv="refresh" content="0; url=${preview ? `../../${target}index.html` : `/${target}`}"></head><body><a href="${preview ? `../../${target}index.html` : `/${target}`}">BFC Motion Studio</a></body></html>\n`)

const urls = pages.flatMap((page) => languages.map((lang) => `<url><loc>${new URL(folder(lang, page.path), site).href}</loc>${languages.map((code) => `<xhtml:link rel="alternate" hreflang="${code}" href="${new URL(folder(code, page.path), site).href}"/>`).join('')}</url>`)).join('\n')
await save('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`)
await save('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', site).href}\n`)
await rm('dist-ssr', { recursive: true })
console.log(`${pages.length * 2} halaman dalam dua bahasa, 404, sitemap, dan robots untuk ${site.href}`)
