'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PaperInput, PaperButton, PaperLink } from '@/components/ui'
import { supabase } from '@/lib/supabase'

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email.trim()) {
      setError('Please enter your email address')
      return
    }

    try {
      setError('')
      setLoading(true)
      
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password/confirm`
      })
      
      if (error) throw error
      
      setSent(true)
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-4">
            <h1 className="text-xl font-normal text-text">Check your email</h1>
            <div className="text-base font-light text-text space-y-2">
              <p>
                We&apos;ve sent a password reset link to <strong>{email}</strong>
              </p>
              <p>
                Click the link in the email to reset your password. If you don&apos;t see it, check your spam folder.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <PaperButton 
              onClick={() => router.push('/login')}
              variant="primary"
            >
              Back to Sign In
            </PaperButton>
            
            <div className="text-base font-light text-text">
              Didn&apos;t receive an email?{' '}
              <button 
                onClick={() => setSent(false)}
                className="underline cursor-pointer bg-transparent text-text font-light"
              >
                Try again
              </button>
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
          <h1 className="text-xl font-normal text-text">Reset Password</h1>
          <p className="text-base font-light text-text">
            Enter your email address and we&apos;ll send you a link to reset your password
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <PaperInput
            label="Email"
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
              {loading ? 'Sending...' : 'Send Reset Link'}
            </PaperButton>

            <div className="text-base font-light text-text">
              Remember your password?{' '}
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