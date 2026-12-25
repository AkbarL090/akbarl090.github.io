// Dijalankan setelah vite build. Membuat satu berkas HTML untuk tiap halaman, supaya
// alamat /work/... bisa dibuka langsung dan punya judul sendiri di hasil pencarian.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { work, workUrl } from '../src/work.ts'

const site = new URL(process.env.SITE_URL ?? 'http://127.0.0.1:4173')
if (site.pathname !== '/') {
  // Seluruh tautan situs dimulai dari akar domain, jadi alamat berakhiran nama repo akan rusak.
  throw new Error(`Situs harus berada di akar domain, bukan ${site.href}. Ubah nama repo menjadi <akun>.github.io.`)
}

const template = await readFile('dist/index.html', 'utf8')
const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const pick = (pattern) => template.match(pattern)[1]
const home = {
  path: '/',
  title: pick(/<title>(.*?)<\/title>/),
  description: pick(/name="description" content="([^"]*)"/),
  image: '/media/lineup.webp',
}
const previews = { 'robo-soccer-arena': '/media/robo-soccer-arena.webp', localization: '/media/localization.webp', smorphi: '/media/singapore.webp' }
const studies = work.map((study) => ({
  path: `${workUrl(study)}/`,
  title: escape(`${study.name} — Muhammad Akbar Iqvi`),
  description: escape(study.contribution),
  image: previews[study.slug] ?? home.image,
}))

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Muhammad Akbar Iqvi',
  url: site.href,
  affiliation: { '@type': 'CollegeOrUniversity', name: 'Politeknik Negeri Batam' },
  sameAs: ['https://github.com/AkbarL090', 'https://www.linkedin.com/in/muhammad-akbar-iqvi-115989355/', 'https://www.instagram.com/akbar_iqvi/'],
}

function render({ path, title, description, image }) {
  const url = new URL(path, site).href
  const head = [
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:image" content="${new URL(image, site).href}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    path === '/' ? `<script type="application/ld+json">${JSON.stringify(person)}</script>` : '',
  ].join('')
  return template
    .replace(/<title>.*?<\/title>/, () => `<title>${title}</title>`)
    .replace(/(name="description" content=")[^"]*/, (_, start) => start + description)
    .replace('</head>', () => `${head}</head>`)
}

for (const page of [home, ...studies]) {
  await mkdir(`dist${page.path}`, { recursive: true })
  await writeFile(`dist${page.path}index.html`, render(page))
}
await writeFile('dist/404.html', template.replace('</head>', '<meta name="robots" content="noindex"></head>'))
const urls = [home, ...studies].map(({ path }) => `<url><loc>${new URL(path, site).href}</loc></url>`).join('')
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`)
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', site).href}\n`)
console.log(`${studies.length + 1} halaman, sitemap.xml dan robots.txt untuk ${site.href}`)
