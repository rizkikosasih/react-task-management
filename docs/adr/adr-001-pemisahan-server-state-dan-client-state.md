# ADR-001: Pemisahan Server State dan Client State Berbasis TanStack Query dan Zustand

- **Tanggal**: 2026-11-04
- **Status**: Diterima

## Konteks

Aplikasi frontend SPA berinteraksi dengan data remote yang memiliki aturan konkurensi, paginasi halaman, paginasi cursor, dan invalidasi lintas modul (proyek, tugas kanban, komentar, daftar pengguna admin, serta notifikasi in-app), sekaligus perlu mempertahankan status sesi autentikasi, preferensi tema peramban, dan antrean pesan toast lokal. Menggabungkan seluruh data tersebut ke dalam satu store global memicu sinkronisasi manual yang rawan kedaluwarsa.

## Alternatif

1. **Penyimpanan Tunggal di Zustand atau Redux:** Seluruh data API disimpan manual di store klien, namun memerlukan logika deduplikasi permintaan, penjadwalan cache, serta mekanisme rollback manual pada setiap mutasi.
2. **Pengambilan Data Lokal per Komponen via `useEffect`:** Menghindari store global, tetapi menghilangkan berbagi cache antar halaman dan memicu permintaan jaringan berulang saat berpindah rute.
3. **Pemisahan Tanggung Jawab Antara TanStack Query v5 dan Zustand:** Menempatkan seluruh server state (proyek, tugas, komentar, admin users, notifikasi) pada TanStack Query v5 dengan key terstruktur dan mutasi optimistik/invalidasi, sementara client state (token sesi, status hidrasi, preferensi tema, toast UI) dikelola oleh Zustand.

## Keputusan

Mengadopsi alternatif ketiga: memisahkan server cache ke dalam custom hooks di `src/features/*/hooks/` berbasis TanStack Query v5 (`useQuery`, `useInfiniteQuery`, `useMutation`) dan membatasi Zustand pada `src/stores/` (`authStore.ts`, `themeStore.ts`, `toastStore.ts`).

## Konsekuensi

- Positif: Mutasi status kanban dapat melakukan pembaruan optimistik dan rollback deterministik saat backend mengembalikan HTTP `409` atau `422`; daftar notifikasi mendukung *keyset cursor pagination* via `useInfiniteQuery` tanpa duplikasi halaman.
- Batasan: Pengembang wajib menjaga konsistensi kunci kueri (`['projects']`, `['tasks']`, `['comments']`, `['admin-users']`, `['notifications']`) agar invalidasi cache pasca-mutasi tetap akurat.

## Status Implementasi

Tuntas diterapkan pada `src/main.tsx`, `src/stores/`, dan seluruh hook fitur di `src/features/*/hooks/`.
