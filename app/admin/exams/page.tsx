import { createServerSupabaseClient } from '@/lib/supabaseServer'
import ExamsClient from './ExamsClient'

export default async function AdminExamsPage() {
  const supabase = await createServerSupabaseClient()

  const { data: exams } = await supabase
    .from('exams')
    .select(`*, teacher_assignments(*, classes(*), subjects(*), users(*))`)
    .order('exam_date', { ascending: true })

  const { data: teacherAssignments } = await supabase
    .from('teacher_assignments')
    .select('*, classes(*), subjects(*), users(*)')
    .order('created_at')

  return <ExamsClient exams={exams ?? []} teacherAssignments={teacherAssignments ?? []} />
}
