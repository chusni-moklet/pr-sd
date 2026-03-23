import { createServerSupabaseClient } from '@/lib/supabaseServer'
import ClassesClient from './ClassesClient'

export default async function ClassesPage() {
  const supabase = await createServerSupabaseClient()
  const { data: classes } = await supabase.from('classes').select('*').order('name')
  return <ClassesClient initialClasses={classes ?? []} />
}
