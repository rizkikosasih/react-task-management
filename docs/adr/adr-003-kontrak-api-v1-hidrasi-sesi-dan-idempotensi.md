# ADR-003: Penyelarasan Kontrak API v1, Hidrasi Sesi Fail-Closed, dan Penanganan Galat Terpusat

- **Tanggal**: 2026-12-10
- **Status**: Diterima

## Konteks

Backend REST API bermigrasi ke prefix `/api/v1`, menambahkan endpoint pengelolaan profil/kata sandi (termasuk unggah berkas avatar via `FormData` dengan `_method=PUT`), pengelolaan pengguna admin, notifikasi berbasis cursor, serta penonaktifan akun (`403` dengan `errors.account`). Pada implementasi klien sebelumnya, interceptor Axios belum menangani pembersihan sesi saat token ditolak atau akun dinonaktifkan, header `Content-Type: application/json` masih terkirim saat membawa `FormData`, callback OAuth belum menghidrasi state sesi secara konsisten, dan pesan galat validasi belum diekstraksi dari struktur amplop galat backend.

## Alternatif

1. **Penanganan Error dan Header di Masing-Masing Komponen:** Memperbolehkan tiap form mem-parsing error Axios sendiri dan menyetel header unggah berkas secara lokal, namun memicu duplikasi kode dan ketidakkonsistenan saat sesi dicabut di tengah penggunaan.
2. **Sentralisasi pada `apiClient`, `apiError.ts`, `authStore.ts`, dan `useSessionHydration.ts`:** Mengarahkan base URL fallback ke `/api/v1`, menghapus header `Content-Type` otomatis untuk `FormData`, mengisolasi `clearAuth()` pada respon `401` di luar `/auth/login` maupun `403` dengan `errors.account`, menyediakan `extractApiErrorMessage`/`extractFieldErrors`, serta menghidrasi profil pengguna via `GET /auth/me` saat token tersedia tanpa data user.

## Keputusan

Mengadopsi alternatif kedua. Seluruh panggilan API melewati `apiClient` dengan kontrak `/api/v1`, `useSessionHydration` dijalankan di root layout (`src/routes/__root.tsx`) disertai penanda `isHydrated` pada `useAuthStore`, dan pemeriksaan `has_local_password` diterapkan secara *fail-closed* pada `PasswordManagementForm.tsx`.

## Konsekuensi

- Positif: Unggahan avatar `multipart/form-data` mendapat boundary yang valid dari `fetch` adapter, sesi yang dicabut atau akun nonaktif otomatis membersihkan kredensial lokal dengan umpan balik pesan backend, dan pesan galat validasi `422` tampil spesifik per kolom maupun ringkas di notifikasi formulir.
- Batasan: Endpoint yang sengaja mengembalikan `403` akibat batas RBAC (tanpa `errors.account`) tetap mempertahankan token sesi agar pengguna hanya melihat tampilan penolakan akses halaman terkait.

## Status Implementasi

Tuntas diterapkan pada `.env.example`, `src/api/client.ts`, `src/utils/apiError.ts`, `src/stores/authStore.ts`, `src/features/auth/hooks/useSessionHydration.ts`, `src/routes/oauth/callback.tsx`, dan `src/features/auth/components/PasswordManagementForm.tsx`.
