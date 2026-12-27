# Portfolio Muhammad Akbar Iqvi

Situs portofolio dua bahasa: https://akbarl090.github.io (Inggris) dan https://akbarl090.github.io/id/ (Indonesia).

## Menjalankan

Perlu Node.js 22.12 atau lebih baru.

| Perintah | Kegunaan |
| --- | --- |
| `npm ci` | Memasang dependensi sesuai lockfile |
| `npm run dev` | Mode pengembangan di http://127.0.0.1:5173 |
| `npm run lint` | Memeriksa kode |
| `npm run build` | Typecheck, build, dan menulis HTML penuh untuk semua halaman |
| `npm run preview -- --port 4173 --strictPort` | Membuka hasil build |
| `npm run qa` | Menguji hasil build saat preview aktif |

Di Windows PowerShell gunakan `npm.cmd`. Untuk QA, pasang browser sekali dengan `npx playwright install chromium`, atau arahkan `CHROMIUM_PATH` ke Chrome atau Edge yang sudah ada.

## Mengubah isi

| Yang diubah | Berkas |
| --- | --- |
| Kontak, menu, perjalanan, keahlian | `src/content/site.ts` |
| Teks proyek, teknologi, tautan | `src/content/projects.ts` |
| Warna dan huruf | `src/styles/main.css` |
| Foto dan video | `public/media` |

Setiap teks punya versi `en` dan `id`. TypeScript menolak build bila salah satunya kosong dari struktur.

## Susunan kode

- `src/sections` memuat bagian beranda, `src/pages` memuat halaman, dan `src/projects` memuat demo tiap proyek.
- `src/robot/turntable.ts` memutar robot dari 72 gambar di `public/robot`. Desktop memakai 72 gambar, ponsel 36.
- `src/field` adalah lapangan titik di hero dan kontak (WebGL2 tanpa pustaka). Kursor menggiring bola, klik menendang, dan robot menoleh ke bola lewat gambar putarannya. Tombol Jeda menghentikan gambar.
- `src/robot/cloud.ts` menyusun robot dari titik di bagian keahlian. Titiknya diambil dari foto `front.webp`, bukan dari model 3D.
- `src/ui/Fade.tsx` adalah peralihan warna antar bagian. Setiap pergantian dari gelap ke terang atau sebaliknya memakainya.
- `src/motion/depth.ts` memberi kedalaman pada foto saat kursor lewat.
- `src/studio` adalah versi browser BFC Motion Studio. Three.js baru dimuat saat demo mendekati layar.
- `src/motion/scroll.ts` memakai GSAP untuk garis dan foto. Tidak berjalan pada mode reduced motion.
- `scripts/prerender.mjs` menulis HTML, sitemap, robots, 404, dan pengalihan alamat lama.

## Model robot

Model 3D robot FIRA milik tim Barelang FC dan hanya boleh dilihat. Repositori ini publik, jadi STL, URDF, dan arsip robot tidak boleh dimasukkan. `.gitignore` menolaknya. Yang diterbitkan hanya gambar hasil render.

## Penerbitan

Setiap push ke `main` menjalankan lint dan build, lalu menerbitkan situs ke GitHub Pages. Asal media dan batas klaim tercatat di [docs/media-evidence.md](docs/media-evidence.md).
