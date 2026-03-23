import { createServerSupabaseClient } from '@/lib/supabaseServer'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/app/components/Navbar'
import AssignmentCard from '@/app/components/AssignmentCard'
import { Assignment, Exam, ExamType } from '@/lib/types'

interface Props {
  params: Promise<{ id: string }>
  searchParams: Promise<{ filter?: string; tab?: string }>
}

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

export default async function KelasPage({ params, searchParams }: Props) {
  const { id } = await params
  const { filter, tab } = await searchParams
  const supabase = await createServerSupabaseClient()

  const { data: cls } = await supabase.from('classes').select('*').eq('id', id).single()
  if (!cls) notFound()

  // Wali kelas
  const { data: homeroom } = await supabase
    .from('homeroom_teachers')
    .select('*, users(*)')
    .eq('class_id', id)
    .single()

  const activeTab = tab === 'ulangan' ? 'ulangan' : 'pr'

  // --- PR ---
  let prQuery = supabase
    .from('assignments')
    .select(`*, teacher_assignments(*, subjects(*), classes(*), users(*))`)
    .eq('teacher_assignments.class_id', id)
    .order('due_date', { ascending: true })

  const today = new Date().toISOString().split('T')[0]
  if (filter === 'today') {
    prQuery = prQuery.eq('due_date', today)
  } else if (filter === 'week') {
    const weekEnd = new Date()
    weekEnd.setDate(weekEnd.getDate() + 7)
    prQuery = prQuery.lte('due_date', weekEnd.toISOString().split('T')[0]).gte('due_date', today)
  }

  const { data: assignments } = await prQuery
  const filteredPR = (assignments ?? []).filter((a: Assignment) => a.teacher_assignments !== null)

  // --- Ulangan ---
  const { data: exams } = await supabase
    .from('exams')
    .select(`*, teacher_assignments(*, subjects(*), classes(*))`)
    .eq('teacher_assignments.class_id', id)
    .order('exam_date', { ascending: true })

  const filteredExams = (exams ?? []).filter((e: Exam) => e.teacher_assignments !== null)

  // filter ulangan by type
  const examTypeFilter = (filter as ExamType | undefined)
  const displayedExams = examTypeFilter && ['harian', 'tengah_semester', 'semester'].includes(examTypeFilter)
    ? filteredExams.filter((e: Exam) => e.exam_type === examTypeFilter)
    : filteredExams

  return (
    <div className="min-h-screen bg-blue-50">
      <Navbar role="public" />

      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/" className="text-blue-600 hover:underline text-sm">← Kembali</Link>
          <h1 className="text-2xl font-bold text-gray-800">🏫 {cls.name}</h1>
        </div>

        {/* Info wali kelas */}
        {homeroom?.users && (
          <div className="bg-white rounded-lg shadow-sm border border-blue-100 px-4 py-3 mb-5 flex items-center gap-3">
            <span className="text-2xl">👨‍🏫</span>
            <div>
              <p className="text-xs text-gray-400">Wali Kelas</p>
              <p className="font-semibold text-gray-700">{homeroom.users.name}</p>
            </div>
          </div>
        )}

        {/* Tab PR / Ulangan */}
        <div className="flex gap-2 mb-5 border-b border-gray-200">
          <Link href={`/kelas/${id}`}
            className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${activeTab === 'pr' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-blue-500'}`}>
            📚 PR
          </Link>
          <Link href={`/kelas/${id}?tab=ulangan`}
            className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${activeTab === 'ulangan' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-blue-500'}`}>
            📅 Jadwal Ulangan
          </Link>
        </div>

        {activeTab === 'pr' && (
          <>
            {/* Filter PR */}
            <div className="flex gap-2 mb-6 flex-wrap">
              <Link href={`/kelas/${id}`} className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${!filter ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'}`}>
                Semua
              </Link>
              <Link href={`/kelas/${id}?filter=today`} className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${filter === 'today' ? 'bg-yellow-400 text-yellow-900 border-yellow-400' : 'bg-white text-gray-600 border-gray-300 hover:border-yellow-400'}`}>
                ⚡ Hari Ini
              </Link>
              <Link href={`/kelas/${id}?filter=week`} className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${filter === 'week' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'}`}>
                📅 Minggu Ini
              </Link>
            </div>

            {filteredPR.length > 0 ? (
              <div className="space-y-4">
                {filteredPR.map((a: Assignment) => (
                  <AssignmentCard key={a.id} assignment={a} />
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-400 py-16">
                <div className="text-5xl mb-3">📭</div>
                <p>Belum ada PR untuk kelas ini</p>
              </div>
            )}
          </>
        )}

        {activeTab === 'ulangan' && (
          <>
            {/* Filter Ulangan by type */}
            <div className="flex gap-2 mb-6 flex-wrap">
              <Link href={`/kelas/${id}?tab=ulangan`} className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${!filter || !['harian','tengah_semester','semester'].includes(filter) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'}`}>
                Semua
              </Link>
              <Link href={`/kelas/${id}?tab=ulangan&filter=harian`} className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${filter === 'harian' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'}`}>
                📝 Harian
              </Link>
              <Link href={`/kelas/${id}?tab=ulangan&filter=tengah_semester`} className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${filter === 'tengah_semester' ? 'bg-purple-600 text-white border-purple-600' : 'bg-white text-gray-600 border-gray-300 hover:border-purple-400'}`}>
                📋 UTS
              </Link>
              <Link href={`/kelas/${id}?tab=ulangan&filter=semester`} className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${filter === 'semester' ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-600 border-gray-300 hover:border-green-400'}`}>
                📜 UAS
              </Link>
            </div>

            {displayedExams.length > 0 ? (
              <div className="space-y-4">
                {displayedExams.map((e: Exam) => {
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
                        </div>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${today ? 'bg-yellow-400 text-yellow-900' : 'bg-blue-100 text-blue-700'}`}>
                          {today ? '⚡ Hari Ini' : new Date(e.exam_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                      <h3 className="font-bold text-gray-800 mt-2">{e.title}</h3>
                      {e.description && <p className="text-sm text-gray-600 mt-1">{e.description}</p>}
                      <p className="text-xs text-gray-400 mt-2">
                        {new Date(e.exam_date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center text-gray-400 py-16">
                <div className="text-5xl mb-3">📭</div>
                <p>Belum ada jadwal ulangan untuk kelas ini</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
