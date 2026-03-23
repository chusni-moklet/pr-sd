import { createServerSupabaseClient } from '@/lib/supabaseServer'
import HomeroomClient from './HomeroomClient'

export default async function HomeroomPage() {
  const supabase = await createServerSupabaseClient()

  const [{ data: homerooms }, { data: classes }, { data: teachers }] = await Promise.all([
    supabase.from('homeroom_teachers').select('*, classes(*), users(*)').order('created_at'),
    supabase.from('classes').select('*').order('name'),
    supabase.from('users').select('*').eq('role', 'guru').order('name'),
  ])

  return <HomeroomClient homerooms={homerooms ?? []} classes={classes ?? []} teachers={teachers ?? []} />
}
