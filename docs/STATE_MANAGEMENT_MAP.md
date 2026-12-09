# State Management Map

Pemetaan arsitektur state klien, server cache, dan aliran mutasi data pada frontend SPA.

---

## 1. Pembagian Tanggung Jawab State

```text
+--------------------------------------------------------+
|                   STATE MANAGEMENT                     |
|                                                        |
|  +--------------------------+  +--------------------+  |
|  |   SERVER STATE           |  |   CLIENT STATE     |  |
|  |   (TanStack Query v5)    |  |   (Zustand)        |  |
|  |                          |  |                    |  |
|  |   - Proyek & Daftar      |  |   - Token & User   |  |
|  |   - Tugas Kanban         |  |   - Status Hidrasi |  |
|  |   - Thread Komentar      |  |   - Tema UI        |  |
|  |   - Pengguna Admin       |  |   - Toast Feedback |  |
|  |   - Notifikasi Cursor    |  |                    |  |
|  +-------------+------------+  +---------+----------+  |
|                |                         |             |
|                v                         v             |
|  +--------------------------------------------------+  |
|  |             KOMPONEN TAMPILAN REACT              |  |
|  +--------------------------------------------------+  |
+--------------------------------------------------------+
```

---

## 2. Server State (TanStack Query v5)

### Hierarki Kunci Kueri (Query Keys)

- Proyek: `['projects', params]`, `['projects', projectId]`
- Tugas: `['tasks', params]`, `['tasks', taskId]`
- Komentar: `['comments', taskId]`
- Pengguna Admin: `['admin-users', params]`
- Notifikasi In-App: `['notifications', { unreadOnly }]` (`useInfiniteQuery` memakai `meta.next_cursor` & `meta.has_next_page`)

### Strategi Mutasi & Invalidasi

- **Pembuatan Proyek/Tugas:** Interceptor `apiClient` menyematkan header `X-Idempotency-Key` pada metode `POST`. Saat sukses, memicu `queryClient.invalidateQueries` untuk kunci domain terkait.
- **Transisi Status Tugas (Kanban):**
  1. `onMutate`: Memperbarui cache visual secara lokal untuk respons interaksi instan.
  2. `onError`: Jika server menolak (HTTP `409` atau `422`), kembalikan (*rollback*) cache ke snapshot sebelumnya.
  3. `onSettled`: Sinkronisasi ulang dengan `queryClient.invalidateQueries`.
- **Profil, Pengguna Admin & Notifikasi:** Mutasi profil memperbarui `useAuthStore` dan menginvalidasi `['me']` serta `['admin-users']`; mutasi peran/status menginvalidasi `['admin-users']`; penandaan notifikasi terbaca menginvalidasi `['notifications']`.

---

## 3. Client State (Zustand) & Hidrasi Sesi

### `useAuthStore`
- `user`: Profil pengguna aktif (`id`, `name`, `email`, `avatar_url`, `is_active`, `is_oauth_user`, `has_local_password`, `roles`, `last_login_at`, `deactivated_at`, `created_at`).
- `token`: Bearer token string tersimpan pada `localStorage`.
- `isHydrated`: Penanda kesiapan sesi agar guard rute admin menunggu hasil `useSessionHydration()` sebelum mengevaluasi akses `403`.
- `setAuth(user, token)`, `setToken(token)`, `setUser(user)`, `setHydrated(hydrated)`, `clearAuth()`, dan `isAdmin()`.
- Pembersihan otomatis oleh interceptor respon `apiClient` pada HTTP `401` di luar `/auth/login` atau HTTP `403` dengan `errors.account`.

### `useThemeStore`
- `theme`: Preferensi mode (`light`, `dark`, atau `system`).
- `resolvedTheme`: Nilai hasil evaluasi sistem (`light` atau `dark`).
- `setTheme(theme)` dan `initializeThemeWatcher()` untuk sinkronisasi media query serta `StorageEvent` lintas tab.

### `useToastStore`
- `toast`: Pesan umpan balik global aktif (`success` / `error`) dengan durasi timer otomatis (termasuk penanganan `Retry-After` pada HTTP `429`).
- `showToast(options)` dan `hideToast()`.
