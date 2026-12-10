import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, Bell, Layers, ShieldCheck } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/')({
  component: HomeComponent,
})

function HomeComponent() {
  const { token } = useAuthStore()

  return (
    <div className="space-y-12 py-6">
      <section className="text-center space-y-4 max-w-3xl mx-auto">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground">
          Kelola proyek dan tugas tim dalam satu ruang kerja
        </h1>
        <p className="text-lg text-foreground-muted leading-relaxed">
          Catat daftar proyek, pantau progres pekerjaan di papan kanban, dan ikuti diskusi tugas
          secara terstruktur bersama anggota tim Anda.
        </p>
        <div className="pt-4 flex items-center justify-center gap-4">
          <Link
            to={token ? '/projects' : '/login'}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary-hover transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <span>{token ? 'Buka Katalog Proyek' : 'Mulai Sekarang'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
        <div className="bg-surface p-6 rounded-xl border border-border shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary-accent border border-border">
            <Layers className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="font-semibold text-foreground text-lg">Papan Kanban Interaktif</h2>
          <p className="text-sm text-foreground-muted">
            Pindahkan tugas dari status perlu dikerjakan hingga selesai melalui seret-lepas,
            navigasi keyboard, atau pilihan status pada rincian tugas.
          </p>
        </div>

        <div className="bg-surface p-6 rounded-xl border border-border shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
            <Bell className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="font-semibold text-foreground text-lg">Notifikasi Penugasan Langsung</h2>
          <p className="text-sm text-foreground-muted">
            Setiap anggota menerima pemberitahuan di dalam aplikasi saat ditunjuk mengerjakan tugas
            baru agar tindak lanjut berjalan tepat waktu.
          </p>
        </div>

        <div className="bg-surface p-6 rounded-xl border border-border shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-700 dark:text-amber-400 border border-amber-500/20">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="font-semibold text-foreground text-lg">Kontrol Akses & Keamanan Akun</h2>
          <p className="text-sm text-foreground-muted">
            Peran admin dan anggota dipisahkan secara jelas, dilengkapi pengaturan profil, kata
            sandi, serta penautan akun pihak ketiga.
          </p>
        </div>
      </section>
    </div>
  )
}
