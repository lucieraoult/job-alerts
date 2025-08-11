// ATS API clients for fetching job data

export type JobPosting = {
  external_job_id: string | null
  title: string
  job_url: string
  department?: string
  location?: string
}

// Greenhouse API client
export const fetchGreenhouseJobs = async (accountSlug: string): Promise<JobPosting[]> => {
  const apiUrl = `https://boards-api.greenhouse.io/v1/boards/${accountSlug}/jobs`
  
  try {
    const response = await fetch(apiUrl, {
      headers: {
        'User-Agent': 'JobAlerts/1.0',
      }
    })

    if (!response.ok) {
      throw new Error(`Greenhouse API error: ${response.status}`)
    }

    const data = await response.json()
    
    // Greenhouse returns { jobs: [...] }
    const jobs = data.jobs || []
    
    return jobs.map((job: Record<string, unknown>) => ({
      external_job_id: typeof job.id === 'string' || typeof job.id === 'number' ? job.id.toString() : null,
      title: typeof job.title === 'string' ? job.title : '',
      job_url: typeof job.absolute_url === 'string' ? job.absolute_url : '',
      department: null, // Simplified for now
      location: null    // Simplified for now
    }))
  } catch (error) {
    console.error(`Error fetching Greenhouse jobs for ${accountSlug}:`, error)
    throw error
  }
}

// Lever API client
export const fetchLeverJobs = async (accountSlug: string): Promise<JobPosting[]> => {
  const apiUrl = `https://api.lever.co/v0/postings/${accountSlug}`
  
  try {
    const response = await fetch(apiUrl, {
      headers: {
        'User-Agent': 'JobAlerts/1.0',
      }
    })

    if (!response.ok) {
      throw new Error(`Lever API error: ${response.status}`)
    }

    const jobs = await response.json()
    
    return jobs.map((job: Record<string, unknown>) => ({
      external_job_id: typeof job.id === 'string' ? job.id : null,
      title: typeof job.text === 'string' ? job.text : '',
      job_url: (typeof job.hostedUrl === 'string' ? job.hostedUrl : null) || (typeof job.applyUrl === 'string' ? job.applyUrl : '') || '',
      department: null, // Simplified for now
      location: null    // Simplified for now
    }))
  } catch (error) {
    console.error(`Error fetching Lever jobs for ${accountSlug}:`, error)
    throw error
  }
}

// Ashby API client
export const fetchAshbyJobs = async (accountSlug: string): Promise<JobPosting[]> => {
  const apiUrl = `https://api.ashbyhq.com/posting-api/job-board/${accountSlug}`
  
  try {
    const response = await fetch(apiUrl, {
      headers: {
        'User-Agent': 'JobAlerts/1.0',
      }
    })

    if (!response.ok) {
      throw new Error(`Ashby API error: ${response.status}`)
    }

    const data = await response.json()
    
    // Ashby returns { jobs: [...] }
    const jobs = data.jobs || []
    
    return jobs.map((job: Record<string, unknown>) => ({
      external_job_id: typeof job.id === 'string' ? job.id : null,
      title: typeof job.title === 'string' ? job.title : '',
      job_url: typeof job.jobUrl === 'string' ? job.jobUrl : '',
      department: null, // Simplified for now
      location: null    // Simplified for now
    }))
  } catch (error) {
    console.error(`Error fetching Ashby jobs for ${accountSlug}:`, error)
    throw error
  }
}

// Main function to fetch jobs based on ATS provider
export const fetchJobsForAccount = async (
  atsProviderName: string,
  accountSlug: string
): Promise<JobPosting[]> => {
  switch (atsProviderName) {
    case 'greenhouse':
      return fetchGreenhouseJobs(accountSlug)
    case 'lever':
      return fetchLeverJobs(accountSlug)
    case 'ashby':
      return fetchAshbyJobs(accountSlug)
    case 'scraped':
      // TODO: Implement web scraping
      throw new Error('Web scraping not yet implemented')
    default:
      throw new Error(`Unknown ATS provider: ${atsProviderName}`)
  }
}