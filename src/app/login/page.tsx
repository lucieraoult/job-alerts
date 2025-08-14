'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { PaperInput, PaperButton, PaperLink } from '@/components/ui'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  
  const { signIn } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      setError('')
      setLoading(true)
      await signIn(email, password)
      router.push('/dashboard')
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="w-full max-w-md space-y-8">
        <div className="space-y-2">
          <h1 className="text-xl font-normal text-text">Sign In</h1>
          <p className="text-base font-light text-text">
            Enter your credentials to access your account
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

          {error && (
            <div className="text-primary text-base font-light">{error}</div>
          )}

          <div className="space-y-4">
            <PaperButton 
              type="submit" 
              variant="primary"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </PaperButton>

            <div className="space-y-2 text-base font-light text-text">
              <div>
                Don&apos;t have an account?{' '}
                <PaperLink href="/signup">
                  Sign up
                </PaperLink>
              </div>
              <div>
                <PaperLink href="/reset-password">
                  Forgot your password?
                </PaperLink>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}