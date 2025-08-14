'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { PaperInput, PaperButton, PaperLink } from '@/components/ui'

export default function SignUpPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  
  const { signUp } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    
    try {
      setError('')
      setLoading(true)
      await signUp(email, password)
      setSuccess(true)
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-2">
            <h1 className="text-xl font-normal text-text">Check Your Email</h1>
            <p className="text-base font-light text-text">
              We&apos;ve sent a confirmation link to {email}
            </p>
          </div>
          
          <div className="space-y-4">
            <p className="text-base font-light text-text">
              Click the link in your email to confirm your account, then you can sign in.
            </p>
            <PaperButton variant="primary">
              <PaperLink href="/login">Go to Sign In</PaperLink>
            </PaperButton>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="w-full max-w-md space-y-8">
        <div className="space-y-2">
          <h1 className="text-xl font-normal text-text">Create Account</h1>
          <p className="text-base font-light text-text">
            Enter your information to create your account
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
          
          <PaperInput
            label="Password"
            type="password"
            placeholder="••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <PaperInput
            label="Confirm"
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
              {loading ? 'Creating account...' : 'Create Account'}
            </PaperButton>

            <div className="text-base font-light text-text">
              Already have an account?{' '}
              <PaperLink href="/login">
                Sign in
              </PaperLink>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}