import { createServerSupabaseClient } from '@/lib/supabaseServer'
import TeachersClient from './TeachersClient'

export default async function TeachersPage() {
  const supabase = await createServerSupabaseClient()
  const { data: teachers } = await supabase.from('users').select('*').eq('role', 'guru').order('name')
  return <TeachersClient initialTeachers={teachers ?? []} />
}
