'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { PaperLink, TypingText } from '@/components/ui'

export default function Home() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="text-center space-y-16 max-w-4xl">
        <div className="space-y-6">
          <h1 className="text-2xl font-normal text-text">
            <TypingText text="Never miss an opportunity." speed={100} />
          </h1>
          <p className="text-base font-light text-text tracking-wider">
            Setup alerts for your dream roles and be the first applicant
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <PaperLink href="/signup" variant="primary">
              Create account
            </PaperLink>
          </div>
          <div>
            <PaperLink href="/login" variant="default">
              Log in
            </PaperLink>
          </div>
        </div>
      </div>
    </div>
  )
}
