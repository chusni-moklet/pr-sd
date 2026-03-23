'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

interface NavbarProps {
  role?: 'admin' | 'guru' | 'public'
}

export default function Navbar({ role = 'public' }: NavbarProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const linkClass = (path: string) =>
    `hover:underline ${pathname.startsWith(path) ? 'font-bold' : ''}`

  const links = {
    admin: [
      { href: '/admin/classes', label: 'Kelas' },
      { href: '/admin/subjects', label: 'Mapel' },
      { href: '/admin/teachers', label: 'Guru' },
      { href: '/admin/assignments', label: 'Assign' },
      { href: '/admin/homeroom', label: 'Wali Kelas' },
      { href: '/admin/exams', label: 'Ulangan' },
    ],
    guru: [
      { href: '/guru', label: 'Dashboard', exact: true },
      { href: '/guru/tambah-pr', label: 'Tambah PR' },
      { href: '/guru/pr', label: 'Daftar PR' },
      { href: '/guru/tambah-ulangan', label: 'Tambah Ulangan' },
      { href: '/guru/ulangan', label: 'Jadwal Ulangan' },
    ],
    public: [
      { href: '/', label: 'Beranda', exact: true },
      { href: '/auth/signin', label: 'Login', yellow: true },
    ],
  }

  const currentLinks = links[role]

  return (
    <nav className="bg-blue-700 text-white shadow-md">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="font-bold text-lg tracking-tight">
          📚 PR-Ulangan KHU
        </Link>

        {/* Desktop menu */}
        <div className="hidden sm:flex gap-4 text-sm items-center">
          {currentLinks.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className={`hover:underline ${'yellow' in l && l.yellow ? 'text-yellow-300 font-semibold' : ''} ${
                ('exact' in l && l.exact ? pathname === l.href : pathname.startsWith(l.href)) ? 'font-bold underline' : ''
              }`}
            >
              {l.label}
            </Link>
          ))}
          {(role === 'admin' || role === 'guru') && (
            <form action="/auth/signout" method="post">
              <button type="submit" className="hover:underline text-red-200 text-sm">Keluar</button>
            </form>
          )}
        </div>

        {/* Hamburger button */}
        <button
          className="sm:hidden p-1 rounded focus:outline-none"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="sm:hidden bg-blue-800 px-4 pb-4 flex flex-col gap-3 text-sm">
          {currentLinks.map(l => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`py-1.5 border-b border-blue-700 ${'yellow' in l && l.yellow ? 'text-yellow-300 font-semibold' : 'text-white'} ${
                ('exact' in l && l.exact ? pathname === l.href : pathname.startsWith(l.href)) ? 'font-bold' : ''
              }`}
            >
              {l.label}
            </Link>
          ))}
          {(role === 'admin' || role === 'guru') && (
            <form action="/auth/signout" method="post">
              <button type="submit" className="text-red-300 py-1.5 text-left w-full">Keluar</button>
            </form>
          )}
        </div>
      )}
    </nav>
  )
}
