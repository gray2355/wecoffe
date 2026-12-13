# Sip & Go — Admin Pages CRUD

Frontend admin tahap ini saja, sesuai progres: halaman Admin + CRUD Produk dan Kategori. Backend Laravel tidak diubah.

## Teknologi sesuai modul
- React + Vite
- Tailwind CSS v4
- React Router DOM
- Axios (apiClient + interceptor token Sanctum)
- TanStack React Query (query, mutation, invalidasi cache)
- React Hot Toast (notifikasi)
- Context API (AuthContext)
- Zustand tersedia untuk tahap state keranjang/frontpage berikutnya, belum digunakan pada tahap admin ini.

## Persyaratan
- Backend Laravel berjalan pada `http://127.0.0.1:8000`
- MySQL sudah aktif dan data seeder sudah tersedia
- Node.js dan npm

## Menjalankan
Terminal backend:
```bash
cd backend
php artisan serve
```
Terminal frontend:
```bash
cd frontend
npm install
npm run dev
```
Buka `http://localhost:5173/admin/login`.

## Akun demo
Email: admin@sipandgo.com
Password: admin12345

## Halaman
- `/admin/login` login
- `/admin` dashboard
- `/admin/products` CRUD produk
- `/admin/categories` CRUD kategori

## API yang dipakai
- POST `/api/login`
- POST `/api/logout`
- GET `/api/products`
- POST `/api/products`
- PUT `/api/products/{id}`
- DELETE `/api/products/{id}`
- GET `/api/categories`
- POST `/api/categories`
- PUT `/api/categories/{id}`
- DELETE `/api/categories/{id}`

## Batasan sesuai progres
- Ini hanya tahap Admin Pages + CRUD.
- Belum ada frontpage pelanggan, AI, pembayaran, antrean, laporan, Postman collection, atau hosting.
- Field gambar produk masih berupa URL/string karena backend ProductController yang tersedia menerima `image` sebagai string; upload file gambar belum dikerjakan.
- Jika kategori/produk sudah dipakai order, database dapat menolak penghapusan karena foreign key.
- Belum bisa menyatakan berjalan di laptop pengguna sebelum dicoba langsung.
