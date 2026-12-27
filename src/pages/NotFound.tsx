import { useSite } from '../content/text'
import { Header } from '../ui/Header'

export default function NotFound() {
  const { page } = useSite()
  return (
    <div className="stage min-h-screen text-mist">
      <Header path="" />
      <main id="content" className="shell flex flex-col items-start gap-7 pt-20">
        <h1 className="display text-[clamp(3rem,8vw,7rem)]">Page not found</h1>
        <p className="max-w-[34em] text-xl">The address may have changed. The projects are all listed on the home page. Alamat ini tidak ada, tetapi semua proyek bisa dilihat dari beranda.</p>
        <p><a href={page('')} className="inline-block bg-orange px-6 py-3.5 font-semibold text-night no-underline">Go to the home page</a></p>
      </main>
    </div>
  )
}
