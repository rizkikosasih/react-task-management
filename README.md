# React Task Management SPA

![Task Management Frontend SPA](.github/assets/og-image.png)

Aplikasi klien Single Page Application (SPA) berbasis React 19 dan TypeScript strict mode yang mengonsumsi RESTful API `/api/v1` sistem manajemen tugas. Dirancang dengan fokus pada papan kanban aksesibel (pointer dan keyboard), proteksi idempotensi transaksi, hidrasi sesi *fail-closed*, pengelolaan pengguna admin, notifikasi in-app berbasis *cursor pagination*, serta sistem desain token semantik mode terang dan gelap sesuai WCAG 2.1 AA.

---

## Ekosistem & Stack Teknologi

- **Library UI & Runtime:** React 19, ReactDOM 19, Node.js `>= 22.19.0` (Node 22 LTS)
- **Bahasa & Compiler:** TypeScript 7 (Strict Mode, `noImplicitAny: true`)
- **Build Tool & Dev Server:** Vite 8 (port pengembangan dan pratinjau `5101`)
- **Navigasi & Routing:** TanStack Router (File-based routing & type-safe search params)
- **Server Cache & Data Fetching:** TanStack Query v5 (`useQuery`, `useInfiniteQuery`, mutasi optimistik)
- **State Klien:** Zustand (Autentikasi & hidrasi sesi, preferensi tema, toast UI)
- **Styling & Desain Token:** Tailwind CSS v4 (`@theme`, CSS custom properties, `prefers-reduced-motion`)
- **Komponen Ikon:** Lucide React
- **Drag & Drop Aksesibel:** `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`
- **Validasi Formulir:** React Hook Form & Zod
- **Klien HTTP:** Axios (`fetch` adapter, Bearer token, `X-Idempotency-Key`, pembersihan header `FormData`, penangan `401`/`403`/`429`)
- **Pengujian & Kualitas Kode:** Vitest v5, Testing Library, MSW v3, Oxlint, Prettier

---

## Arsitektur & Pola Teknis Utama

### 1. Sistem Tema Semantik, Focus Trap & Aksesibilitas
- Menggunakan CSS native custom properties yang dipetakan ke direktif `@theme` pada `src/index.css` serta aturan `@media (prefers-reduced-motion: reduce)`.
- Rasio kontras palet primer (`#4f46e5`) terhadap teks putih mencapai **6.36:1**, dan aksen mode gelap (`#818cf8`) mencapai **5.23:1** terhadap permukaan `#0f172a` (memenuhi standar WCAG 2.1 AA).
- Skrip blokir sinkron pada `<head>` di `index.html` meniadakan kedipan layar (*Flash of Unstyled Content*).
- Seluruh dialog modal dan drawer navigasi seluler memakai `useId()` untuk `aria-labelledby`, hook `useFocusTrap` (`Tab`/`Shift+Tab`), serta pemulihan fokus ke tombol pemicu saat ditutup.

### 2. Papan Kanban Aksesibel & Mutasi Optimistik
- Perubahan status kartu tugas (`todo`, `in_progress`, `done`) menerapkan mutasi cache visual instan melalui `useTaskStatusMutation` dan *rollback* otomatis jika server mengembalikan HTTP `409` atau `422`.
- Mendukung `PointerSensor` dan `KeyboardSensor` (`sortableKeyboardCoordinates`) dengan pengumuman pembaca layar berbahasa Indonesia serta aktivasi keyboard `Enter`/`Space` pada kartu tugas.
- Tugas berstatus `done` dikunci dari aksi seret maupun tombol ubah status pada modal detail.

