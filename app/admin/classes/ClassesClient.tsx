'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabaseClient'
import { Class } from '@/lib/types'

export default function ClassesClient({ initialClasses }: { initialClasses: Class[] }) {
  const [classes, setClasses] = useState<Class[]>(initialClasses)
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  async function addClass() {
    if (!name.trim()) return
    setLoading(true)
    const { data, error } = await supabase.from('classes').insert({ name: name.trim() }).select().single()
    if (!error && data) setClasses(prev => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)))
    setName('')
    setLoading(false)
  }

  async function deleteClass(id: string) {
    if (!confirm('Hapus kelas ini?')) return
    await supabase.from('classes').delete().eq('id', id)
    setClasses(prev => prev.filter(c => c.id !== id))
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">🏫 Kelola Kelas</h1>

      <div className="bg-white rounded-lg shadow-md p-5 mb-6">
        <h2 className="font-semibold text-gray-700 mb-3">Tambah Kelas Baru</h2>
        <div className="flex gap-2">
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addClass()}
            placeholder="Contoh: Kelas 3A"
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={addClass}
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            Tambah
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {classes.length === 0 ? (
          <div className="text-center text-gray-400 py-10">Belum ada kelas</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-blue-50 text-gray-600">
              <tr>
                <th className="text-left px-4 py-3">Nama Kelas</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {classes.map(cls => (
                <tr key={cls.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{cls.name}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => deleteClass(cls.id)}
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
