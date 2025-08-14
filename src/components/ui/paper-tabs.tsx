import { PaperButton } from './paper-button'

interface PaperTabsProps {
  tabs: Array<{
    id: string
    label: string
    count?: number
  }>
  activeTab: string
  onTabChange: (tabId: string) => void
  className?: string
}

const PaperTabs = ({ tabs, activeTab, onTabChange, className = '' }: PaperTabsProps) => {
  return (
    <div className={`border-b border-text ${className}`}>
      <div className="flex">
        {tabs.map((tab, index) => (
          <PaperButton
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`px-6 py-4 flex-1 text-center relative text-text ${
              activeTab === tab.id
                ? 'font-normal !no-underline'
                : 'font-light underline'
            } ${
              index < tabs.length - 1 ? 'border-r border-text' : ''
            }`}
          >
            {tab.label}
            {tab.count !== undefined && ` (${tab.count})`}
          </PaperButton>
        ))}
      </div>
    </div>
  )
}

export { PaperTabs }