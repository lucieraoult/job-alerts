'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Bell, ExternalLink, Calendar, Building, Briefcase, Plus } from 'lucide-react'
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
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <h1 className="text-3xl font-bold text-gray-900">Job Alerts Dashboard</h1>
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-600">
                  Welcome, {user.email}
                </span>
                <Button onClick={handleSignOut} variant="outline">
                  Sign Out
                </Button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <Card>
              <CardHeader className="text-center">
                <CardTitle className="flex items-center justify-center gap-2 text-2xl">
                  <Briefcase className="h-8 w-8 text-blue-600" />
                  Welcome to Job Alerts!
                </CardTitle>
                <CardDescription>
                  Get notified when your dream companies post jobs you want
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center space-y-6">
                <div className="max-w-2xl mx-auto">
                  <h3 className="text-lg font-medium mb-4">Get started in 3 simple steps:</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                        <Building className="h-6 w-6 text-blue-600" />
                      </div>
                      <h4 className="font-medium">Choose Companies</h4>
                      <p className="text-sm text-gray-600 mt-1">Select companies you&apos;d love to work for</p>
                    </div>
                    
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
                        <Briefcase className="h-6 w-6 text-green-600" />
                      </div>
                      <h4 className="font-medium">Pick Job Titles</h4>
                      <p className="text-sm text-gray-600 mt-1">Tell us what roles interest you</p>
                    </div>
                    
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-3">
                        <Bell className="h-6 w-6 text-purple-600" />
                      </div>
                      <h4 className="font-medium">Get Notified</h4>
                      <p className="text-sm text-gray-600 mt-1">We&apos;ll find matching jobs automatically</p>
                    </div>
                  </div>
                </div>

                <Link href="/dashboard/alerts">
                  <Button size="lg" className="px-8">
                    <Plus className="h-5 w-5 mr-2" />
                    Create Your First Alert
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-3xl font-bold text-gray-900">Your Job Matches</h1>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                Welcome, {user.email}
              </span>
              <Button onClick={handleSignOut} variant="outline">
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0 space-y-6">
          
          {/* Alerts Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Your Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-2xl font-bold text-blue-600">{alertsCount}</div>
                    <div className="text-sm text-gray-600">Active alerts tracking jobs</div>
                  </div>
                  <Link href="/dashboard/alerts">
                    <Button variant="outline">Manage Alerts</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Job Matches
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-2xl font-bold text-green-600">{matchedJobs.length}</div>
                    <div className="text-sm text-gray-600">Jobs found for you</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">
                      {matchedJobs.filter(job => isNewMatch(job.matched_at)).length} new
                    </div>
                    <div className="text-xs text-gray-600">in last 24h</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* All Matched Jobs */}
          {matchedJobs.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Briefcase className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No job matches yet</h3>
                <p className="text-gray-600 mb-4">
                  We&apos;re actively checking for jobs that match your alerts. New matches will appear here!
                </p>
                <div className="text-sm text-gray-500 space-y-1">
                  <p>• Job searches run automatically twice daily</p>
                  <p>• You&apos;ll see matches as soon as they&apos;re found</p>
                  <p>• Try creating alerts for more companies to increase your chances</p>
                </div>
                <div className="mt-6">
                  <Link href="/dashboard/alerts">
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Create More Alerts
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  Your Matched Jobs ({matchedJobs.length})
                </h2>
              </div>
              
              {matchedJobs.map((matchedJob) => (
                <Card key={matchedJob.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-semibold text-gray-900">
                            {matchedJob.job_postings.title}
                          </h3>
                          {isNewMatch(matchedJob.matched_at) && (
                            <Badge className="bg-green-100 text-green-800 border-green-200">
                              NEW
                            </Badge>
                          )}
                        </div>
                        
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
                          Found on {formatDate(matchedJob.matched_at)}
                        </div>
                      </div>

                      <div className="ml-6">
                        <a 
                          href={matchedJob.job_postings.job_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex"
                        >
                          <Button size="lg" className="flex items-center gap-2">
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