import { supabase } from './supabase'

// Get all active company-ATS account mappings
export const getActiveAtsAccounts = async () => {
  const { data, error } = await supabase
    .from('company_ats_accounts')
    .select(`
      *,
      companies (id, name, normalized_name, website_url),
      ats_providers (id, name, display_name, api_base_url)
    `)
    .eq('is_active', true)
    .order('company_id')
  
  if (error) throw error
  return data
}

// Upsert job posting (create or update if exists)
export const upsertJobPosting = async (jobData: {
  company_id: string
  ats_provider_id: string
  external_job_id?: string
  title: string
  job_url: string
}) => {
  const now = new Date().toISOString()
  
  const { data, error } = await supabase
    .from('job_postings')
    .upsert({
      ...jobData,
      last_seen_at: now,
      updated_at: now,
      is_active: true
    }, {
      onConflict: 'company_id,ats_provider_id,external_job_id,job_url',
      ignoreDuplicates: false
    })
    .select()
  
  if (error) throw error
  return data
}

// Mark jobs as inactive if not seen in latest fetch
export const markJobsInactive = async (
  company_id: string, 
  ats_provider_id: string, 
  activeJobIds: string[]
) => {
  let query = supabase
    .from('job_postings')
    .update({ 
      is_active: false,
      updated_at: new Date().toISOString()
    })
    .eq('company_id', company_id)
    .eq('ats_provider_id', ats_provider_id)
    .eq('is_active', true)

  // If we have active jobs, exclude them from being marked inactive
  if (activeJobIds.length > 0) {
    query = query.not('id', 'in', `(${activeJobIds.join(',')})`)
  }

  const { error } = await query

  if (error) throw error
}

// Get all active alerts for matching
export const getActiveAlerts = async () => {
  const { data, error } = await supabase
    .from('alerts')
    .select(`
      *,
      companies (id, name, normalized_name),
      job_titles (id, title, normalized_title)
    `)
    .order('id')
  
  if (error) throw error
  return data
}

// Create job-alert matches
export const createJobAlertMatch = async (jobPostingId: string, alertId: string) => {
  const { data, error } = await supabase
    .from('job_alert_matches')
    .upsert({
      job_posting_id: jobPostingId,
      alert_id: alertId
    }, {
      onConflict: 'job_posting_id,alert_id',
      ignoreDuplicates: true
    })
    .select()

  if (error) throw error
  return data
}

// Get matched jobs for user alerts (for notifications later)
export const getMatchedJobsForUser = async (userId: string) => {
  // First get the user's alert IDs
  const { data: userAlerts, error: alertsError } = await supabase
    .from('alert_subscriptions')
    .select('alert_id')
    .eq('user_id', userId)
    .eq('is_active', true)
    .is('deleted_at', null)

  if (alertsError) throw alertsError
  
  // If user has no alerts, return empty array
  if (!userAlerts || userAlerts.length === 0) {
    return []
  }

  const userAlertIds = userAlerts.map(sub => sub.alert_id)

  // Get job matches only for the user's alerts
  const { data, error } = await supabase
    .from('job_alert_matches')
    .select(`
      *,
      job_postings (*,
        companies (name, website_url),
        ats_providers (display_name)
      ),
      alerts (*, 
        job_titles (title)
      )
    `)
    .in('alert_id', userAlertIds)
    .eq('job_postings.is_active', true)
    .order('matched_at', { ascending: false })
  
  if (error) throw error
  return data
}