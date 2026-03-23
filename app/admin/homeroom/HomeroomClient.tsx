'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabaseClient'
import { HomeroomTeacher, Class, User } from '@/lib/types'
import { useRouter } from 'next/navigation'

interface Props {
  homerooms: HomeroomTeacher[]
  classes: Class[]
  teachers: User[]
}

export default function HomeroomClient({ homerooms: initial, classes, teachers }: Props) {
  const [homerooms, setHomerooms] = useState(initial)
  const [classId, setClassId] = useState('')
  const [teacherId, setTeacherId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!classId || !teacherId) return
    setLoading(true)
    setError('')

    const { error: err } = await supabase.from('homeroom_teachers').upsert(
      { class_id: classId, teacher_id: teacherId },
      { onConflict: 'class_id' }
    )

    if (err) {
      setError(err.message)
    } else {
      setClassId('')
      setTeacherId('')
      router.refresh()
    }
    setLoading(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus wali kelas ini?')) return
    await supabase.from('homeroom_teachers').delete().eq('id', id)
    setHomerooms(homerooms.filter(h => h.id !== id))
  }

  // Classes that don't have a homeroom teacher yet
  const assignedClassIds = homerooms.map(h => h.class_id)
  const availableClasses = classes.filter(c => !assignedClassIds.includes(c.id))

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">🏠 Kelola Wali Kelas</h1>

      <div className="bg-white rounded-lg shadow-md p-5 mb-6 max-w-lg">
        <h2 className="font-semibold text-gray-700 mb-3">Assign Wali Kelas</h2>
        <form onSubmit={handleAdd} className="space-y-3">
          <select value={classId} onChange={e => setClassId(e.target.value)} required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">Pilih Kelas</option>
            {availableClasses.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select value={teacherId} onChange={e => setTeacherId(e.target.value)} required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">Pilih Guru</option>
            {teachers.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" disabled={loading}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50">
            {loading ? 'Menyimpan...' : 'Simpan'}
          </button>
        </form>
        {availableClasses.length === 0 && (
          <p className="text-sm text-gray-400 mt-3">Semua kelas sudah memiliki wali kelas.</p>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {homerooms.length === 0 ? (
          <div className="text-center text-gray-400 py-10">Belum ada wali kelas</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-blue-50 text-gray-600">
              <tr>
                <th className="text-left px-4 py-3">Kelas</th>
                <th className="text-left px-4 py-3">Wali Kelas</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {homerooms.map(h => (
                <tr key={h.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{h.classes?.name}</td>
                  <td className="px-4 py-3 text-gray-700">{h.users?.name}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => handleDelete(h.id)}
                      className="text-red-500 hover:text-red-700 text-xs font-semibold">
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
