import { createServerSupabaseClient } from '@/lib/supabaseServer'
import TambahPRClient from './TambahPRClient'

export default async function TambahPRPage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: myAssignments } = await supabase
    .from('teacher_assignments')
    .select(`*, classes(*), subjects(*)`)
    .eq('teacher_id', user!.id)
    .order('created_at')

  return <TambahPRClient assignments={myAssignments ?? []} />
}
