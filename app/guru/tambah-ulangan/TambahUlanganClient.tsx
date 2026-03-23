'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabaseClient'
import { TeacherAssignment, ExamType } from '@/lib/types'
import { useRouter } from 'next/navigation'

const EXAM_TYPES: { value: ExamType; label: string }[] = [
  { value: 'harian', label: '📝 Ulangan Harian' },
  { value: 'tengah_semester', label: '📋 Ulangan Tengah Semester (UTS)' },
  { value: 'semester', label: '📜 Ulangan Akhir Semester (UAS)' },
]

export default function TambahUlanganClient({ assignments }: { assignments: TeacherAssignment[] }) {
  const [assignmentId, setAssignmentId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [examDate, setExamDate] = useState('')
  const [examType, setExamType] = useState<ExamType>('harian')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!assignmentId || !title || !examDate) return
    setLoading(true)
    setError('')

    const { error: err } = await supabase.from('exams').insert({
      teacher_assignment_id: assignmentId,
      title: title.trim(),
      description: description.trim(),
      exam_date: examDate,
      exam_type: examType,
    })

    if (err) {
      setError(err.message)
      setLoading(false)
    } else {
      router.push('/guru/ulangan')
    }
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">➕ Tambah Jadwal Ulangan</h1>
      <div className="bg-white rounded-lg shadow-md p-6 max-w-lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Ulangan</label>
            <select
              value={examType}
              onChange={e => setExamType(e.target.value as ExamType)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {EXAM_TYPES.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kelas & Mata Pelajaran</label>
            <select
              value={assignmentId}
              onChange={e => setAssignmentId(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Pilih Kelas & Mapel</option>
              {assignments.map(a => (
                <option key={a.id} value={a.id}>
                  {a.classes?.name} — {a.subjects?.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Judul / Materi</label>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              placeholder="Contoh: Ulangan Bab 4 Pecahan"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Keterangan (opsional)</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              placeholder="Materi yang perlu dipelajari, bawa alat tulis, dll."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Ulangan</label>
            <input
              type="date"
              value={examDate}
              onChange={e => setExamDate(e.target.value)}
              required
              min={today}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 text-sm"
            >
              {loading ? 'Menyimpan...' : 'Simpan'}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="text-gray-500 hover:text-gray-700 text-sm px-4 py-2"
            >
              Batal
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
