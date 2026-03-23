import { createServerSupabaseClient } from '@/lib/supabaseServer'
import Link from 'next/link'

export default async function GuruDashboard() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: userData } = await supabase.from('users').select('*').eq('id', user!.id).single()

  const { data: myAssignments } = await supabase
    .from('teacher_assignments')
    .select(`*, classes(*), subjects(*)`)
    .eq('teacher_id', user!.id)
    .order('created_at')

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Halo, {userData?.name ?? 'Guru'} 👋</h1>
      <p className="text-gray-500 mb-6 text-sm">Berikut kelas dan mata pelajaran yang Anda ampu</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        {myAssignments && myAssignments.length > 0 ? (
          myAssignments.map(a => (
            <div key={a.id} className="bg-white rounded-lg shadow-md p-5 border-l-4 border-blue-500">
              <div className="text-sm text-blue-600 font-semibold">{a.classes?.name}</div>
              <div className="text-lg font-bold text-gray-800 mt-1">{a.subjects?.name}</div>
            </div>
          ))
        ) : (
          <div className="col-span-2 text-center text-gray-400 py-10 bg-white rounded-lg shadow-md">
            Belum ada assignment. Hubungi admin.
          </div>
        )}
      </div>

      <div className="flex gap-3">
        <Link href="/guru/tambah-pr" className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-sm">
          + Tambah PR
        </Link>
        <Link href="/guru/pr" className="bg-white text-blue-600 border border-blue-600 px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-50 transition-colors text-sm">
          Lihat Semua PR
        </Link>
      </div>
    </div>
  )
}
