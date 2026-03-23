import { createServerSupabaseClient } from '@/lib/supabaseServer'
import AssignmentsClient from './AssignmentsClient'

export default async function AdminAssignmentsPage() {
  const supabase = await createServerSupabaseClient()

  const [{ data: teachers }, { data: classes }, { data: subjects }, { data: assignments }] = await Promise.all([
    supabase.from('users').select('*').eq('role', 'guru').order('name'),
    supabase.from('classes').select('*').order('name'),
    supabase.from('subjects').select('*').order('name'),
    supabase.from('teacher_assignments').select(`
      *,
      users (*),
      classes (*),
      subjects (*)
    `).order('created_at', { ascending: false }),
  ])

  return (
    <AssignmentsClient
      teachers={teachers ?? []}
      classes={classes ?? []}
      subjects={subjects ?? []}
      initialAssignments={assignments ?? []}
    />
  )
}
