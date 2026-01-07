import { supabase } from './supabase'

export const getJobs = async (filters = {}) => {
  let query = supabase
    .from('jobs')
    .select('*')
    .order('created_at', { ascending: false })

  if (filters.type) {
    query = query.eq('type', filters.type)
  }

  if (filters.verified !== undefined) {
    query = query.eq('verified', filters.verified)
  }

  const { data, error } = await query
  return { data, error }
}

export const getJob = async (id) => {
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('id', id)
    .single()
  return { data, error }
}

export const createJob = async (jobData) => {
  const { data, error } = await supabase
    .from('jobs')
    .insert([jobData])
    .select()
    .single()
  return { data, error }
}

export const updateJob = async (id, updates) => {
  const { data, error } = await supabase
    .from('jobs')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  return { data, error }
}

export const deleteJob = async (id) => {
  const { error } = await supabase
    .from('jobs')
    .delete()
    .eq('id', id)
  return { error }
}
