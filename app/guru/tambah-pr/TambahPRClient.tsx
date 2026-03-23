'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabaseClient'
import { TeacherAssignment } from '@/lib/types'
import { useRouter } from 'next/navigation'

export default function TambahPRClient({ assignments }: { assignments: TeacherAssignment[] }) {
  const [assignmentId, setAssignmentId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!assignmentId || !title || !dueDate) return
    setLoading(true)
    setError('')

    const { error: err } = await supabase.from('assignments').insert({
      teacher_assignment_id: assignmentId,
      title: title.trim(),
      description: description.trim(),
      due_date: dueDate,
    })

    if (err) {
      setError(err.message)
      setLoading(false)
    } else {
      router.push('/guru/pr')
    }
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">➕ Tambah PR Baru</h1>

      <div className="bg-white rounded-lg shadow-md p-6 max-w-lg">
        <form onSubmit={handleSubmit} className="space-y-4">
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Judul PR</label>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              placeholder="Contoh: Latihan Soal Bab 3"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi (opsional)</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              placeholder="Kerjakan soal halaman 45 no. 1-10"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
            <input
              type="date"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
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
              {loading ? 'Menyimpan...' : 'Simpan PR'}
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
