import { createServerSupabaseClient } from '@/lib/supabaseServer'
import Link from 'next/link'
import AssignmentCard from '@/app/components/AssignmentCard'
import { Assignment } from '@/lib/types'

export default async function GuruPRPage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: assignments } = await supabase
    .from('assignments')
    .select(`
      *,
      teacher_assignments (
        *,
        subjects (*),
        classes (*),
        users (*)
      )
    `)
    .eq('teacher_assignments.teacher_id', user!.id)
    .order('due_date', { ascending: true })

  const filtered = (assignments ?? []).filter((a: Assignment) => a.teacher_assignments !== null)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">📋 Daftar PR Saya</h1>
        <Link href="/guru/tambah-pr" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700">
          + Tambah PR
        </Link>
      </div>

      {filtered.length > 0 ? (
        <div className="space-y-4">
          {filtered.map((a: Assignment) => (
            <AssignmentCard key={a.id} assignment={a} showClass />
          ))}
        </div>
      ) : (
        <div className="text-center text-gray-400 py-16 bg-white rounded-lg shadow-md">
          <div className="text-5xl mb-3">📭</div>
          <p>Belum ada PR yang dibuat</p>
          <Link href="/guru/tambah-pr" className="mt-4 inline-block text-blue-600 hover:underline text-sm">
            Tambah PR pertama
          </Link>
        </div>
      )}
    </div>
  )
}
