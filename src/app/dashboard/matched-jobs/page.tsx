'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ExternalLink, Calendar, Building, Briefcase } from 'lucide-react'
import { getMatchedJobsForUser } from '@/lib/jobs'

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

export default function MatchedJobsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  
  const [matchedJobs, setMatchedJobs] = useState<MatchedJob[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
      return
    }
    
    if (user) {
      loadMatchedJobs()
    }
  }, [user, loading, router])

  const loadMatchedJobs = async () => {
    try {
      setIsLoading(true)
      const jobs = await getMatchedJobsForUser(user!.id)
      setMatchedJobs(jobs as MatchedJob[])
    } catch (error) {
      console.error('Error loading matched jobs:', error)
      setError('Failed to load matched jobs')
    } finally {
      setIsLoading(false)
    }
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

  if (loading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading matched jobs...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <Button 
                variant="ghost" 
                onClick={() => router.push('/dashboard')}
                className="mb-2"
              >
                ← Back to Dashboard
              </Button>
              <h1 className="text-3xl font-bold text-gray-900">Matched Jobs</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          
          {/* Summary Card */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Job Matches Summary
              </CardTitle>
              <CardDescription>
                Jobs that match your active alerts
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error ? (
                <div className="text-red-500">{error}</div>
              ) : (
                <div className="flex gap-6">
                  <div>
                    <div className="text-2xl font-bold text-blue-600">{matchedJobs.length}</div>
                    <div className="text-sm text-gray-600">Total Matches</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">
                      {new Set(matchedJobs.map(job => job.job_postings.companies.name)).size}
                    </div>
                    <div className="text-sm text-gray-600">Companies</div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Matched Jobs List */}
          {matchedJobs.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Briefcase className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No matched jobs yet</h3>
                <p className="text-gray-600 mb-4">
                  We haven&apos;t found any jobs that match your alerts yet. This could mean:
                </p>
                <ul className="text-sm text-gray-600 text-left max-w-md mx-auto space-y-1">
                  <li>• The companies haven&apos;t posted matching jobs recently</li>
                  <li>• Your job title keywords might be too specific</li>
                  <li>• The next job fetch will run in a few hours</li>
                </ul>
                <div className="mt-6">
                  <Button onClick={() => router.push('/dashboard/alerts')}>
                    Manage Your Alerts
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {matchedJobs.map((matchedJob) => (
                <Card key={matchedJob.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                          {matchedJob.job_postings.title}
                        </h3>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                          <div className="flex items-center gap-1">
                            <Building className="h-4 w-4" />
                            {matchedJob.job_postings.companies.name}
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            Posted {getTimeSince(matchedJob.job_postings.first_seen_at)}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 mb-3">
                          <Badge variant="outline">
                            Matches: {matchedJob.alerts.job_titles.title}
                          </Badge>
                          <Badge variant="secondary">
                            {matchedJob.job_postings.ats_providers.display_name}
                          </Badge>
                        </div>

                        <div className="text-xs text-gray-500">
                          Matched on {formatDate(matchedJob.matched_at)}
                        </div>
                      </div>

                      <div className="ml-6">
                        <a 
                          href={matchedJob.job_postings.job_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex"
                        >
                          <Button className="flex items-center gap-2">
                            Apply Now
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </a>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}