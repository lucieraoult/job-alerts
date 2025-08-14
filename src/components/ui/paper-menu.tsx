'use client'

import { useState } from 'react'
import { PaperLink } from './paper-link'

interface PaperMenuProps {
  onSignOut?: () => void
}

const PaperMenu = ({ onSignOut }: PaperMenuProps) => {
  const [isOpen, setIsOpen] = useState(false)

  const handleSignOut = () => {
    if (onSignOut) {
      onSignOut()
    }
  }

  return (
    <div>
      {/* Classic Hamburger Menu */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex flex-col justify-center items-center w-8 h-8 cursor-pointer bg-transparent"
        aria-label="Menu"
      >
        <div className="w-5 h-px bg-black mb-1"></div>
        <div className="w-5 h-px bg-black mb-1"></div>
        <div className="w-5 h-px bg-black"></div>
      </button>

      {/* Inline Menu - Expands below with more space */}
      {isOpen && (
        <div className="absolute right-0  flex gap-6 text-sm whitespace-nowrap">
          <PaperLink 
            href="/dashboard/alerts" 
            variant="default"
          >
            Manage alerts
          </PaperLink>
          
          <button 
            onClick={handleSignOut}
            className="text-text font-light underline bg-transparent cursor-pointer"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}

export { PaperMenu }