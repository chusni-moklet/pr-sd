import { createServerSupabaseClient } from '@/lib/supabaseServer'
import SubjectsClient from './SubjectsClient'

export default async function SubjectsPage() {
  const supabase = await createServerSupabaseClient()
  const { data: subjects } = await supabase.from('subjects').select('*').order('name')
  return <SubjectsClient initialSubjects={subjects ?? []} />
}
