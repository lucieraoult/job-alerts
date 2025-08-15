import { supabase } from './supabase'
import { fetchFavicon } from './favicon-fetcher'

// Companies (verified + user's own unverified)
export const getCompanies = async (userId?: string) => {
  let query = supabase.from('companies').select('*')
  
  if (userId) {
    // Get verified entries OR user's own unverified entries
    query = query.or(`status.eq.verified,and(status.eq.unverified,created_by.eq.${userId})`)
  } else {
    // If no user ID, only show verified entries
    query = query.eq('status', 'verified')
  }
  
  const { data, error } = await query
    .order('status', { ascending: false }) // verified first
    .order('name')
  
  if (error) throw error
  return data
}

// Job Titles (verified + user's own unverified)
export const getJobTitles = async (userId?: string) => {
  let query = supabase.from('job_titles').select('*')
  
  if (userId) {
    // Get verified entries OR user's own unverified entries
    query = query.or(`status.eq.verified,and(status.eq.unverified,created_by.eq.${userId})`)
  } else {
    // If no user ID, only show verified entries
    query = query.eq('status', 'verified')
  }
  
  const { data, error } = await query
    .order('status', { ascending: false }) // verified first
    .order('title')
  
  if (error) throw error
  return data
}

// User's Alert Subscriptions with Alert Details (only active ones)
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
    .is('deleted_at', null)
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

  // Check if user already has an active subscription
  const { data: existingSubscription } = await supabase
    .from('alert_subscriptions')
    .select('id, deleted_at')
    .eq('alert_id', alertId)
    .eq('user_id', userId)
    .single()

  // If there's an existing soft-deleted subscription, restore it
  if (existingSubscription?.deleted_at) {
    const { data, error } = await supabase
      .from('alert_subscriptions')
      .update({ 
        deleted_at: null,
        is_active: true 
      })
      .eq('id', existingSubscription.id)
      .select()
      .single()

    if (error) throw error
    return data
  }

  // If there's an active subscription, throw error
  if (existingSubscription && !existingSubscription.deleted_at) {
    throw new Error('You already have an alert for this combination')
  }

  // Create new subscription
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

// Soft delete subscription
export const deleteSubscription = async (subscriptionId: string) => {
  const { data, error } = await supabase
    .from('alert_subscriptions')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', subscriptionId)
    .select()
    .single()

  if (error) throw error
  return data
}

// Create new company (unverified, user-scoped)
export const createCompany = async (name: string, websiteUrl: string, userId: string) => {
  const normalizedName = name.toLowerCase().trim()
  
  // Check if company already exists for this user (verified OR their own unverified)
  const { data: existing } = await supabase
    .from('companies')
    .select('id')
    .eq('normalized_name', normalizedName)
    .or(`status.eq.verified,and(status.eq.unverified,created_by.eq.${userId})`)
    .single()
  
  if (existing) {
    throw new Error('You already have access to this company')
  }

  const { data, error } = await supabase
    .from('companies')
    .insert({
      name: name.trim(),
      normalized_name: normalizedName,
      website_url: websiteUrl,
      status: 'unverified',
      created_by: userId
    })
    .select()
    .single()

  if (error) throw error

  // Fetch favicon in background (don't await - let it happen async)
  fetchFaviconForCompany(data.id, websiteUrl).catch(err => 
    console.error(`Failed to fetch favicon for company ${data.id}:`, err)
  )

  return data
}

// Fetch and store favicon for a company
export const fetchFaviconForCompany = async (companyId: string, websiteUrl: string) => {
  try {
    console.log(`Fetching favicon for company ${companyId}...`)
    const favicon = await fetchFavicon(websiteUrl)
    
    if (favicon.url) {
      const { error } = await supabase
        .from('companies')
        .update({ logo_url: favicon.url })
        .eq('id', companyId)

      if (error) throw error
      console.log(`✓ Favicon stored for company ${companyId}: ${favicon.url}`)
    } else {
      console.log(`No favicon found for company ${companyId}`)
    }
  } catch (error) {
    console.error(`Error fetching favicon for company ${companyId}:`, error)
  }
}

// Create new job title (unverified, user-scoped)
export const createJobTitle = async (title: string, userId: string) => {
  const normalizedTitle = title.toLowerCase().trim()
  
  // Check if job title already exists for this user (verified OR their own unverified)
  const { data: existing } = await supabase
    .from('job_titles')
    .select('id')
    .eq('normalized_title', normalizedTitle)
    .or(`status.eq.verified,and(status.eq.unverified,created_by.eq.${userId})`)
    .single()
  
  if (existing) {
    throw new Error('You already have access to this job title')
  }

  const { data, error } = await supabase
    .from('job_titles')
    .insert({
      title: title.trim(),
      normalized_title: normalizedTitle,
      status: 'unverified',
      created_by: userId
    })
    .select()
    .single()

  if (error) throw error
  return data
}