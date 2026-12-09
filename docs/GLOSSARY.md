# Glossary & Kamus Domain Bisnis

Kamus istilah domain bisnis dan teknis pada aplikasi klien frontend agar penamaan tipe, rute, serta antarmuka selaras dengan kontrak backend.

---

## 1. Domain Pengguna, Profil & Keamanan

- **User:** Entitas akun pengguna yang terotentikasi melalui kredensial lokal (email dan kata sandi) atau penyedia pihak ketiga.
- **Admin:** Peran dengan hak penuh untuk mengelola proyek, tugas, serta mengakses halaman pengelolaan pengguna (`/admin/users`).
- **Member:** Peran operasional yang dapat mengakses proyek terkait, mengubah status tugas miliknya, dan berdiskusi pada komentar.
- **RBAC (Role-Based Access Control):** Pembatasan akses rute dan kontrol UI berdasarkan peran global (`admin`, `member`).
- **Session Hydration:** Proses pengambilan profil terbaru dari `GET /api/v1/auth/me` saat token Bearer tersedia di penyimpanan lokal namun objek `user` belum terisi pada store Zustand (`isHydrated`).
- **Akun Murni OAuth (`has_local_password = false`):** Akun yang dibuat melalui penyedia pihak ketiga tanpa kata sandi lokal sehingga form pengaturan kata sandi mengizinkan penyetelan awal tanpa kolom kata sandi saat ini secara *fail-closed*.
- **Deaktivasi Akun (`is_active = false`):** Penonaktifan akses akun oleh Admin tanpa menghapus data proyek atau tugas historis; respon `403` dengan `errors.account` otomatis menghapus sesi lokal klien.

---

## 2. Domain Proyek, Kanban & Notifikasi

- **Project:** Kontainer kerja tingkat atas yang menampung sekumpulan tugas dan memiliki pembuat (`created_by`).
- **Task:** Unit pekerjaan di bawah proyek dengan atribut judul, deskripsi, penerima tugas (`assigned_to`), tenggat waktu (`due_date`), dan status.
- **TaskStatus:** Siklus hidup tugas dengan tiga kondisi kanonikal: `todo` (Perlu Dikerjakan), `in_progress` (Sedang Berjalan), dan `done` (Selesai). Tugas berstatus `done` bersifat terminal dan terkunci dari modifikasi status.
- **Comment:** Catatan diskusi yang terikat pada suatu tugas dan hanya dapat dihapus oleh pembuat komentar tersebut.
- **In-App Notification:** Pemberitahuan penugasan tugas yang diambil dari `GET /api/v1/notifications` menggunakan *keyset cursor pagination* (`next_cursor`) dan dapat ditandai terbaca satu per satu maupun massal.

---

## 3. Terminologi Teknis Frontend

- **Envelope API:** Struktur standar respon JSON backend (`success`, `message`, `data`, `meta`, serta `errors` pada kondisi galat).
- **Idempotency Key:** Header `X-Idempotency-Key` bernilai UUIDv4 yang disisipkan otomatis pada permintaan `POST` guna mencegah duplikasi entitas saat terjadi pengiriman ulang jaringan.
- **Optimistic Mutation:** Pembaruan cache visual papan kanban secara instan sebelum respon server tiba, disertai pemulihan (*rollback*) otomatis apabila server menolak transaksi (`409` atau `422`).
- **Semantic Token:** Variabel desain CSS pada `@theme` (`src/index.css`) yang memisahkan peran warna dari nilai heksadesimal spesifik agar mode terang dan gelap beradaptasi konsisten sesuai WCAG 2.1 AA.
- **Focus Trap:** Mekanisme penguncian fokus keyboard (`Tab` / `Shift+Tab`) di dalam dialog modal atau drawer aktif serta pemulihan fokus ke tombol pemicu saat ditutup.
