import { createServerSupabaseClient } from '@/lib/supabaseServer'
import Link from 'next/link'
import Navbar from './components/Navbar'
import { Class } from '@/lib/types'

export default async function HomePage() {
  const supabase = await createServerSupabaseClient()
  const { data: classes } = await supabase.from('classes').select('*').order('name')

  return (
    <div className="min-h-screen bg-blue-50">
      <Navbar role="public" />

      {/* Hero — compact */}
      <div className="bg-blue-700 text-white py-5 px-4 text-center">
        <h1 className="text-xl font-bold">📚 PR-Ulangan KHU</h1>
        <p className="text-blue-200 text-sm mt-0.5">Pantau PR dan Jadwal Ulangan Ananda</p>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Pilih Kelas</h2>

        {classes && classes.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {(classes as Class[]).map((cls) => (
              <Link
                key={cls.id}
                href={`/kelas/${cls.id}`}
                className="bg-white rounded-lg shadow-sm p-3 text-center hover:bg-blue-600 hover:text-white transition-colors group border border-blue-100"
              >
                <div className="text-2xl mb-1">🏫</div>
                <div className="font-semibold text-gray-700 group-hover:text-white text-sm">{cls.name}</div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-400 py-10">
            <div className="text-4xl mb-2">📭</div>
            <p className="text-sm">Belum ada kelas tersedia</p>
          </div>
        )}

        {/* Info strip */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-white rounded-lg shadow-sm p-4 flex items-center gap-3 border-l-4 border-blue-500">
            <span className="text-2xl">📋</span>
            <div>
              <p className="font-semibold text-gray-700 text-sm">PR & Ulangan Lengkap</p>
              <p className="text-xs text-gray-400">Detail mapel, deadline, dan jadwal</p>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 flex items-center gap-3 border-l-4 border-green-500">
            <span className="text-2xl">👩‍🏫</span>
            <div>
              <p className="font-semibold text-gray-700 text-sm">Panel Guru</p>
              <p className="text-xs text-gray-400">Input PR dan jadwal ulangan</p>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 flex items-center gap-3 border-l-4 border-purple-500">
            <span className="text-2xl">👨‍💼</span>
            <div>
              <p className="font-semibold text-gray-700 text-sm">Manajemen Admin</p>
              <p className="text-xs text-gray-400">Kelola guru, kelas, dan mapel</p>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center pb-4 text-xs text-gray-400">&copy; PR-Ulangan KHU</div>
    </div>
  )
}