### 3. Hidrasi Sesi, Profil Mandiri, Admin Users & Notifikasi In-App
- `useSessionHydration` melengkapi data profil dari `GET /api/v1/auth/me` saat token tersedia, sementara respon `401` di luar `/auth/login` maupun `403` dengan `errors.account` (akun nonaktif) membersihkan sesi lokal melalui `clearAuth()`.
- Modal profil mendukung perubahan nama, avatar URL `https://`, unggah berkas `FormData` (`POST /api/v1/auth/profile` dengan `_method=PUT`), penghapusan avatar, pengaturan kata sandi (*fail-closed* berdasarkan `has_local_password`), serta penautan Google/GitHub.
- Halaman `/admin/users` menyediakan pencarian, filter peran/status, paginasi, tabel desktop + kartu seluler, konfirmasi perubahan peran/status, serta pemblokiran aksi pada akun sendiri.
- Dropdown notifikasi in-app memakai `useInfiniteQuery` dengan `next_cursor`, penanda jumlah belum dibaca hingga `99+`, filter `Semua`/`Belum Dibaca`, serta navigasi internal ke halaman proyek.

---

## Struktur Direktori

```text
react-task-management/
├── .agents/
│   └── AGENTS.md                -> Aturan repositori agen lokal
├── .githooks/                   -> Hook pre-commit, post-merge, post-rewrite, sync-local.sh
├── .github/
│   ├── assets/                  -> Aset visual dan banner dokumentasi
│   └── workflows/               -> Alur kerja CI frontend-ci.yml
├── docs/
│   ├── adr/                     -> Catatan keputusan arsitektur (adr-001..003)
│   ├── dev-logs/                -> Arsip log aktivitas bulanan
│   ├── registry/
│   │   └── COMPONENT_TOKENS.md  -> Registri token desain & aksesibilitas
│   ├── GLOSSARY.md              -> Kamus istilah domain frontend
│   ├── KNOWN_ISSUES.md          -> Katalog kendala teknis & mitigasi
│   ├── MODULE_BOUNDARY_MAP.md   -> Peta batasan modul dan rute halaman
│   ├── STATE_MANAGEMENT_MAP.md  -> Peta aliran server state dan client state
│   └── TASKS.md                 -> Rujukan backlog tingkat workspace
├── public/                      -> Berkas statis publik
├── src/
│   ├── api/
│   │   ├── client.ts            -> Konfigurasi Axios & interceptor HTTP
│   │   └── endpoints/           -> Kontrak endpoint (auth, adminUsers, notifications, projects, tasks, comments)
│   ├── components/
│   │   ├── feedback/            -> Komponen umpan balik Toast
│   │   ├── layout/              -> NavbarHeader & MobileNavDrawer
│   │   └── ui/                  -> Badge, Button, Input, Modal, ThemeToggle, UserAvatar
│   ├── features/
│   │   ├── admin-users/         -> Filter, tabel, konfirmasi aksi, dan hook pengguna admin
│   │   ├── auth/                -> LoginForm, RegisterForm, AccountProfileModal, skema & hidrasi sesi
│   │   ├── comments/            -> Daftar, formulir, dan mutasi komentar
│   │   ├── notifications/       -> NotificationDropdown & hook cursor pagination
│   │   ├── projects/            -> Katalog, kartu, modal, dan skeleton proyek
│   │   └── tasks/               -> Papan kanban, kartu tugas, detail modal, dan skeleton
│   ├── hooks/
│   │   └── useFocusTrap.ts      -> Pengelolaan focus trap & pemulihan fokus dialog
│   ├── routes/
│   │   ├── __root.tsx           -> Kerangka layout utama & inisialisasi hidrasi sesi
│   │   ├── index.tsx            -> Halaman beranda
│   │   ├── login.tsx            -> Halaman masuk & pesan galat OAuth/deaktivasi
│   │   ├── register.tsx         -> Halaman pendaftaran anggota
│   │   ├── dashboard.tsx        -> Dasbor ikhtisar statistik
│   │   ├── admin/users.tsx      -> Halaman pengelolaan pengguna admin
│   │   ├── oauth/callback.tsx   -> Penanganan callback autentikasi pihak ketiga
│   │   └── projects/            -> Halaman katalog & detail proyek ($projectId.tsx)
│   ├── stores/                  -> Client state Zustand (authStore, themeStore, toastStore)
│   ├── test/                    -> Setup Vitest & server mock MSW v3
│   ├── types/                   -> Deklarasi tipe domain & API
│   ├── utils/
│   │   └── apiError.ts          -> Ekstraksi pesan galat amplop JSON backend
│   ├── index.css                -> Konfigurasi Tailwind v4 @theme & reduced-motion
│   ├── main.tsx                 -> Titik masuk aplikasi React
│   └── routeTree.gen.ts         -> Pohon rute otomatis hasil generasi TanStack Router
├── .gitattributes               -> Penjaminan akhir baris LF & aset biner
├── .oxlintrc.json               -> Konfigurasi linter statis Oxlint
├── .prettierrc                  -> Konfigurasi formatting Prettier
├── .prettierignore              -> Pengecualian format berkas markdown dan generated route
├── DEV_LOG.md                   -> Log aktivitas teknis bulan berjalan
├── PRD.md                       -> Spesifikasi kebutuhan produk frontend
├── package.json                 -> Manifes dependensi & skrip eksekusi
├── tsconfig.json                -> Konfigurasi compiler TypeScript strict mode
├── vite.config.ts               -> Konfigurasi bundler Vite (port 5101)
└── vitest.config.ts             -> Konfigurasi runner pengujian Vitest
```

