# Component Tokens Registry

Standarisasi token desain visual, palet warna semantik, tipografi, fokus keyboard, dan kontras aksesibilitas antarmuka SPA.

---

## 1. Palet Warna Semantik & Desain Token (Tailwind CSS v4)

Pemetaan token semantik pada `@theme` berbasis CSS Custom Properties (`:root` dan `.dark`):

| Token Semantik | Variabel CSS | Nilai Light Mode | Nilai Dark Mode | Rasio Kontras / Peran |
| :--- | :--- | :--- | :--- | :--- |
| `background` | `--color-background` | `#f8fafc` | `#090d16` | Latar utama dokumen |
| `surface` | `--color-surface` | `#ffffff` | `#0f172a` | Kontainer kartu, tabel, dropdown, dan modal |
| `surface-subtle` | `--color-surface-subtle` | `#f1f5f9` | `#1e293b` | Elemen subtle, header tabel, dan avatar fallback |
| `foreground` | `--color-foreground` | `#0f172a` | `#f8fafc` | **18.7:1** (Light), **16.9:1** (Dark) |
| `foreground-muted` | `--color-foreground-muted` | `#475569` | `#94a3b8` | **7.0:1** (Light), **5.8:1** (Dark) |
| `border` | `--color-border` | `#cbd5e1` | `#334155` | Garis pembatas kontainer dan input |
| `border-subtle` | `--color-border-subtle` | `#e2e8f0` | `#1e293b` | Garis pembatas sekunder |
| `primary` | `--color-primary` | `#4f46e5` | `#4f46e5` | **6.36:1** (teks putih tombol & lencana notifikasi) |
| `primary-hover` | `--color-primary-hover` | `#4338ca` | `#6366f1` | Status hover interaktif |
| `primary-foreground` | `--color-primary-foreground` | `#ffffff` | `#ffffff` | Teks tombol primer |
| `primary-accent` | `--color-primary-accent` | `#4f46e5` | `#818cf8` | **5.23:1** (teks aksen di latar gelap) |
| `secondary` | `--color-secondary` | `#ffffff` | `#1e293b` | Tombol dan kontrol sekunder |
| `secondary-hover` | `--color-secondary-hover` | `#f8fafc` | `#334155` | Hover tombol sekunder |
| `secondary-foreground` | `--color-secondary-foreground` | `#0f172a` | `#f8fafc` | Teks tombol sekunder |

---

## 2. Varian Lencana Status (`Badge`)

- `todo`, `default`: `bg-surface-subtle text-foreground-muted border-border`
- `in_progress`: `bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20`
- `done`: `bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20`
- `admin`: `bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20`
- `member`: `bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20`
- `active`: `bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20`
- `inactive`: `bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20`

---

## 3. Tipografi, Fokus Keyboard & Gerak Terkurangi

- **Keluarga Font:** Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif.
- **Judul Halaman (H1):** `text-2xl` hingga `text-3xl font-bold tracking-tight text-foreground`
- **Judul Bagian (H2):** `text-xl font-semibold text-foreground`
- **Judul Kartu (H3):** `text-base font-semibold text-foreground`
- **Teks Tubuh (Body):** `text-sm text-foreground-muted leading-relaxed`
- **Teks Keterangan (Caption):** `text-xs text-foreground-muted font-medium`
- **Indikator Fokus Keyboard:** Elemen interaktif (tombol ikon, kartu kanban, drag handle, tab, tautan navigasi) menggunakan `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`.
- **Dialog & Drawer Aksesibel:** `Modal.tsx` dan `MobileNavDrawer.tsx` mengikat judul lewat `useId()` pada `aria-labelledby` serta mengunci siklus fokus `Tab`/`Shift+Tab` lewat `useFocusTrap`.
- **Pengurangan Gerak:** Aturan `@media (prefers-reduced-motion: reduce)` pada `src/index.css` meminimalkan durasi transisi dan animasi bagi pengguna dengan sensitivitas gerak.
