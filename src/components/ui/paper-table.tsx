import { ReactNode } from 'react'

interface PaperTableProps {
  children: ReactNode
}

interface PaperTableRowProps {
  children: ReactNode
  className?: string
}

interface PaperTableCellProps {
  children: ReactNode
  className?: string
}

const PaperTable = ({ children }: PaperTableProps) => {
  return (
    <div className="space-y-0 flex-1">
      {children}
    </div>
  )
}

const PaperTableHeader = ({ children, className = '' }: PaperTableRowProps) => {
  return (
    <div className={`border-b border-text pb-2 mb-4 ${className}`}>
      <div className="flex justify-between items-center text-lg font-normal text-text">
        {children}
      </div>
    </div>
  )
}

const PaperTableRow = ({ children, className = '' }: PaperTableRowProps) => {
  return (
    <div className={`border-b border-text pb-4 mb-4 ${className}`}>
      {children}
    </div>
  )
}

const PaperTableCell = ({ children, className = '' }: PaperTableCellProps) => {
  return (
    <div className={`${className}`}>
      {children}
    </div>
  )
}

// Job match specific component
interface JobMatch {
  title: string
  company: string
  foundDate: string
  applyUrl: string
  companyLogo?: string
}

interface PaperJobMatchProps {
  job: JobMatch
}

const PaperJobMatch = ({ job }: PaperJobMatchProps) => {
  return (
    <PaperTableRow>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h3 className="text-input font-normal text-text mb-1">
            {job.title}
          </h3>
          <div className="flex items-center gap-2 text-label font-light text-text">
            {job.companyLogo && (
              <img 
                src={job.companyLogo} 
                alt={`${job.company} logo`}
                className="w-4 h-4 flex-shrink-0"
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                }}
              />
            )}
            <span>{job.company} | Found on {job.foundDate}</span>
          </div>
        </div>
        <div className="flex-shrink-0 ml-4">
          <a 
            href={job.applyUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="[color:#8B1C24] font-normal underline cursor-pointer"
          >
            Apply
          </a>
        </div>
      </div>
    </PaperTableRow>
  )
}

// Alert match specific component
interface AlertMatch {
  title: string
  company: string
  createdDate: string
  isActive: boolean
  onToggleStatus: () => void
  onDelete: () => void
  companyLogo?: string
}

interface PaperAlertMatchProps {
  alert: AlertMatch
}

const PaperAlertMatch = ({ alert }: PaperAlertMatchProps) => {
  return (
    <PaperTableRow>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h3 className="text-input font-normal text-text mb-1">
            {alert.title}
          </h3>
          <div className="flex items-center gap-2 text-label font-light text-text">
            {alert.companyLogo && (
              <img 
                src={alert.companyLogo} 
                alt={`${alert.company} logo`}
                className="w-4 h-4 flex-shrink-0"
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                }}
              />
            )}
            <span>{alert.company} | Created {alert.createdDate}</span>
          </div>
        </div>
        <div className="flex-shrink-0 ml-4 flex gap-4">
          <button
            onClick={alert.onToggleStatus}
            className="[color:#2B2A27] font-light underline cursor-pointer bg-transparent"
          >
            {alert.isActive ? 'Pause' : 'Resume'}
          </button>
          <button
            onClick={alert.onDelete}
            className="[color:#2B2A27] font-light underline cursor-pointer bg-transparent"
          >
            Delete
          </button>
        </div>
      </div>
    </PaperTableRow>
  )
}

export { PaperTable, PaperTableHeader, PaperTableRow, PaperTableCell, PaperJobMatch, PaperAlertMatch }