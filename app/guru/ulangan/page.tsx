import { createServerSupabaseClient } from '@/lib/supabaseServer'
import Link from 'next/link'
import { Exam, ExamType } from '@/lib/types'

const TYPE_LABEL: Record<ExamType, string> = {
  harian: '📝 Harian',
  tengah_semester: '📋 UTS',
  semester: '📜 UAS',
}

const TYPE_COLOR: Record<ExamType, string> = {
  harian: 'bg-blue-100 text-blue-700',
  tengah_semester: 'bg-purple-100 text-purple-700',
  semester: 'bg-green-100 text-green-700',
}

function isToday(dateStr: string) {
  const today = new Date()
  const d = new Date(dateStr)
  return d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate()
}

export default async function GuruUlanganPage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: exams } = await supabase
    .from('exams')
    .select(`*, teacher_assignments(*, classes(*), subjects(*))`)
    .eq('teacher_assignments.teacher_id', user!.id)
    .order('exam_date', { ascending: true })

  const filtered = (exams ?? []).filter((e: Exam) => e.teacher_assignments !== null)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">📅 Jadwal Ulangan</h1>
        <Link href="/guru/tambah-ulangan" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700">
          + Tambah
        </Link>
      </div>

      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((e: Exam) => {
            const today = isToday(e.exam_date)
            return (
              <div key={e.id} className={`rounded-lg shadow-md p-4 border-l-4 ${today ? 'bg-yellow-50 border-yellow-400' : 'bg-white border-blue-400'}`}>
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div className="flex gap-2 flex-wrap">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${TYPE_COLOR[e.exam_type]}`}>
                      {TYPE_LABEL[e.exam_type]}
                    </span>
                    <span className="text-xs font-semibold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
                      {e.teacher_assignments?.subjects?.name}
                    </span>
                    <span className="text-xs font-semibold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
                      {e.teacher_assignments?.classes?.name}
                    </span>
                  </div>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${today ? 'bg-yellow-400 text-yellow-900' : 'bg-blue-100 text-blue-700'}`}>
                    {today ? '⚡ Hari Ini' : new Date(e.exam_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
                <h3 className="font-bold text-gray-800 mt-2">{e.title}</h3>
                {e.description && <p className="text-sm text-gray-600 mt-1">{e.description}</p>}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center text-gray-400 py-16 bg-white rounded-lg shadow-md">
          <div className="text-5xl mb-3">📭</div>
          <p>Belum ada jadwal ulangan</p>
        </div>
      )}
    </div>
  )
}
