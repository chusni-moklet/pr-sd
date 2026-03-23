'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabaseClient'
import { User, Class, Subject, TeacherAssignment } from '@/lib/types'

interface Props {
  teachers: User[]
  classes: Class[]
  subjects: Subject[]
  initialAssignments: TeacherAssignment[]
}

export default function AssignmentsClient({ teachers, classes, subjects, initialAssignments }: Props) {
  const [assignments, setAssignments] = useState<TeacherAssignment[]>(initialAssignments)
  const [teacherId, setTeacherId] = useState('')
  const [classId, setClassId] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const supabase = createClient()

  async function addAssignment(e: React.FormEvent) {
    e.preventDefault()
    if (!teacherId || !classId || !subjectId) return
    setLoading(true)
    setError('')

    const { data, error: err } = await supabase
      .from('teacher_assignments')
      .insert({ teacher_id: teacherId, class_id: classId, subject_id: subjectId })
      .select(`*, users(*), classes(*), subjects(*)`)
      .single()

    if (err) {
      setError(err.message)
    } else if (data) {
      setAssignments(prev => [data, ...prev])
      setTeacherId('')
      setClassId('')
      setSubjectId('')
    }
    setLoading(false)
  }

  async function deleteAssignment(id: string) {
    if (!confirm('Hapus assignment ini?')) return
    await supabase.from('teacher_assignments').delete().eq('id', id)
    setAssignments(prev => prev.filter(a => a.id !== id))
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">📋 Assign Guru ke Kelas & Mapel</h1>

      <div className="bg-white rounded-lg shadow-md p-5 mb-6">
        <h2 className="font-semibold text-gray-700 mb-3">Tambah Assignment</h2>
        <form onSubmit={addAssignment} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <select
            value={teacherId}
            onChange={e => setTeacherId(e.target.value)}
            required
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Pilih Guru</option>
            {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <select
            value={classId}
            onChange={e => setClassId(e.target.value)}
            required
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Pilih Kelas</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select
            value={subjectId}
            onChange={e => setSubjectId(e.target.value)}
            required
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Pilih Mapel</option>
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            Simpan
          </button>
        </form>
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {assignments.length === 0 ? (
          <div className="text-center text-gray-400 py-10">Belum ada assignment</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-blue-50 text-gray-600">
              <tr>
                <th className="text-left px-4 py-3">Guru</th>
                <th className="text-left px-4 py-3">Kelas</th>
                <th className="text-left px-4 py-3">Mapel</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map(a => (
                <tr key={a.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{a.users?.name ?? '-'}</td>
                  <td className="px-4 py-3">{a.classes?.name ?? '-'}</td>
                  <td className="px-4 py-3">{a.subjects?.name ?? '-'}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => deleteAssignment(a.id)}
                      className="text-red-500 hover:text-red-700 text-xs font-semibold"
                    >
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
