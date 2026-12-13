# WeCoffee — Penerapan Clean Code

Acuan: CleanCode_React_Laravel.pdf, The Architecture of Clean Code, Ketut Agus Seputra (12 halaman).

## Perubahan utama

| Materi PDF | Penerapan backend | Penerapan frontend |
|---|---|---|
| Meaningful Naming (hal. 3) | Order::STATUS_PAID, Payment::STATUS_VERIFIED, BEST_SELLER_LIMIT | handleSend, handleReset, calculateCartTotals |
| Code Conventions (hal. 4–5) | Penataan Product, controller, penamaan Form Request | Komponen PascalCase terpisah, konfigurasi ESLint/Prettier |
| KISS, DRY, YAGNI (hal. 6) | DETAIL_RELATIONS, userData(), pemisahan subtotal dan item | useAsyncData, productService, formatPrice, authHelpers, cartHelpers |
| Do One Thing (hal. 7) | PaymentController → PaymentService; ChatController → ChatRequest + ChatService; IndexOrderRequest | MenuProductList, RichText, ProductChip, ProtectedAdmin, ProtectedCustomer |
| Props dan side effects (hal. 8) | Tidak ada perubahan kontrak data | ProductChip menerima objek product; penyimpanan keranjang dilakukan di useEffect; route guard tidak menghapus storage saat render |
| Error handling (hal. 9–11) | InvalidOrderStatusTransition (HTTP 422 tetap), ConnectionException, log dengan konteks | useAsyncData: loading/success/error, pesan error, retry, membatalkan request lama |

## File penting untuk dijelaskan saat presentasi

- backend/app/Http/Controllers/Api/PaymentController.php dan app/Services/PaymentService.php: controller hanya menerima request, memanggil service, mengembalikan resource. Service memeriksa kepemilikan pesanan, status, menyimpan bukti, dan memverifikasi pembayaran dalam transaksi.
- backend/app/Http/Controllers/Api/ChatController.php, app/Http/Requests/Chat/ChatRequest.php, app/Services/ChatService.php: validasi terpisah, prompt/payload/request/reply terpisah.
- backend/app/Services/OrderService.php: calculateSubtotal(), createOrderItems(), updateStatus(); konstanta status dari model dan exception khusus untuk status yang tidak sah.
- frontend/src/hooks/useAsyncData.js: pengambilan data, status loading/success/error, reload, dan pembatalan request saat unmount/reload.
- frontend/src/services/productService.js: request API produk, beranda, dan detail produk dipisah dari komponen.
- frontend/src/pages/customer/Menu.jsx dan src/components/customer/MenuProductList.jsx: halaman mengatur filter dan favorit; komponen daftar menampilkan loading/error/empty/list memakai early return.
- frontend/src/contexts/CartContext.jsx dan src/utils/cartHelpers.js: fungsi perhitungan total tidak memutasi item; penyimpanan dilakukan melalui effect setelah state berubah.

## Cara menjalankan pada project lokal yang sudah dikonfigurasi

1. Backup source, database, file .env, dan storage milik project lama. Ekstrak ZIP di folder terpisah; jangan timpa file .env atau storage berisi gambar dan bukti pembayaran.
2. Gunakan .env lama yang benar untuk database, APP_KEY, dan GEMINI_API_KEY. Tidak ada perubahan routes/api.php, migrasi, atau skema database dalam refaktor ini. Tidak perlu migrate:fresh untuk database yang sudah berjalan.
3. Terminal backend: `cd backend`, `composer install`, `php artisan optimize:clear`, `php artisan storage:link` (bila link belum ada), `php artisan serve`.
4. Terminal frontend: `cd frontend`, `npm ci`, `npm run dev`. Vite tetap memakai proxy /api dan /storage ke localhost:8000.
5. Buka URL yang ditampilkan Vite. Gunakan akun lama jika terhubung ke database lama.

## Alat pemformatan dan pengujian

Frontend: konfigurasi ESLint dan Prettier sudah ada; dependency tooling belum masuk lockfile karena DNS registry npm tidak dapat diakses. Setelah `npm ci`, jalankan `npm run setup:quality` sekali pada komputer dengan internet (memasang paket lint/format dan memperbarui package-lock.json). Kemudian `npm run lint`, `npm run format`, `npm run format:check`, `npm test`, `npm run build`. Lint dapat menemukan masalah lain pada file lama; jangan menganggap semuanya telah lulus.

Backend: setelah composer install, jalankan `vendor\bin\pint --test` (Windows) atau `./vendor/bin/pint --test` (Linux/macOS). Untuk menerapkan formatting, hilangkan `--test`. Pint belum dijalankan di lingkungan pengerjaan ini. Untuk tes backend, jalankan `php artisan test --filter=OrderPaymentFlowTest` pada database **khusus pengujian** MySQL/MariaDB. Konfigurasi phpunit.xml bawaan memakai SQLite in-memory, sementara migrasi 2026_11_29_162258 menggunakan sintaks ALTER TABLE CHANGE milik MySQL; pengujian tersebut perlu pengaturan DB_CONNECTION=mysql dan database kosong khusus tes (mis. .env.testing serta penyesuaian DB_* pada phpunit.xml). Jangan arahkan RefreshDatabase ke database produksi. Extension GD dibutuhkan untuk UploadedFile::fake()->image().

## Status verifikasi

- 5 unit test Node.js: lulus (perhitungan keranjang, identitas varian, kategori, URL gambar, format Rupiah).
- 50 file PHP di app, routes, dan tests: pemeriksaan sintaks php -l lulus.
- 48 file JavaScript/JSX di src dan tests: parsing sintaks TypeScript lulus.
- Feature test Laravel baru untuk alur order/pembayaran/authorization dan transisi status: disediakan, belum dieksekusi.
- Build Vite, ESLint, Prettier, Laravel Pint, dan tes integrasi belum dijalankan karena dependensi tidak terpasang dan registry npm tidak dapat diakses; Composer juga tidak tersedia.
- Refaktor diprioritaskan pada alur inti; halaman admin dan customer besar lainnya masih dapat dipecah lebih lanjut. Tidak ada jaminan 100% bebas bug atau seluruh prinsip sudah dipenuhi di semua file.
- Fitur lama, nama endpoint, bentuk respons utama, status yang tersimpan di database, dan aturan transaksi dipertahankan secara desain; perubahan perilaku yang disengaja: request lama dibatalkan, kesalahan Gemini yang bukan ConnectionException tidak lagi ditelan, dan guard tidak lagi menghapus localStorage ketika parsing gagal saat render.

## Checklist uji manual sebelum deployment

1. Login customer dan admin; akses admin oleh customer ditolak.
2. Home, Menu, kategori, pencarian, gambar produk, detail produk, dan tombol coba lagi.
3. Tambahkan item, ubah kuantitas, hapus item, refresh, dan ganti akun; keranjang harus tetap terpisah per akun.
4. Checkout: POST /api/orders, upload bukti POST /api/payments; customer hanya dapat mengirim bukti untuk pesanan sendiri.
5. Admin: PATCH /api/admin/payments/{payment}/status; status order berubah menjadi paid setelah verifikasi dan kode antrean muncul. Uji penolakan, pengiriman ulang, dan transisi status yang tidak sah (422).
6. Riwayat pesanan, manajemen produk/kategori/user, dashboard, laporan, antrean, dan chatbot Gemini.

Jangan mengganti project hosting sebelum uji lokal selesai. Jika hasil uji sesuai, commit file yang diubah dan deploy ulang kode sesuai cara hosting yang digunakan tim.
