import { supabase } from './supabase'

export const getApplications = async (userId) => {
  const { data, error } = await supabase
    .from('applications')
    .select(`
      *,
      jobs (*)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  return { data, error }
}

export const getApplication = async (userId, jobId) => {
  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .eq('user_id', userId)
    .eq('job_id', jobId)
    .single()
  return { data, error }
}

export const createApplication = async (userId, jobId, status = 'saved') => {
  const { data, error } = await supabase
    .from('applications')
    .insert([{
      user_id: userId,
      job_id: jobId,
      status
    }])
    .select()
    .single()
  return { data, error }
}

export const updateApplication = async (userId, jobId, status) => {
  const { data, error } = await supabase
    .from('applications')
    .update({ status })
    .eq('user_id', userId)
    .eq('job_id', jobId)
    .select()
    .single()
  return { data, error }
}

export const deleteApplication = async (userId, jobId) => {
  const { error } = await supabase
    .from('applications')
    .delete()
    .eq('user_id', userId)
    .eq('job_id', jobId)
  return { error }
}

export const getAllApplications = async () => {
  const { data, error } = await supabase
    .from('applications')
    .select(`
      *,
      jobs (*)
    `)
    .order('created_at', { ascending: false })
  return { data, error }
}
