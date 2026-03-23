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

      {/* Hero */}
      <div className="bg-blue-700 text-white py-12 px-4 text-center">
        <h1 className="text-3xl font-bold mb-2">📚 PR-Ulangan KHU</h1>
        <p className="text-blue-200 text-lg">Pantau dan akses informasi PR dan Ulangan Ananda dengan mudah</p>
      </div>

      {/* Pilih Kelas */}
      <div className="max-w-3xl mx-auto px-4 py-10">
        <h2 className="text-xl font-bold text-gray-700 mb-6 text-center">Pilih Kelas untuk Melihat PR</h2>

        {classes && classes.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {(classes as Class[]).map((cls) => (
              <Link
                key={cls.id}
                href={`/kelas/${cls.id}`}
                className="bg-white rounded-lg shadow-md p-5 text-center hover:bg-blue-600 hover:text-white transition-colors group border border-blue-100"
              >
                <div className="text-3xl mb-2">🏫</div>
                <div className="font-semibold text-gray-700 group-hover:text-white">{cls.name}</div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-400 py-10">
            <div className="text-5xl mb-3">📭</div>
            <p>Belum ada kelas tersedia</p>
          </div>
        )}
      </div>

      {/* Info Cards */}
      <div className="max-w-3xl mx-auto px-4 pb-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-md p-5 text-center border-t-4 border-blue-500">
          <div className="text-2xl mb-2">📋</div>
          <h3 className="font-bold text-gray-700">Informasi PR dan Ulangan Lengkap</h3>
          <p className="text-sm text-gray-500 mt-1">Lihat semua PR dan Ulangan dengan detail mata pelajaran dan deadline</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-5 text-center border-t-4 border-green-500">
          <div className="text-2xl mb-2">👩‍🏫</div>
          <h3 className="font-bold text-gray-700">Panel Guru</h3>
          <p className="text-sm text-gray-500 mt-1">Guru dapat mengelola PR dan Ulangan dengan mudah dan cepat</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-5 text-center border-t-4 border-purple-500">
          <div className="text-2xl mb-2">👨‍💼</div>
          <h3 className="font-bold text-gray-700">Manajemen Admin</h3>
          <p className="text-sm text-gray-500 mt-1">Admin dapat mengelola data guru dengan efisien</p>
        </div>
      </div>

      {/* Footer links */}
      <div className="text-center pb-6 text-sm text-gray-400">
        &copy; PR-Ulangan KHU
      </div>
    </div>
  )
}
