'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { 
  PaperNavHeader,
  PaperButton,
  PaperSection,
  PaperTable,
  PaperAlertMatch,
  PaperMultiSelect,
  PaperTabs
} from '@/components/ui'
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
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([])
  const [selectedJobTitles, setSelectedJobTitles] = useState<string[]>([])
  const [isCreating, setIsCreating] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('alerts')
  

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
    if (selectedCompanies.length === 0 || selectedJobTitles.length === 0) return

    try {
      setIsCreating(true)
      
      // Create alert for each company-job title combination
      const promises = []
      for (const companyId of selectedCompanies) {
        for (const jobTitleId of selectedJobTitles) {
          promises.push(subscribeToAlert(user!.id, companyId, jobTitleId))
        }
      }
      
      await Promise.all(promises)
      await loadData() // Refresh the list
      setSelectedCompanies([])
      setSelectedJobTitles([])
      setActiveTab('alerts') // Switch to alerts tab to show the newly created alerts
    } catch (error) {
      console.error('Error creating alerts:', error)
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

  const handleSignOut = async () => {
    // Add sign out functionality if needed
    router.push('/login')
  }

  return (
    <div className="min-h-screen p-8">
      <PaperNavHeader 
        title="Job alerts." 
        onSignOut={handleSignOut}
      />

      <div className="max-w-2xl mx-auto mt-8">
        <PaperTabs
          tabs={[
            { id: 'alerts', label: 'Your active alerts', count: alertSubscriptions.length },
            { id: 'create', label: 'Create alerts' }
          ]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        <div className="mt-8 flex">
          {activeTab === 'alerts' && (
            <PaperSection spacing="lg">
              {alertSubscriptions.length === 0 ? (
                <div className="text-center space-y-4">
                  <h2 className="text-input font-light text-text">No alerts created yet</h2>
                  <p className="text-base font-light text-text">Create your first alert in the &ldquo;Create alerts&rdquo; tab</p>
                </div>
              ) : (
                <PaperTable>
                  {alertSubscriptions.map((subscription) => (
                    <PaperAlertMatch
                      key={subscription.id}
                      alert={{
                        title: subscription.alerts.job_titles.title,
                        company: subscription.alerts.companies.name,
                        createdDate: new Date(subscription.created_at).toLocaleDateString(),
                        isActive: subscription.is_active,
                        onToggleStatus: () => handleToggleStatus(subscription.id, subscription.is_active),
                        onDelete: () => handleDeleteAlert(subscription.id),
                        companyLogo: subscription.alerts.companies.logo_url || undefined
                      }}
                    />
                  ))}
                </PaperTable>
              )}
            </PaperSection>
          )}

          {activeTab === 'create' && (
            <PaperSection spacing="lg">
              
              <div className="space-y-8">
                <PaperMultiSelect
                  label="Selected companies"
                  options={companies.map(c => ({ id: c.id, name: c.name, logo_url: c.logo_url }))}
                  selectedIds={selectedCompanies}
                  onSelectionChange={setSelectedCompanies}
                  onAddNew={async (name: string, website?: string) => {
                    const newCompany = await createCompany(name, website!, user!.id)
                    await loadData() // Refresh the list
                    return { id: newCompany.id }
                  }}
                  addNewLabel="company"
                  placeholder="No companies selected"
                  searchPlaceholder="search companies..."
                  requiresWebsite={true}
                />

                <PaperMultiSelect
                  label="Selected job titles"
                  options={jobTitles.map(j => ({ id: j.id, name: j.title }))}
                  selectedIds={selectedJobTitles}
                  onSelectionChange={setSelectedJobTitles}
                  onAddNew={async (name: string) => {
                    const newJobTitle = await createJobTitle(name, user!.id)
                    await loadData() // Refresh the list
                    return { id: newJobTitle.id }
                  }}
                  addNewLabel="job title"
                  placeholder="No job titles selected"
                  searchPlaceholder="search job titles..."
                  requiresWebsite={false}
                />

                <div className="space-y-2">
                  <PaperButton 
                    variant="primary"
                    onClick={handleCreateAlert}
                    disabled={selectedCompanies.length === 0 || selectedJobTitles.length === 0 || isCreating}
                  >
                    {isCreating 
                      ? 'Creating alerts...' 
                      : `Create ${selectedCompanies.length * selectedJobTitles.length} alerts`
                    }
                  </PaperButton>
                  
                  {selectedCompanies.length > 0 && selectedJobTitles.length > 0 && (
                    <p className="text-label font-light text-text text-center">
                      This will create an alert for each company-job title combination
                    </p>
                  )}
                </div>
              </div>
            </PaperSection>
          )}
        </div>


      </div>
    </div>
  )
}