'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabaseClient'
import { User } from '@/lib/types'

export default function TeachersClient({ initialTeachers }: { initialTeachers: User[] }) {
  const [teachers, setTeachers] = useState<User[]>(initialTeachers)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const supabase = createClient()

  async function addTeacher(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !password.trim()) return
    setLoading(true)
    setError('')

    // Create auth user via admin API is not available on client, use signUp instead
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: email.trim(),
      password: password.trim(),
    })

    if (authError || !authData.user) {
      setError(authError?.message ?? 'Gagal membuat akun')
      setLoading(false)
      return
    }

    const { data: userData, error: dbError } = await supabase
      .from('users')
      .insert({ id: authData.user.id, name: name.trim(), email: email.trim(), role: 'guru' })
      .select()
      .single()

    if (dbError) {
      setError('Akun dibuat tapi gagal simpan data: ' + dbError.message)
    } else if (userData) {
      setTeachers(prev => [...prev, userData].sort((a, b) => a.name.localeCompare(b.name)))
    }

    setName('')
    setEmail('')
    setPassword('')
    setLoading(false)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">👩‍🏫 Kelola Guru</h1>

      <div className="bg-white rounded-lg shadow-md p-5 mb-6">
        <h2 className="font-semibold text-gray-700 mb-3">Tambah Guru Baru</h2>
        <form onSubmit={addTeacher} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Nama Guru"
            required
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Email"
            required
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex gap-2">
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Password"
              required
              minLength={6}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap"
            >
              Tambah
            </button>
          </div>
        </form>
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {teachers.length === 0 ? (
          <div className="text-center text-gray-400 py-10">Belum ada guru</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-blue-50 text-gray-600">
              <tr>
                <th className="text-left px-4 py-3">Nama</th>
                <th className="text-left px-4 py-3">Email</th>
              </tr>
            </thead>
            <tbody>
              {teachers.map(t => (
                <tr key={t.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{t.name}</td>
                  <td className="px-4 py-3 text-gray-500">{t.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
