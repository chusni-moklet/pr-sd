import { createServerSupabaseClient } from '@/lib/supabaseServer'
import { redirect } from 'next/navigation'
import Navbar from '@/app/components/Navbar'

export default async function GuruLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/signin')

  const { data: userData } = await supabase.from('users').select('role').eq('id', user.id).single()
  if (userData?.role !== 'guru') redirect('/')

  return (
    <div className="min-h-screen bg-blue-50">
      <Navbar role="guru" />
      <div className="max-w-4xl mx-auto px-4 py-8">{children}</div>
    </div>
  )
}
