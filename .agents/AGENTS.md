# AGENTS.md - Workspace Rules (react-task-management)

Aturan spesifik repositori `react-task-management` (Vite 8, React 19, TypeScript 7 strict mode, TanStack Router, TanStack Query v5, Zustand, Tailwind CSS v4, dnd-kit, Axios). Seluruh standar umum rekayasa, alur Git, isolasi linter/formatter, keamanan, dan aktivasi skill (`react-guidelines`, `typescript-guidelines`, `impeccable`, `humanizer`, `test-driven-development`, `modular-architecture`, `security-audit`, `dependency-hygiene`, `conventional-commits`, `architecture-decision-records`, `workspace-documentation`) diwarisi dari `AGENTS-GLOBAL.md`.

## 1. Lingkungan Eksekusi & Standar Tipe

- Jalankan perintah Node.js, NPM, dan Vitest menggunakan Node.js `>= 22.19.0` (Node 22 LTS). Node.js v20 tidak kompatibel dengan `undici` dan `vitest` pada repositori ini.
- Terapkan strict mode TypeScript (`strict: true`, `noImplicitAny: true`) tanpa penggunaan tipe `any`; gunakan `import type` untuk seluruh impor tipe.
- Isolasikan kontrak endpoint pada `src/api/endpoints/`, definisi tipe pada `src/types/`, state klien pada `src/stores/`, dan hooks server cache pada `src/features/*/hooks/`.

## 2. Integritas HTTP, Keamanan & Aksesibilitas

- Seluruh komunikasi HTTP menuju backend API memakai prefix `/api/v1` melalui `apiClient` (`src/api/client.ts`) dengan injeksi `Authorization` Bearer token dan `X-Idempotency-Key` UUIDv4 untuk permintaan `POST`.
- Pengiriman `FormData` menghapus header `Content-Type` agar peramban menyetel boundary `multipart/form-data` secara otomatis; respon `401` di luar `/auth/login` atau `403` dengan `errors.account` membersihkan sesi lokal (`clearAuth()`).
- Komponen antarmuka wajib memakai token semantik Tailwind CSS v4 (`src/index.css`), mematuhi rasio kontras WCAG 2.1 AA, mendukung `prefers-reduced-motion`, menyediakan focus trap pada modal/drawer, serta mendukung navigasi keyboard penuh termasuk papan kanban (`KeyboardSensor`).
- Teks antarmuka pengguna ditulis dalam Bahasa Indonesia yang alami tanpa membocorkan nama kerangka kerja internal backend maupun pola bahasa artifisial.

## 3. Dokumentasi & Verifikasi Kualitas

- Berkas dokumentasi aktif proyek meliputi `PRD.md`, `README.md`, `DEV_LOG.md`, `docs/adr/adr-xxx-<slug>.md`, `docs/KNOWN_ISSUES.md`, `docs/GLOSSARY.md`, `docs/MODULE_BOUNDARY_MAP.md`, `docs/STATE_MANAGEMENT_MAP.md`, dan `docs/registry/COMPONENT_TOKENS.md`.
- Jalankan pemeriksaan format (`npm run format`) hanya setelah seluruh modifikasi berkas selesai, lalu pastikan seluruh gerbang kualitas lokal lulus sebelum penyerahan perubahan:

```bash
npm run check
```

```bash
npm run build
```

```bash
npm audit
```

```bash
sh -n .githooks/*
```
