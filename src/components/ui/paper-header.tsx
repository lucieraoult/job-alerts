import { PaperLink } from './paper-link'
import { PaperMenu } from './paper-menu'

interface PaperHeaderProps {
  title: string | React.ReactNode
  actions?: React.ReactNode
  className?: string
}

const PaperHeader = ({ title, actions, className = '' }: PaperHeaderProps) => {
  return (
    <div className={`pb-4 mb-8 ${className}`}>
      <div className="flex justify-between items-start">
        <h1 className="text-xl font-normal text-text">{title}</h1>
        {actions && (
          <div className="flex gap-6">
            {actions}
          </div>
        )}
      </div>
    </div>
  )
}

// Common header with standard nav actions
interface PaperNavHeaderProps {
  title: string
  onSignOut?: () => void
  className?: string
}

const PaperNavHeader = ({ title, onSignOut, className = '' }: PaperNavHeaderProps) => {
  const handleSignOut = () => {
    if (onSignOut) {
      onSignOut()
    }
  }

  return (
    <PaperHeader 
      title={
        <PaperLink href="/dashboard" variant="default">
          {title}
        </PaperLink>
      }
      className={className}
      actions={
        <>
          {/* Desktop Menu */}
          <div className="hidden sm:flex gap-6">
            <PaperLink href="/dashboard/alerts" variant="default">
              Manage alerts
            </PaperLink>
            <button 
              onClick={handleSignOut}
              className="text-text font-light underline bg-transparent cursor-pointer"
            >
              Sign out
            </button>
          </div>
          
          {/* Mobile Menu */}
          <div className="sm:hidden relative">
            <PaperMenu onSignOut={handleSignOut} />
          </div>
        </>
      }
    />
  )
}

export { PaperHeader, PaperNavHeader }