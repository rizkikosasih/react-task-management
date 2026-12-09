# ADR-002: Arsitektur Aksesibilitas Keyboard, Focus Trap, dan Token Semantik UI

- **Tanggal**: 2026-12-10
- **Status**: Diterima

## Konteks

Antarmuka manajemen tugas menyediakan papan kanban interaktif, dialog modal berlapis, dan navigasi seluler untuk pengguna dengan beragam perangkat input maupun preferensi tema terang/gelap. Implementasi awal hanya mengandalkan sensor pointer pada kanban, belum memiliki jebakan fokus (*focus trap*) serta pemulihan fokus pada modal dan drawer, serta masih memuat kelas warna statis pada formulir modal tertentu.

## Alternatif

1. **Memakai Kelas Warna Utilitas Statis & Sensor Pointer Saja:** Memerlukan sedikit kode awal, namun merusak keterbacaan mode gelap, melanggar standar kontras WCAG 2.1 AA, dan menutup akses pengguna keyboard maupun pembaca layar.
2. **Token Semantik Tailwind CSS v4 + Shared Focus Trap + KeyboardSensor Kanban:** Memetakan seluruh warna ke CSS custom properties semantik pada `src/index.css` dengan aturan `prefers-reduced-motion`, memusatkan pengelolaan fokus dialog pada hook `useFocusTrap`, serta menambahkan `KeyboardSensor` dengan pengumuman berbahasa Indonesia pada `KanbanBoard`.

## Keputusan

Mengadopsi alternatif kedua. Seluruh komponen antarmuka wajib memakai token semantik (`bg-surface`, `text-foreground`, `border-border`, `text-foreground-muted`, `bg-primary`), `Modal.tsx` dan `MobileNavDrawer.tsx` menggunakan `useId()` serta `useFocusTrap.ts`, dan `KanbanBoard.tsx` bersama `TaskCard.tsx` mendukung penuh pengoperasian keyboard (`Enter`, `Space`, dan tombol panah) disertai atribut ARIA eksplisit.

## Konsekuensi

- Positif: Kontras teks memenuhi WCAG 2.1 AA pada mode terang maupun gelap, navigasi keyboard dapat mengoperasikan dialog dan papan kanban tanpa terjebak di latar belakang, dan pengguna dengan sensitivitas gerak terlindungi oleh `prefers-reduced-motion`.
- Batasan: Komponen modal dan drawer baru wajib terhubung ke `useFocusTrap` dan elemen pemicu fokus agar konsistensi navigasi keyboard tetap terjaga.

## Status Implementasi

Tuntas diterapkan pada `src/index.css`, `src/hooks/useFocusTrap.ts`, `src/components/ui/Modal.tsx`, `src/components/layout/MobileNavDrawer.tsx`, `src/features/tasks/components/`, `src/features/projects/components/`, dan `src/features/comments/components/`.
