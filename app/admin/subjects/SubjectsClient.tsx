'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabaseClient'
import { Subject } from '@/lib/types'

export default function SubjectsClient({ initialSubjects }: { initialSubjects: Subject[] }) {
  const [subjects, setSubjects] = useState<Subject[]>(initialSubjects)
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  async function addSubject() {
    if (!name.trim()) return
    setLoading(true)
    const { data, error } = await supabase.from('subjects').insert({ name: name.trim() }).select().single()
    if (!error && data) setSubjects(prev => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)))
    setName('')
    setLoading(false)
  }

  async function deleteSubject(id: string) {
    if (!confirm('Hapus mata pelajaran ini?')) return
    await supabase.from('subjects').delete().eq('id', id)
    setSubjects(prev => prev.filter(s => s.id !== id))
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">📖 Kelola Mata Pelajaran</h1>

      <div className="bg-white rounded-lg shadow-md p-5 mb-6">
        <h2 className="font-semibold text-gray-700 mb-3">Tambah Mata Pelajaran</h2>
        <div className="flex gap-2">
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addSubject()}
            placeholder="Contoh: Matematika"
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={addSubject}
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            Tambah
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {subjects.length === 0 ? (
          <div className="text-center text-gray-400 py-10">Belum ada mata pelajaran</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-blue-50 text-gray-600">
              <tr>
                <th className="text-left px-4 py-3">Nama Mata Pelajaran</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map(s => (
                <tr key={s.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{s.name}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => deleteSubject(s.id)}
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
