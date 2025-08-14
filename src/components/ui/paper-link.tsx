import { forwardRef } from 'react'
import Link from 'next/link'

interface PaperLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string
  variant?: 'default' | 'primary'
}

const PaperLink = forwardRef<HTMLAnchorElement, PaperLinkProps>(
  ({ children, href, variant = 'default', className = '', ...props }, ref) => {
    const baseClasses = 'underline cursor-pointer inline-block'
    const variantClasses = variant === 'primary' 
      ? 'font-normal' 
      : 'font-light'
    const colorClasses = variant === 'primary' ? '[color:#8B1C24]' : 'text-text'
    
    return (
      <Link
        ref={ref}
        href={href}
        className={`${baseClasses} ${variantClasses} ${colorClasses} ${className}`}
        {...props}
      >
        {children}
      </Link>
    )
  }
)

PaperLink.displayName = 'PaperLink'

export { PaperLink }