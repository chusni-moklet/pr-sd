import Link from 'next/link'

export default function AdminDashboard() {
  const cards = [
    { href: '/admin/classes', icon: '🏫', label: 'Kelola Kelas', desc: 'Tambah dan hapus kelas' },
    { href: '/admin/subjects', icon: '📖', label: 'Kelola Mapel', desc: 'Tambah dan hapus mata pelajaran' },
    { href: '/admin/teachers', icon: '👩‍🏫', label: 'Kelola Guru', desc: 'Tambah akun guru' },
    { href: '/admin/assignments', icon: '📋', label: 'Assign Guru', desc: 'Assign guru ke kelas & mapel' },
    { href: '/admin/homeroom', icon: '🏠', label: 'Wali Kelas', desc: 'Assign wali kelas per kelas' },
    { href: '/admin/exams', icon: '📅', label: 'Jadwal Ulangan', desc: 'Kelola jadwal ulangan harian, UTS, UAS' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard Admin</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {cards.map(c => (
          <Link key={c.href} href={c.href} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow border border-blue-100 flex items-center gap-4">
            <div className="text-4xl">{c.icon}</div>
            <div>
              <div className="font-bold text-gray-800">{c.label}</div>
              <div className="text-sm text-gray-500">{c.desc}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