---

## Instalasi & Menjalankan Proyek

### 1. Kebutuhan Sistem
- Node.js `22 LTS` (`>= 22.19.0`)
- Package manager `npm`

### 2. Persiapan Lingkungan
Salin berkas konfigurasi lingkungan lokal dari contoh template:

```bash
cp .env.example .env.local
```

Pastikan variabel `VITE_API_BASE_URL` mengarah ke endpoint backend `/api/v1`:

```env
VITE_API_BASE_URL=http://localhost:8101/api/v1
```

### 3. Instalasi Dependensi & Pengaturan Git Hooks

```bash
npm ci
npm run setup:hooks
```

### 4. Menjalankan Server Pengembangan

```bash
npm run dev
```

Aplikasi dapat diakses melalui peramban pada alamat `http://localhost:5101`.

---

## Perintah Skrip yang Tersedia

| Baris Perintah | Deskripsi Fungsional |
| :--- | :--- |
| `npm run dev` | Menjalankan server pengembangan lokal Vite pada port `5101`. |
| `npm run build` | Menjalankan kompilasi TypeScript (`tsc -b`) dan bundel aset produksi Vite. |
| `npm run typecheck` | Memvalidasi kepatuhan tipe TypeScript tanpa emisi berkas (`tsc --noEmit`). |
| `npm run lint` | Menjalankan analisis statis kode menggunakan Oxlint. |
| `npm run format:check` | Memeriksa kepatuhan pemformatan kode melalui Prettier tanpa mengubah berkas. |
| `npm run format` | Memformat seluruh kode sumber sesuai aturan `.prettierrc`. |
| `npm run test` | Menjalankan seluruh rangkaian pengujian unit dan integrasi Vitest (`vitest run`). |
| `npm run test:watch` | Menjalankan Vitest dalam mode pemantauan interaktif. |
| `npm run check` | Menjalankan rangkaian verifikasi terpadu (`typecheck`, `lint`, `format:check`, dan `test`). |
| `npm run preview` | Menjalankan server pratinjau lokal hasil build produksi pada port `5101`. |
| `npm run setup:hooks` | Mendaftarkan direktori `.githooks` sebagai `core.hooksPath` repositori lokal. |

---

## Dokumentasi Terkait

- [PRD Frontend](PRD.md)
- [Log Aktivitas Pengembang](DEV_LOG.md)
- [Peta Batasan Modul](docs/MODULE_BOUNDARY_MAP.md)
- [Peta Pengelolaan State](docs/STATE_MANAGEMENT_MAP.md)
- [Registri Token Komponen](docs/registry/COMPONENT_TOKENS.md)
- [Katalog Kendala Teknis](docs/KNOWN_ISSUES.md)
- [Glosarium Domain](docs/GLOSSARY.md)
- [ADR-001 Pemisahan State](docs/adr/adr-001-pemisahan-server-state-dan-client-state.md)
- [ADR-002 Aksesibilitas & Token Semantik](docs/adr/adr-002-arsitektur-aksesibilitas-dan-token-semantik.md)
- [ADR-003 Kontrak API v1 & Hidrasi Sesi](docs/adr/adr-003-kontrak-api-v1-hidrasi-sesi-dan-idempotensi.md)
