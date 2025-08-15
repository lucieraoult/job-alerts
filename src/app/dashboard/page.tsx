'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { 
  PaperNavHeader, 
  PaperMetric, 
  PaperTable, 
  PaperTableHeader, 
  PaperJobMatch,
  PaperButton,
  PaperLink 
} from '@/components/ui'
import { getMatchedJobsForUser } from '@/lib/jobs'
import { getUserAlertSubscriptions } from '@/lib/database'

type MatchedJob = {
  id: string
  matched_at: string
  job_postings: {
    id: string
    title: string
    job_url: string
    first_seen_at: string
    companies: {
      name: string
      website_url?: string
      logo_url?: string
    }
    ats_providers: {
      display_name: string
    }
  }
  alerts: {
    id: string
    job_titles: {
      title: string
    }
  }
}

export default function DashboardPage() {
  const { user, loading, signOut } = useAuth()
  const router = useRouter()
  
  const [matchedJobs, setMatchedJobs] = useState<MatchedJob[]>([])
  const [alertsCount, setAlertsCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
      return
    }
    
    if (user) {
      loadDashboardData()
    }
  }, [user, loading, router])

  const loadDashboardData = async () => {
    try {
      setIsLoading(true)
      const [matchedJobsData, alertsData] = await Promise.all([
        getMatchedJobsForUser(user!.id),
        getUserAlertSubscriptions(user!.id)
      ])
      
      setMatchedJobs(matchedJobsData as MatchedJob[])
      setAlertsCount(alertsData.length)
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const getTimeSince = (dateString: string) => {
    const now = new Date()
    const date = new Date(dateString)
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
    
    if (diffInDays === 0) return 'Today'
    if (diffInDays === 1) return 'Yesterday'
    if (diffInDays < 7) return `${diffInDays} days ago`
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`
    return `${Math.floor(diffInDays / 30)} months ago`
  }

  const isNewMatch = (matchedAt: string) => {
    const matchDate = new Date(matchedAt)
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
    return matchDate > dayAgo
  }

  if (loading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading your dashboard...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  // Show getting started for users with no alerts
  if (alertsCount === 0) {
    return (
      <div className="min-h-screen p-8">
        <PaperNavHeader 
          title="Job alerts." 
          onSignOut={handleSignOut}
        />

        <div className="space-y-8 max-w-2xl">
          <div className="space-y-4">
            <h2 className="text-input font-light text-text">Get started in 3 simple steps:</h2>
            
            <div className="space-y-4 text-base font-light text-text">
              <p>1. Choose companies you&apos;d love to work for</p>
              <p>2. Tell us what roles interest you</p>
              <p>3. We&apos;ll find matching jobs automatically</p>
            </div>
          </div>

          <PaperButton variant="primary">
            <PaperLink href="/dashboard/alerts">Create Your First Alert</PaperLink>
          </PaperButton>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8">
      <PaperNavHeader 
        title="Job alerts." 
        onSignOut={handleSignOut}
      />

      <div className="space-y-8 max-w-2xl mx-auto">
        {/* Metrics */}
        <div className="space-y-4 flex justify-center">
          <PaperMetric 
            label="Job matches found" 
            value={matchedJobs.length} 
          />
        </div>

        {/* Job Matches */}
        {matchedJobs.length === 0 ? (
          <div className="space-y-4 text-center">
            <h2 className="text-input font-light text-text">No job matches yet</h2>
            <div className="text-base font-light text-text space-y-2">
              <p>We&apos;re actively checking for jobs that match your alerts.</p>
              <p>New matches will appear here!</p>
            </div>
            <PaperButton variant="primary">
              <PaperLink href="/dashboard/alerts">Create More Alerts</PaperLink>
            </PaperButton>
          </div>
        ) : (
          <div className="flex justify-center">
            <PaperTable>
              <PaperTableHeader>
                <span className="font-light">Your matched jobs</span>
              </PaperTableHeader>
              
              {matchedJobs.map((matchedJob) => (
                <PaperJobMatch
                  key={`${matchedJob.job_postings.id}-${matchedJob.alerts.id}`}
                  job={{
                    title: matchedJob.job_postings.title,
                    company: matchedJob.job_postings.companies.name,
                    foundDate: formatDate(matchedJob.matched_at),
                    applyUrl: matchedJob.job_postings.job_url,
                    companyLogo: matchedJob.job_postings.companies.logo_url || undefined
                  }}
                />
              ))}
            </PaperTable>
          </div>
        )}
      </div>
    </div>
  )
}