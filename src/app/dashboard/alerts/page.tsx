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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Trash2, ToggleLeft, ToggleRight, Building, Briefcase } from 'lucide-react'
import { 
  getCompanies, 
  getJobTitles, 
  getUserAlertSubscriptions, 
  subscribeToAlert, 
  updateSubscriptionStatus, 
  deleteSubscription,
  createCompany,
  createJobTitle
} from '@/lib/database'

type Company = {
  id: string
  name: string
  normalized_name: string
  logo_url?: string
  status?: string
}

type JobTitle = {
  id: string
  title: string
  status?: string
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
  
  // Add New Company/Job Title states
  const [newCompanyName, setNewCompanyName] = useState('')
  const [newCompanyWebsite, setNewCompanyWebsite] = useState('')
  const [newJobTitle, setNewJobTitle] = useState('')
  const [isAddingCompany, setIsAddingCompany] = useState(false)
  const [isAddingJobTitle, setIsAddingJobTitle] = useState(false)
  const [showAddCompanyDialog, setShowAddCompanyDialog] = useState(false)
  const [showAddJobTitleDialog, setShowAddJobTitleDialog] = useState(false)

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
        getCompanies(user!.id),
        getJobTitles(user!.id)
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

  const handleAddCompany = async () => {
    if (!newCompanyName.trim() || !newCompanyWebsite.trim()) return

    try {
      setIsAddingCompany(true)
      const newCompany = await createCompany(newCompanyName, newCompanyWebsite, user!.id)
      
      // Refresh companies list and select the new one
      await loadData()
      setSelectedCompany(newCompany.id)
      
      // Reset form and close dialog
      setNewCompanyName('')
      setNewCompanyWebsite('')
      setShowAddCompanyDialog(false)
    } catch (error: unknown) {
      console.error('Error creating company:', error)
      alert(error instanceof Error ? error.message : 'Failed to create company')
    } finally {
      setIsAddingCompany(false)
    }
  }

  const handleAddJobTitle = async () => {
    if (!newJobTitle.trim()) return

    try {
      setIsAddingJobTitle(true)
      const newJobTitleData = await createJobTitle(newJobTitle, user!.id)
      
      // Refresh job titles list and select the new one
      await loadData()
      setSelectedJobTitle(newJobTitleData.id)
      
      // Reset form and close dialog
      setNewJobTitle('')
      setShowAddJobTitleDialog(false)
    } catch (error: unknown) {
      console.error('Error creating job title:', error)
      alert(error instanceof Error ? error.message : 'Failed to create job title')
    } finally {
      setIsAddingJobTitle(false)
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
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium">Company</label>
                    <Dialog open={showAddCompanyDialog} onOpenChange={setShowAddCompanyDialog}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-auto p-0 text-xs">
                          + Add New Company
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            <Building className="h-5 w-5" />
                            Add New Company
                          </DialogTitle>
                          <DialogDescription>
                            Add a company that&apos;s not in our list. It will be marked as unverified until reviewed.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="company-name">Company Name *</Label>
                            <Input
                              id="company-name"
                              placeholder="e.g. Acme Corp"
                              value={newCompanyName}
                              onChange={(e) => setNewCompanyName(e.target.value)}
                            />
                          </div>
                          <div>
                            <Label htmlFor="company-website">Website *</Label>
                            <Input
                              id="company-website"
                              placeholder="https://example.com"
                              value={newCompanyWebsite}
                              onChange={(e) => setNewCompanyWebsite(e.target.value)}
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button 
                            variant="outline" 
                            onClick={() => setShowAddCompanyDialog(false)}
                          >
                            Cancel
                          </Button>
                          <Button 
                            onClick={handleAddCompany}
                            disabled={!newCompanyName.trim() || !newCompanyWebsite.trim() || isAddingCompany}
                          >
                            {isAddingCompany ? 'Adding...' : 'Add Company'}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                  <Select value={selectedCompany} onValueChange={setSelectedCompany}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a company" />
                    </SelectTrigger>
                    <SelectContent>
                      {companies.map((company) => (
                        <SelectItem key={company.id} value={company.id}>
                          <div className="flex items-center gap-2">
                            {company.name}
                            {company.status === 'unverified' && (
                              <Badge variant="secondary" className="text-xs">Unverified</Badge>
                            )}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium">Job Title</label>
                    <Dialog open={showAddJobTitleDialog} onOpenChange={setShowAddJobTitleDialog}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-auto p-0 text-xs">
                          + Add New Job Title
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            <Briefcase className="h-5 w-5" />
                            Add New Job Title
                          </DialogTitle>
                          <DialogDescription>
                            Add a job title that&apos;s not in our list. It will be marked as unverified until reviewed.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="job-title">Job Title *</Label>
                            <Input
                              id="job-title"
                              placeholder="e.g. Senior React Developer"
                              value={newJobTitle}
                              onChange={(e) => setNewJobTitle(e.target.value)}
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button 
                            variant="outline" 
                            onClick={() => setShowAddJobTitleDialog(false)}
                          >
                            Cancel
                          </Button>
                          <Button 
                            onClick={handleAddJobTitle}
                            disabled={!newJobTitle.trim() || isAddingJobTitle}
                          >
                            {isAddingJobTitle ? 'Adding...' : 'Add Job Title'}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                  <Select value={selectedJobTitle} onValueChange={setSelectedJobTitle}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a job title" />
                    </SelectTrigger>
                    <SelectContent>
                      {jobTitles.map((jobTitle) => (
                        <SelectItem key={jobTitle.id} value={jobTitle.id}>
                          <div className="flex items-center gap-2">
                            {jobTitle.title}
                            {jobTitle.status === 'unverified' && (
                              <Badge variant="secondary" className="text-xs">Unverified</Badge>
                            )}
                          </div>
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