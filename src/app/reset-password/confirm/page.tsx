'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { PaperInput, PaperButton, PaperLink } from '@/components/ui'
import { supabase } from '@/lib/supabase'

function ResetPasswordConfirmContent() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [validToken, setValidToken] = useState<boolean | null>(null)
  
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    // Check if we have the required tokens from the URL
    const accessToken = searchParams.get('access_token')
    const refreshToken = searchParams.get('refresh_token')
    
    if (accessToken && refreshToken) {
      // Set the session with the tokens from the URL
      supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken
      }).then(({ error }) => {
        if (error) {
          setError('Invalid or expired reset link')
          setValidToken(false)
        } else {
          setValidToken(true)
        }
      })
    } else {
      setError('Invalid reset link')
      setValidToken(false)
    }
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!password || !confirmPassword) {
      setError('Please fill in all fields')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }

    try {
      setError('')
      setLoading(true)
      
      const { error } = await supabase.auth.updateUser({ 
        password: password 
      })
      
      if (error) throw error
      
      // Redirect to dashboard after successful password reset
      router.push('/dashboard')
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  if (validToken === null) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="text-base font-light text-text">Verifying reset link...</div>
        </div>
      </div>
    )
  }

  if (validToken === false) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-4">
            <h1 className="text-xl font-normal text-text">Invalid Reset Link</h1>
            <p className="text-base font-light text-text">
              This password reset link is invalid or has expired. Please request a new one.
            </p>
            {error && (
              <div className="text-primary text-base font-light">{error}</div>
            )}
          </div>

          <div className="space-y-4">
            <PaperButton 
              onClick={() => router.push('/reset-password')}
              variant="primary"
            >
              Request New Reset Link
            </PaperButton>
            
            <div className="text-base font-light text-text">
              <PaperLink href="/login">
                Back to Sign In
              </PaperLink>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="w-full max-w-md space-y-8">
        <div className="space-y-2">
          <h1 className="text-xl font-normal text-text">Set New Password</h1>
          <p className="text-base font-light text-text">
            Enter your new password below
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <PaperInput
            label="New Password"
            type="password"
            placeholder="••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          
          <PaperInput
            label="Confirm Password"
            type="password"
            placeholder="••••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          {error && (
            <div className="text-primary text-base font-light">{error}</div>
          )}

          <div className="space-y-4">
            <PaperButton 
              type="submit" 
              variant="primary"
              disabled={loading}
            >
              {loading ? 'Updating Password...' : 'Update Password'}
            </PaperButton>

            <div className="text-base font-light text-text">
              <PaperLink href="/login">
                Back to Sign In
              </PaperLink>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function ResetPasswordConfirmPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="text-base font-light text-text">Loading...</div>
      </div>
    }>
      <ResetPasswordConfirmContent />
    </Suspense>
  )
}