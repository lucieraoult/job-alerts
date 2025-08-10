'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Plus, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'
import { 
  getCompanies, 
  getJobTitles, 
  getUserAlertSubscriptions, 
  subscribeToAlert, 
  updateSubscriptionStatus, 
  deleteSubscription 
} from '@/lib/database'

type Company = {
  id: string
  name: string
  normalized_name: string
  logo_url?: string
}

type JobTitle = {
  id: string
  title: string
}

type AlertSubscription = {
  id: string
  is_active: boolean
  created_at: string
  alerts: {
    id: string
    companies: { name: string; logo_url?: string }
    job_titles: { title: string }
  }
}

export default function AlertsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  
  const [alertSubscriptions, setAlertSubscriptions] = useState<AlertSubscription[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [jobTitles, setJobTitles] = useState<JobTitle[]>([])
  const [selectedCompany, setSelectedCompany] = useState<string>('')
  const [selectedJobTitle, setSelectedJobTitle] = useState<string>('')
  const [isCreating, setIsCreating] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
      return
    }
    
    if (user) {
      loadData()
    }
  }, [user, loading, router]) // loadData is stable, safe to omit

  const loadData = async () => {
    try {
      const [subscriptionsData, companiesData, jobTitlesData] = await Promise.all([
        getUserAlertSubscriptions(user!.id),
        getCompanies(),
        getJobTitles()
      ])
      
      setAlertSubscriptions(subscriptionsData)
      setCompanies(companiesData)
      setJobTitles(jobTitlesData)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateAlert = async () => {
    if (!selectedCompany || !selectedJobTitle) return

    try {
      setIsCreating(true)
      await subscribeToAlert(user!.id, selectedCompany, selectedJobTitle)
      await loadData() // Refresh the list
      setSelectedCompany('')
      setSelectedJobTitle('')
    } catch (error) {
      console.error('Error creating alert:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const handleToggleStatus = async (subscriptionId: string, currentStatus: boolean) => {
    try {
      await updateSubscriptionStatus(subscriptionId, !currentStatus)
      await loadData() // Refresh the list
    } catch (error) {
      console.error('Error updating alert status:', error)
    }
  }

  const handleDeleteAlert = async (subscriptionId: string) => {
    try {
      await deleteSubscription(subscriptionId)
      await loadData() // Refresh the list
    } catch (error) {
      console.error('Error deleting alert:', error)
    }
  }

  if (loading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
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
              <h1 className="text-3xl font-bold text-gray-900">My Job Alerts</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0 space-y-6">
          
          {/* Create New Alert */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Create New Alert
              </CardTitle>
              <CardDescription>
                Get notified when jobs matching your criteria are posted
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 items-end">
                <div className="flex-1">
                  <label className="text-sm font-medium mb-2 block">Company</label>
                  <Select value={selectedCompany} onValueChange={setSelectedCompany}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a company" />
                    </SelectTrigger>
                    <SelectContent>
                      {companies.map((company) => (
                        <SelectItem key={company.id} value={company.id}>
                          {company.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex-1">
                  <label className="text-sm font-medium mb-2 block">Job Title</label>
                  <Select value={selectedJobTitle} onValueChange={setSelectedJobTitle}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a job title" />
                    </SelectTrigger>
                    <SelectContent>
                      {jobTitles.map((jobTitle) => (
                        <SelectItem key={jobTitle.id} value={jobTitle.id}>
                          {jobTitle.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <Button 
                  onClick={handleCreateAlert}
                  disabled={!selectedCompany || !selectedJobTitle || isCreating}
                >
                  {isCreating ? 'Creating...' : 'Create Alert'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Alerts List */}
          <Card>
            <CardHeader>
              <CardTitle>Your Active Alerts ({alertSubscriptions.length})</CardTitle>
              <CardDescription>
                Manage your job alert subscriptions
              </CardDescription>
            </CardHeader>
            <CardContent>
              {alertSubscriptions.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Plus className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No alerts created yet</p>
                  <p className="text-sm">Create your first alert above to get started</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Company</TableHead>
                      <TableHead>Job Title</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {alertSubscriptions.map((subscription) => (
                      <TableRow key={subscription.id}>
                        <TableCell className="font-medium">
                          {subscription.alerts.companies.name}
                        </TableCell>
                        <TableCell>
                          {subscription.alerts.job_titles.title}
                        </TableCell>
                        <TableCell>
                          <Badge variant={subscription.is_active ? "default" : "secondary"}>
                            {subscription.is_active ? 'Active' : 'Paused'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(subscription.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleToggleStatus(subscription.id, subscription.is_active)}
                            >
                              {subscription.is_active ? (
                                <ToggleRight className="h-4 w-4" />
                              ) : (
                                <ToggleLeft className="h-4 w-4" />
                              )}
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Alert</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete this alert? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction 
                                    onClick={() => handleDeleteAlert(subscription.id)}
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}