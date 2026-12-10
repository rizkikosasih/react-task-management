# Developer Activity Log (DEV_LOG)

Bulan Berjalan: Desember 2026
Format: Tanggal - Pengembang - Ringkasan Aktivitas Teknis

---

## 2026-12-10

### Integrasi API v1, Modul Pengguna, Profil, Notifikasi & Aksesibilitas

- **Identitas Paket, Hooks, CI & Aturan Repositori:** Menyelaraskan nama paket menjadi `react-task-management` pada `package.json` dan `package-lock.json`, menetapkan `engines.node >= 22.19.0`, menambahkan skrip `setup:hooks`, `.gitattributes`, `.githooks/pre-commit`, pembaruan `.githooks/{post-merge,post-rewrite,sync-local.sh}` berbasis `git rev-parse --show-toplevel`, alur CI `.github/workflows/frontend-ci.yml`, serta `.agents/AGENTS.md`.
- **Penyelarasan `/api/v1` & Hidrasi Sesi:** Menyesuaikan `VITE_API_BASE_URL` menjadi `http://localhost:8101/api/v1` pada `.env.example`, membuang header `Content-Type` pada payload `FormData`, menangani `401` di luar `/auth/login` serta `403` akun nonaktif (`errors.account`), menambahkan `src/utils/apiError.ts`, memperluas `src/types/{api,auth}.ts`, menambahkan `src/features/auth/hooks/useSessionHydration.ts`, dan memperbaiki `src/routes/oauth/callback.tsx` serta pesan `account_deactivated` pada `src/routes/login.tsx`.
- **Modul Profil & Kata Sandi:** Memperluas `src/api/endpoints/auth.ts` dan `useAuthMutations.ts` untuk `PUT`/`POST` `/auth/profile` dan `PUT /auth/password`, serta memecah `AccountProfileModal.tsx` ke tiga tab aksesibel (`ProfileInfoForm.tsx`, `PasswordManagementForm.tsx` berbasis `has_local_password` *fail-closed*, dan `OAuthLinkingSection.tsx`).
- **Modul Pengelolaan Pengguna Admin (`/admin/users`):** Membangun `src/api/endpoints/adminUsers.ts`, `useAdminUsers.ts`, `AdminUserFilters.tsx`, `AdminUserTable.tsx` (tabel desktop dan kartu seluler dengan pembatasan aksi akun sendiri), `ConfirmUserActionModal.tsx`, serta `src/routes/admin/users.tsx` lengkap dengan proteksi hidrasi sesi dan halaman `403`.
- **Notifikasi In-App & Dekomposisi Header:** Membangun `src/api/endpoints/notifications.ts`, `useNotifications.ts` (`useInfiniteQuery` berbasis `next_cursor`), `NotificationDropdown.tsx` (lencana hingga `99+`, filter `Semua`/`Belum Dibaca`, tandai terbaca satuan/massal, navigasi internal ke proyek), serta memecah `NavbarHeader.tsx` dan `MobileNavDrawer.tsx` dari `src/routes/__root.tsx`.
- **Aksesibilitas Keyboard, Token Semantik & Copywriting:** Menerapkan `useFocusTrap.ts` dan `useId()` pada `Modal.tsx` dan `MobileNavDrawer.tsx`, menambahkan `KeyboardSensor` dan pengumuman Bahasa Indonesia pada `KanbanBoard.tsx`, aktivasi keyboard pada `TaskCard.tsx`, penguncian tombol status terminal pada `TaskDetailModal.tsx`, migrasi token semantik pada `TaskModal.tsx` dan `ProjectModal.tsx`, `@media (prefers-reduced-motion: reduce)` di `src/index.css`, serta penyelarasan copywriting antarmuka pada `src/routes/index.tsx`.
- **Pengujian & Dokumentasi:** Memperbarui mock MSW pada `src/test/mocks/handlers.ts` ke `/api/v1/*`, memperluas rangkaian pengujian Vitest (`AuthForms.test.tsx`, `-login.test.ts`, `AccountProfileModal.test.tsx`, `AdminUsers.test.tsx`, `NotificationDropdown.test.tsx`, `Modal.test.tsx`, `KanbanBoard.test.tsx`, `TaskCard.test.tsx`, `client.test.ts`), mengarsipkan log November 2026, serta menyusun ADR `001` sampai `003`, `KNOWN_ISSUES.md`, `GLOSSARY.md`, dan pembaruan dokumen arsitektur frontend.
