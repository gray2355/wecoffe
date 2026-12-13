# WeCoffee — SEO + Clean Code

Refactoring SEO menggunakan frontend hasil Clean Code, bukan project versi awal. Backend, database, route dan kontrak API tidak berubah. Tidak ada dependensi SEO tambahan.

## Implementasi

- `index.html`: judul dan deskripsi dasar, bahasa Indonesia, Open Graph dan Twitter Card.
- `src/config/seo.js`: metadata unik halaman publik serta judul dan aturan noindex untuk halaman privat.
- `src/components/RouteSeo.jsx`: menerapkan metadata berdasarkan URL React Router.
- `src/hooks/usePageSeo.js`: satu tempat untuk memperbarui title, description, robots, canonical, social metadata dan JSON-LD tanpa menumpuk tag; menghapus schema/gambar lama ketika pindah halaman.
- `src/utils/seoHelpers.js`: Dynamic SEO dan JSON-LD Product dari data API (nama, deskripsi, gambar, harga IDR, ketersediaan). Tidak membuat rating palsu. Harga adalah harga dasar yang terlihat pada halaman. Produk 404 memakai noindex, kegagalan sementara tidak.
- `src/pages/customer/ProductDetail.jsx`: memakai metadata dinamis berdasarkan ID dan hasil API yang sesuai.
- `src/pages/customer/Home.jsx` dan `src/components/customer/ProductCard.jsx`: tautan produk yang dapat dirayapi dan heading semantik; teks alternatif gambar yang sudah ada dipertahankan.
- `public/robots.txt`: mengizinkan perayapan halaman, mengecualikan API. Halaman privat tidak diblokir lewat robots.txt supaya crawler dapat membaca noindex. Nginx mengirim X-Robots-Tag noindex untuk rute privat, termasuk admin. Noindex bukan pengganti autentikasi/otorisasi.
- `scripts/sitemap.js` dan `scripts/generate-sitemap.js`: membangun sitemap dan menambahkan alamatnya ke robots.txt saat build jika domain valid sudah diatur.

## Menjalankan lokal (Windows)

1. Ekstrak ZIP ke folder baru, jalankan backend Clean Code yang sebelumnya dengan konfigurasi database dan storage yang sama.
2. Buka terminal frontend (folder yang memiliki package.json).

```powershell
npm ci
npm run dev
```

## Domain hosting dan sitemap

Salin `.env.example` menjadi `.env.production` (atau isi variabel lingkungan build). Isi `VITE_SITE_URL` dengan origin HTTPS domain hosting publik tetap milikmu, tanpa path. Jangan menggunakan domain contoh atau tunnel sementara. Tanpa variabel ini canonical memakai origin browser, dan sitemap tidak dibuat.

Opsional: isi `SEO_PRODUCT_IDS` dengan ID produk publik aktual yang masih tersedia, dipisahkan koma. Sitemap selalu memuat `/`, `/menu`, `/ai-assistant`, serta produk dari daftar ID tersebut. Daftar produk sitemap belum tersinkron otomatis dengan database; perbarui ID dan build ulang jika perlu. Produk lain tetap dapat ditemukan lewat tautan menu.

```powershell
npm test
npm run build
npm run preview
```

Hasil produksi berada di `dist/`. Periksa `dist/sitemap.xml` dan `dist/robots.txt` setelah build. Untuk hosting Docker, teruskan `VITE_SITE_URL` dan `SEO_PRODUCT_IDS` sebagai build args ke Dockerfile frontend (jika menggunakan Docker Compose, tambahkan pada `build.args` service frontend), lalu rebuild dan deploy frontend. Backend tidak perlu diubah. Jika hosting bukan Nginx yang disertakan, tambahkan X-Robots-Tag noindex untuk rute privat pada konfigurasi web server hosting tersebut.

## Demonstrasi SEO saat ujian

1. Buka Home dan Menu, perhatikan judul tab browser berubah.
2. Buka satu produk, lalu produk lain. Judul, deskripsi dan schema mengikuti data API.
3. Tekan F12 > Elements > head. Periksa title, meta description, link canonical dan script type=application/ld+json. Pindah ke menu, pastikan schema produk dihapus.
4. Buka login/admin dan cek meta robots noindex. Pada hosting Nginx, cek juga response header X-Robots-Tag menggunakan tab Network.
5. Setelah hosting dengan domain tetap, buka /robots.txt dan /sitemap.xml. Daftarkan sitemap ke Google Search Console dan lakukan URL Inspection/Rich Results Test.

## Pengujian dan batasan

10 unit test Node (5 sebelumnya + 5 SEO) lulus; 55 file JS/JSX lolos parser sintaks. Instalasi npm offline gagal karena dependensi tidak tersedia di cache, sehingga build Vite, browser, server Nginx dan integrasi API belum diverifikasi di lingkungan ini. ESLint/Prettier/Pint seluruh project juga belum dijalankan.

WeCoffee tetap SPA client-side rendering (CSR), bukan SSR/prerender. Google dapat membaca metadata JavaScript setelah rendering, tetapi crawler yang tidak menjalankan JavaScript mungkin hanya membaca metadata default index.html; social preview produk belum dijamin. Sitemap belum terbit sampai domain diisi dan frontend dibangun/deploy. SEO tidak menjamin peringkat atau indexing Google.

Referensi: https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics dan https://developers.google.com/search/docs/appearance/structured-data/product-snippet
