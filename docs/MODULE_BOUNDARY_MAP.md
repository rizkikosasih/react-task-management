# Module Boundary Map

Pemetaan batasan modul, navigasi rute, dan proteksi otorisasi pada frontend SPA.

---

## 1. Peta Rute & Proteksi Akses

| Jalur Rute | Komponen Halaman | Tingkat Akses | Deskripsi |
| :--- | :--- | :--- | :--- |
| `/` | `src/routes/index.tsx` | Publik | Beranda pengenalan dan ringkasan alur kerja aplikasi |
| `/login` | `src/routes/login.tsx` | Publik (Tamu) | Form autentikasi lokal, tautan OAuth, dan penangan pesan `error` |
| `/register` | `src/routes/register.tsx` | Publik (Tamu) | Registrasi akun baru dengan aturan kata sandi backend |
| `/oauth/callback` | `src/routes/oauth/callback.tsx` | Publik (Callback) | Penukar token callback OAuth dengan hidrasi `GET /auth/me` |
| `/dashboard` | `src/routes/dashboard.tsx` | Terotentikasi | Ringkasan metrik proyek dan tugas aktif |
| `/projects` | `src/routes/projects/index.tsx` | Terotentikasi | Katalog proyek pengguna dengan pencarian dan paginasi |
| `/projects/$projectId` | `src/routes/projects/$projectId.tsx` | Terotentikasi | Papan kanban tugas aksesibel, detail modal, dan komentar |
| `/admin/users` | `src/routes/admin/users.tsx` | Terotentikasi + Admin (`RBAC`) | Pengelolaan daftar pengguna, peran, dan status aktif dengan guard hidrasi serta tampilan `403` untuk non-admin |

---

## 2. Batasan Modul (`src/features/` & Lapisan Pendukung)

- `features/auth/`: Formulir masuk/registrasi, `AccountProfileModal` (tab `ProfileInfoForm`, `PasswordManagementForm`, `OAuthLinkingSection`), skema validasi `authSchemas.ts`, `useAuthMutations`, dan `useSessionHydration`.
- `features/admin-users/`: Filter pencarian/peran/status (`AdminUserFilters`), tabel responsif + kartu seluler (`AdminUserTable`), dialog konfirmasi (`ConfirmUserActionModal`), dan hook `useAdminUsers`.
- `features/notifications/`: Dropdown notifikasi in-app (`NotificationDropdown`) dan hook *cursor pagination* (`useNotifications`).
- `features/projects/`: Kartu proyek, modal formulir pembuatan/pengubahan proyek, skeleton loader, dan hook `useProjects`.
- `features/tasks/`: Papan kanban (`KanbanBoard`, `KanbanColumn`), kartu tugas aksesibel (`TaskCard`), modal detail dan form (`TaskDetailModal`, `TaskModal`), serta mutasi optimistik `useTaskStatusMutation`.
- `features/comments/`: Daftar komentar dan formulir komentar terikat tugas.
- `components/layout/`: Dekomposisi kerangka navigasi utama (`NavbarHeader`, `MobileNavDrawer`) dari `src/routes/__root.tsx`.
- `hooks/` & `utils/`: Hook utilitas lintas UI (`useFocusTrap`) dan normalisasi galat amplop API (`apiError.ts`).
