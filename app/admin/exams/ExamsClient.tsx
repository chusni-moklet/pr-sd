'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabaseClient'
import { Exam, ExamType, TeacherAssignment } from '@/lib/types'
import { useRouter } from 'next/navigation'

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

const EXAM_TYPES: { value: ExamType; label: string }[] = [
  { value: 'harian', label: '📝 Ulangan Harian' },
  { value: 'tengah_semester', label: '📋 Ulangan Tengah Semester (UTS)' },
  { value: 'semester', label: '📜 Ulangan Akhir Semester (UAS)' },
]

interface Props {
  exams: Exam[]
  teacherAssignments: TeacherAssignment[]
}

export default function ExamsClient({ exams: initial, teacherAssignments }: Props) {
  const [exams, setExams] = useState(initial)
  const [assignmentId, setAssignmentId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [examDate, setExamDate] = useState('')
  const [examType, setExamType] = useState<ExamType>('harian')
  const [filterType, setFilterType] = useState<ExamType | 'semua'>('semua')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!assignmentId || !title || !examDate) return
    setLoading(true)
    await supabase.from('exams').insert({
      teacher_assignment_id: assignmentId,
      title: title.trim(),
      description: description.trim(),
      exam_date: examDate,
      exam_type: examType,
    })
    setTitle(''); setDescription(''); setExamDate(''); setAssignmentId('')
    setLoading(false)
    router.refresh()
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus jadwal ulangan ini?')) return
    await supabase.from('exams').delete().eq('id', id)
    setExams(exams.filter(e => e.id !== id))
  }

  const displayed = filterType === 'semua' ? exams : exams.filter(e => e.exam_type === filterType)

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">📅 Kelola Jadwal Ulangan</h1>

      {/* Form Tambah */}
      <div className="bg-white rounded-lg shadow-md p-5 mb-6 max-w-lg">
        <h2 className="font-bold text-gray-700 mb-4">Tambah Jadwal Ulangan</h2>
        <form onSubmit={handleAdd} className="space-y-3">
          <select value={examType} onChange={e => setExamType(e.target.value as ExamType)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            {EXAM_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <select value={assignmentId} onChange={e => setAssignmentId(e.target.value)} required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">Pilih Guru / Kelas / Mapel</option>
            {teacherAssignments.map(a => (
              <option key={a.id} value={a.id}>
                {a.users?.name} — {a.classes?.name} — {a.subjects?.name}
              </option>
            ))}
          </select>
          <input value={title} onChange={e => setTitle(e.target.value)} required
            placeholder="Judul / Materi ulangan"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2}
            placeholder="Keterangan (opsional)"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          <input type="date" value={examDate} onChange={e => setExamDate(e.target.value)} required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <button type="submit" disabled={loading}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50">
            {loading ? 'Menyimpan...' : 'Simpan'}
          </button>
        </form>
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {(['semua', 'harian', 'tengah_semester', 'semester'] as const).map(t => (
          <button key={t} onClick={() => setFilterType(t)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${filterType === t ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'}`}>
            {t === 'semua' ? 'Semua' : TYPE_LABEL[t]}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-3">
        {displayed.length > 0 ? displayed.map(e => (
          <div key={e.id} className="bg-white rounded-lg shadow-md p-4 flex items-start justify-between gap-3">
            <div className="flex-1">
              <div className="flex gap-2 flex-wrap mb-1">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${TYPE_COLOR[e.exam_type]}`}>
                  {TYPE_LABEL[e.exam_type]}
                </span>
                <span className="text-xs font-semibold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
                  {e.teacher_assignments?.subjects?.name}
                </span>
                <span className="text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
                  {e.teacher_assignments?.classes?.name}
                </span>
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                  {e.teacher_assignments?.users?.name}
                </span>
              </div>
              <p className="font-semibold text-gray-800">{e.title}</p>
              {e.description && <p className="text-sm text-gray-500">{e.description}</p>}
              <p className="text-xs text-gray-400 mt-1">
                {new Date(e.exam_date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
            <button onClick={() => handleDelete(e.id)}
              className="text-red-400 hover:text-red-600 text-sm font-medium shrink-0">
              Hapus
            </button>
          </div>
        )) : (
          <div className="text-center text-gray-400 py-10 bg-white rounded-lg shadow-md">
            <div className="text-4xl mb-2">📭</div>
            <p>Belum ada jadwal ulangan</p>
          </div>
        )}
      </div>
    </div>
  )
}
