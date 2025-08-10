import { supabase } from './supabase'

// Companies
export const getCompanies = async () => {
  const { data, error } = await supabase
    .from('companies')
    .select('*')
    .order('name')
  
  if (error) throw error
  return data
}

// Job Titles
export const getJobTitles = async () => {
  const { data, error } = await supabase
    .from('job_titles')
    .select('*')
    .order('title')
  
  if (error) throw error
  return data
}

// User's Alert Subscriptions with Alert Details
export const getUserAlertSubscriptions = async (userId: string) => {
  const { data, error } = await supabase
    .from('alert_subscriptions')
    .select(`
      *,
      alerts (
        *,
        companies (name, logo_url),
        job_titles (title)
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  
  if (error) throw error
  return data
}

// Create or get existing alert, then subscribe user
export const subscribeToAlert = async (
  userId: string, 
  companyId: string, 
  jobTitleId: string
) => {
  // First, try to find existing alert
  const { data: existingAlert } = await supabase
    .from('alerts')
    .select('id')
    .eq('company_id', companyId)
    .eq('job_title_id', jobTitleId)
    .single()

  let alertId = existingAlert?.id

  // If no existing alert, create one
  if (!existingAlert) {
    const { data: newAlert, error: createError } = await supabase
      .from('alerts')
      .insert({
        company_id: companyId,
        job_title_id: jobTitleId
      })
      .select('id')
      .single()

    if (createError) throw createError
    alertId = newAlert.id
  }

  // Subscribe user to the alert
  const { data, error } = await supabase
    .from('alert_subscriptions')
    .insert({
      alert_id: alertId,
      user_id: userId
    })
    .select()
    .single()

  if (error) throw error
  return data
}

// Update subscription status
export const updateSubscriptionStatus = async (
  subscriptionId: string, 
  isActive: boolean
) => {
  const { data, error } = await supabase
    .from('alert_subscriptions')
    .update({ is_active: isActive })
    .eq('id', subscriptionId)
    .select()
    .single()

  if (error) throw error
  return data
}

// Delete subscription
export const deleteSubscription = async (subscriptionId: string) => {
  const { error } = await supabase
    .from('alert_subscriptions')
    .delete()
    .eq('id', subscriptionId)

  if (error) throw error
}