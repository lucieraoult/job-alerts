import { forwardRef } from 'react'

interface PaperButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary'
}

const PaperButton = forwardRef<HTMLButtonElement, PaperButtonProps>(
  ({ children, variant = 'default', className = '', ...props }, ref) => {
    const baseClasses = 'bg-transparent underline cursor-pointer inline-block'
    const variantClasses = variant === 'primary' 
      ? '[color:#8B1C24] font-normal' 
      : 'text-text font-light'
    
    return (
      <button
        ref={ref}
        className={`${baseClasses} ${variantClasses} ${className}`}
        {...props}
      >
        {children}
      </button>
    )
  }
)

PaperButton.displayName = 'PaperButton'

export { PaperButton }