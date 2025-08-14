import { forwardRef } from 'react'

interface PaperInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
}

const PaperInput = forwardRef<HTMLInputElement, PaperInputProps>(
  ({ label, className = '', ...props }, ref) => {
    return (
      <div className="flex items-baseline gap-6 border-b border-text pb-1">
        <label className="text-label font-normal text-text flex-shrink-0">
          {label}
        </label>
        <input
          ref={ref}
          className={`bg-transparent text-input font-light text-text flex-1 outline-none ${className}`}
          {...props}
        />
      </div>
    )
  }
)

PaperInput.displayName = 'PaperInput'

export { PaperInput }