interface PaperMetricProps {
  label: string
  value: string | number
  className?: string
}

const PaperMetric = ({ label, value, className = '' }: PaperMetricProps) => {
  return (
    <div className={`py-6 px-6 max-w-sm flex-1 ${className}`}>
      <div className="flex items-end justify-between border-b border-text">
        <span className="text-base font-normal text-text">{label}:</span>
        <div className="flex-1 flex justify-center ml-4">
          <span className="text-4xl font-light text-text">{value}</span>
        </div>
      </div>
    </div>
  )
}

export { PaperMetric }