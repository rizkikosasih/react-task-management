# Product Requirement Document (PRD) - Frontend Task Management SPA

## 1. Ringkasan Eksekutif

Frontend Task Management SPA adalah aplikasi berbasis peramban (*web client*) yang dibangun menggunakan Vite 8, React 19, TypeScript 7 strict mode, Tailwind CSS v4, TanStack Router, TanStack Query v5, Zustand, dan dnd-kit. Aplikasi ini mengonsumsi REST API `/api/v1` untuk manajemen proyek kolaboratif, papan tugas kanban aksesibel, diskusi komentar, profil mandiri, pengelolaan pengguna admin, serta notifikasi penugasan di dalam aplikasi.

---

## 2. Sasaran Pengguna & Kriteria Penerimaan

- **Navigasi Terproteksi & Hidrasi Sesi:** Rute dasbor, proyek, tugas, dan pengelolaan pengguna admin dilindungi Bearer token. Saat sesi dimuat ulang dengan token tersimpan tanpa data profil, `useSessionHydration` mengambil profil aktif dari `GET /api/v1/auth/me` sambil menahan evaluasi peran hingga hidrasi selesai (`isHydrated`).
- **Penanganan Sesi Dicabut & Akun Nonaktif:** Respon HTTP `401` di luar `/auth/login` atau HTTP `403` dengan `errors.account` menghapus sesi lokal secara otomatis dan menampilkan pesan backend kepada pengguna.
- **Profil Mandiri & Kata Sandi:** Pengguna dapat mengubah nama, menautkan URL avatar `https://`, mengunggah berkas avatar (`jpeg`/`png`/`webp` maksimal 2 MB via `FormData` `_method=PUT`), menghapus avatar (`avatar_url: null`), menautkan akun OAuth Google/GitHub, serta mengganti kata sandi (atau menyetel kata sandi awal ketika `has_local_password === false` secara *fail-closed*).
- **Pengelolaan Pengguna Admin (`/admin/users`):** Administrator dapat mencari nama/email, menyaring peran dan status aktif, serta mengubah peran atau status aktivasi akun lain melalui dialog konfirmasi dengan pemblokiran aksi pada akun sendiri serta proteksi `403` untuk pengguna non-admin.
- **Notifikasi In-App:** Lonceng notifikasi menampilkan jumlah belum dibaca hingga `99+`, filter `Semua` dan `Belum Dibaca`, aksi tandai terbaca satuan maupun massal, *cursor pagination* (`Muat lebih banyak`), dan navigasi internal ke proyek tujuan.
- **Interaktivitas & Aksesibilitas Papan Kanban:** Mendukung seret-lepas pointer maupun navigasi keyboard (`KeyboardSensor`) dengan pengumuman Bahasa Indonesia, penguncian status terminal `done`, focus trap dengan pemulihan fokus pada modal serta drawer seluler, dan preferensi `prefers-reduced-motion`.
- **Transmisi Idempotent & State Klien-Server:** Pembuatan proyek dan tugas otomatis menyematkan header HTTP `X-Idempotency-Key` (UUIDv4), sementara TanStack Query v5 menangani cache terstruktur, *rollback* optimistik pada HTTP `409`/`422`, dan invalidasi pasca-mutasi.

---

## 3. Matriks Tampilan Berdasarkan Peran

| Komponen Antarmuka | Tampilan Admin | Tampilan Member |
| :--- | :--- | :--- |
| Navigasi Pengguna (`/admin/users`) | Tampil & Aktif | Tersembunyi (`403` jika diakses langsung) |
| Mutasi Peran & Status Pengguna Lain | Tampil & Aktif (nonaktif untuk akun sendiri) | Tidak Tersedia |
| Tombol Buat Proyek | Tampil & Aktif | Tersembunyi |
| Menu Modifikasi / Hapus Proyek | Tampil & Aktif pada proyek milik sendiri | Tersembunyi |
| Tombol Tambah Tugas | Tampil & Aktif pada proyek milik sendiri | Tersembunyi |
| Pemindahan Status Tugas | Seluruh tugas proyek (kecuali `done`) | Tugas yang ditugaskan kepadanya (kecuali `done`) |
| Form & Hapus Komentar | Aktif; hapus hanya komentar milik sendiri | Aktif; hapus hanya komentar milik sendiri |
| Profil Mandiri, Kata Sandi, OAuth & Notifikasi | Tampil & Aktif | Tampil & Aktif |

---

## 4. Tumpukan Teknologi Inti

- **Framework & Compiler:** Vite 8 + React 19 + TypeScript 7 (Strict Mode) pada Node.js `22 LTS >= 22.19.0`
- **Routing:** TanStack Router (File-based route generation, type-safe search params & navigation)
- **Server Cache:** TanStack Query v5 (`useQuery`, `useInfiniteQuery`, optimistic mutations)
- **Client Session Store:** Zustand (`authStore`, `themeStore`, `toastStore`)
- **Drag and Drop:** `@dnd-kit/core` + `@dnd-kit/sortable` (`PointerSensor` & `KeyboardSensor`)
- **Form Handling:** React Hook Form + Zod
- **HTTP Transport:** Axios (`fetch` adapter, interceptor Bearer token, `FormData`, `X-Idempotency-Key`, `401`/`403`/`429`)
- **Styling & Icons:** Tailwind CSS v4 + Lucide React
- **Quality & Testing:** Vitest v5 + Testing Library + MSW v3 + Oxlint + Prettier
