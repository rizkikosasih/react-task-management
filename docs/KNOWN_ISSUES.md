# Known Issues & Mitigasi Teknis

Katalog pencatatan kendala teknis dan mitigasi solusinya guna mencegah investigasi berulang pada repositori frontend.

---

## 1. Kegagalan Runtime Vitest dan Undici pada Node.js v20

- **Deskripsi:** Menjalankan `npm run test` atau `vitest` memakai Node.js v20.20.2 memicu galat runtime pada `undici@8.12.3` dan `vitest@5.1.0`.
- **Akar Masalah:** Ketidakkompatibilitas fitur web streams dan API runtime pada versi Node.js di bawah `22.19.0` terhadap dependensi `undici` versi terbaru.
- **Mitigasi:** Tetapkan `"engines": { "node": ">=22.19.0" }` pada `package.json`, gunakan Node.js `v22.23.4` (Node 22 LTS) untuk seluruh eksekusi lokal maupun CI (`.github/workflows/frontend-ci.yml`).
- **Status:** Termitigasi melalui batasan `engines` dan konfigurasi CI.

---

## 2. Kegagalan `tsc -b` Sebelum Regenerasi `src/routeTree.gen.ts`

- **Deskripsi:** Ketika berkas rute baru ditambahkan di bawah `src/routes/`, perintah `npm run build` (`tsc -b && vite build`) gagal pada tahap `tsc -b` apabila `src/routeTree.gen.ts` belum mencantumkan rute tersebut.
- **Akar Masalah:** Plugin router TanStack menghasilkan pohon rute tipe statis selama proses plugin Vite berjalan, sedangkan `tsc -b` dieksekusi lebih dulu sebelum `vite build`.
- **Mitigasi:** Jalankan `npx vite build` (atau `npm run dev` sesaat) setelah menambah atau memindahkan berkas rute agar `src/routeTree.gen.ts` diperbarui terlebih dahulu sebelum menjalankan `npm run check` dan `npm run build`.
- **Status:** Terdokumentasi dan termitigasi.

---

## 3. Pengunggahan Berkas `multipart/form-data` ke Endpoint `PUT` Laravel

- **Deskripsi:** Mengirim `FormData` menggunakan metode `PUT` dengan header default `Content-Type: application/json` menyebabkan payload berkas tidak terbaca oleh server backend PHP.
- **Akar Masalah:** PHP tidak mem-parsing body `multipart/form-data` secara native pada metode HTTP `PUT`, dan header `Content-Type: application/json` bawaan instance Axios menimpa header boundary otomatis milik `fetch`.
- **Mitigasi:** Fungsi `modifyProfileApi` mengirim `FormData` melalui `POST /auth/profile` dengan field `_method=PUT`, dan interceptor permintaan di `src/api/client.ts` menghapus header `Content-Type` setiap kali `config.data instanceof FormData`.
- **Status:** Terselesaikan pada `src/api/client.ts` dan `src/api/endpoints/auth.ts`.
