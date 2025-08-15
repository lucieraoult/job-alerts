import { NextResponse } from 'next/server'
import { 
  getActiveAtsAccounts, 
  upsertJobPosting, 
  markJobsInactive,
  getAlertsWithActiveSubscribers,
  createJobAlertMatch
} from '@/lib/jobs'
import { fetchJobsForAccount } from '@/lib/ats-clients'

// Simple job title matching function
function matchesJobTitle(jobTitle: string, alertJobTitle: string): boolean {
  const jobTitleLower = jobTitle.toLowerCase()
  const alertTitleLower = alertJobTitle.toLowerCase()
  
  // Exact match or contains match
  return jobTitleLower.includes(alertTitleLower) || alertTitleLower.includes(jobTitleLower)
}

export async function POST() {
  try {
    console.log('Starting job fetch process...')
    
    // Get all active company-ATS accounts
    const atsAccounts = await getActiveAtsAccounts()
    console.log(`Found ${atsAccounts.length} active ATS accounts`)
    
    // Get only alerts with active subscribers for matching
    const alerts = await getAlertsWithActiveSubscribers()
    console.log(`Found ${alerts.length} alerts with active subscribers`)
    
    let totalJobsFetched = 0
    let totalJobsMatched = 0
    const results = []

    // Process each company-ATS account
    for (const account of atsAccounts) {
      const companyName = account.companies.name
      const atsName = account.ats_providers.name
      
      console.log(`Fetching jobs for ${companyName} via ${atsName}...`)
      
      try {
        // Fetch jobs from the ATS
        const jobs = await fetchJobsForAccount(atsName, account.account_slug)
        console.log(`Found ${jobs.length} jobs for ${companyName}`)
        
        totalJobsFetched += jobs.length
        
        const jobIds: string[] = []
        let matchedJobsCount = 0
        
        // Store each job and check for matches
        for (const job of jobs) {
          // Upsert the job posting
          const [upsertedJob] = await upsertJobPosting({
            company_id: account.company_id,
            ats_provider_id: account.ats_provider_id,
            external_job_id: job.external_job_id || undefined,
            title: job.title,
            job_url: job.job_url
          })
          
          if (upsertedJob) {
            jobIds.push(upsertedJob.id)
          }
          
          // Check if this job matches any alerts for this company
          const companyAlerts = alerts.filter(alert => 
            alert.company_id === account.company_id
          )
          
          for (const alert of companyAlerts) {
            if (matchesJobTitle(job.title, alert.job_titles.title)) {
              await createJobAlertMatch(upsertedJob.id, alert.id)
              matchedJobsCount++
              totalJobsMatched++
              console.log(`✓ Matched: "${job.title}" -> Alert: "${alert.job_titles.title}"`)
            }
          }
        }
        
        // Mark jobs as inactive if they weren't found in this fetch
        await markJobsInactive(
          account.company_id,
          account.ats_provider_id,
          jobIds
        )
        
        results.push({
          company: companyName,
          ats: atsName,
          jobs_fetched: jobs.length,
          jobs_matched: matchedJobsCount,
          success: true
        })
        
      } catch (error) {
        console.error(`Error fetching jobs for ${companyName}:`, error)
        results.push({
          company: companyName,
          ats: atsName,
          jobs_fetched: 0,
          jobs_matched: 0,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }
    
    console.log(`Job fetch complete: ${totalJobsFetched} jobs fetched, ${totalJobsMatched} matches found`)
    
    return NextResponse.json({
      success: true,
      summary: {
        total_jobs_fetched: totalJobsFetched,
        total_jobs_matched: totalJobsMatched,
        companies_processed: atsAccounts.length
      },
      results
    })
    
  } catch (error) {
    console.error('Job fetch process failed:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

// Allow GET for easy testing
export async function GET() {
  return NextResponse.json({
    message: 'Job fetching endpoint. Use POST to trigger job fetch.',
    usage: 'POST /api/fetch-jobs'
  })
}