import { ReactNode } from 'react'

interface PaperSectionProps {
  children: ReactNode
  className?: string
  spacing?: 'sm' | 'md' | 'lg'
}

const PaperSection = ({ children, className = '', spacing = 'md' }: PaperSectionProps) => {
  const spacingClasses = {
    sm: 'space-y-4',
    md: 'space-y-6', 
    lg: 'space-y-8'
  }
  
  return (
    <div className={`${spacingClasses[spacing]} ${className} flex-1`}>
      {children}
    </div>
  )
}

// Alternative with optional divider
interface PaperGroupProps {
  children: ReactNode
  title?: string
  divider?: boolean
  className?: string
}

const PaperGroup = ({ children, title, divider = false, className = '' }: PaperGroupProps) => {
  return (
    <div className={`space-y-4 ${className}`}>
      {title && (
        <h2 className="text-input font-light text-text">{title}</h2>
      )}
      {children}
      {divider && <div className="border-b border-text pt-4"></div>}
    </div>
  )
}

export { PaperSection, PaperGroup }