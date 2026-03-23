import { createServerSupabaseClient } from '@/lib/supabaseServer'
import TambahUlanganClient from './TambahUlanganClient'

export default async function TambahUlanganPage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: assignments } = await supabase
    .from('teacher_assignments')
    .select('*, classes(*), subjects(*)')
    .eq('teacher_id', user!.id)

  return <TambahUlanganClient assignments={assignments ?? []} />
}
