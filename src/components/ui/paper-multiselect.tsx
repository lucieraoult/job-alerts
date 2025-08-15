'use client'

import { useState, useRef } from 'react'
import { PaperButton } from './paper-button'

interface Option {
  id: string
  name: string
  logo_url?: string
}

interface PaperMultiSelectProps {
  label: string
  options: Option[]
  selectedIds: string[]
  onSelectionChange: (selectedIds: string[]) => void
  onAddNew: (name: string, website?: string) => Promise<{ id: string }>
  addNewLabel: string
  placeholder?: string
  searchPlaceholder?: string
  requiresWebsite?: boolean
}

const PaperMultiSelect = ({
  label,
  options,
  selectedIds,
  onSelectionChange,
  onAddNew,
  addNewLabel,
  placeholder = "None selected",
  searchPlaceholder = "",
  requiresWebsite = false
}: PaperMultiSelectProps) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [newWebsite, setNewWebsite] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const selectedOptions = options.filter(option => selectedIds.includes(option.id))
  const filteredOptions = options.filter(option =>
    !selectedIds.includes(option.id) &&
    option.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleAddOption = (optionId: string) => {
    onSelectionChange([...selectedIds, optionId])
    setSearchQuery('')
    setShowSuggestions(false)
  }

  const handleRemoveOption = (optionId: string) => {
    onSelectionChange(selectedIds.filter(id => id !== optionId))
  }

  const handleShowAddForm = async (prefillName = '') => {
    // If no website required, add immediately
    if (!requiresWebsite) {
      await handleAddNewItem(prefillName)
      return
    }
    
    // Otherwise show the form
    setNewName(prefillName)
    setNewWebsite('')
    setShowAddForm(true)
    setShowSuggestions(false)
  }

  const handleAddNewItem = async (directName?: string) => {
    const nameToUse = directName || newName
    if (!nameToUse.trim() || (requiresWebsite && !newWebsite.trim())) return
    
    try {
      setIsAdding(true)
      const newItem = await onAddNew(nameToUse.trim(), requiresWebsite ? newWebsite.trim() : undefined)
      onSelectionChange([...selectedIds, newItem.id])
      setNewName('')
      setNewWebsite('')
      setShowAddForm(false)
      setSearchQuery('')
    } catch (error) {
      console.error('Error adding new item:', error)
    } finally {
      setIsAdding(false)
    }
  }

  const handleCancelAdd = () => {
    setShowAddForm(false)
    setNewName('')
    setNewWebsite('')
  }


  return (
    <div className="space-y-2">
      {/* Label */}
      <div>
        <span className="text-base font-normal text-text">{label}:</span>
      </div>

      {/* Selected Items Display */}
      <div className="pb-2">
        <div className="min-h-[24px] flex items-center">
          {selectedOptions.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {selectedOptions.map((option) => (
                <span
                  key={option.id}
                  className="text-base font-light text-text inline-flex items-center gap-2"
                >
                  {option.logo_url && (
                    <img 
                      src={option.logo_url} 
                      alt={`${option.name} logo`}
                      className="w-4 h-4 flex-shrink-0"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                      }}
                    />
                  )}
                  {option.name}
                  <button
                    onClick={() => handleRemoveOption(option.id)}
                    className="text-primary font-normal cursor-pointer bg-transparent ml-1"
                  >
                    ×
                  </button>
                  {selectedOptions.indexOf(option) < selectedOptions.length - 1 && ','}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-base font-light text-text opacity-60">
              {placeholder}
            </span>
          )}
        </div>
      </div>

      {/* Search Input - styled like PaperInput */}
      <div className="relative">
        <div className="flex items-baseline gap-6 border-b border-text pb-1">
          <label className="text-label font-normal text-text flex-shrink-0">Add more</label>
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setShowSuggestions(true)
            }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            placeholder={searchPlaceholder}
            className="bg-transparent text-input font-light text-text flex-1 outline-none"
          />
        </div>

        {/* Search Suggestions */}
        {showSuggestions && (
          <div className="mt-2 space-y-1">
            {filteredOptions.slice(0, 4).map((option) => (
              <div key={option.id} className="pl-4 flex items-center gap-2">
                <span className="text-label font-light text-text">↳ </span>
                {option.logo_url && (
                  <img 
                    src={option.logo_url} 
                    alt={`${option.name} logo`}
                    className="w-4 h-4 flex-shrink-0"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                )}
                <button
                  onClick={() => handleAddOption(option.id)}
                  className="text-text font-light underline cursor-pointer bg-transparent"
                >
                  {option.name}
                </button>
                <span className="text-label font-light text-text"> ← click to add</span>
              </div>
            ))}
            
            {/* Show "Add new" option when no results and user is searching */}
            {searchQuery.length > 0 && filteredOptions.length === 0 && (
              <div className="pl-4">
                <span className="text-label font-light text-text">↳ </span>
                <button
                  onClick={() => handleShowAddForm(searchQuery)}
                  className="text-text font-light underline cursor-pointer bg-transparent"
                >
                  Add &ldquo;{searchQuery}&rdquo; as new {addNewLabel.toLowerCase()}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Inline Add Form */}
        {showAddForm && (
          <div className="mt-4 border border-text p-4 bg-white">
            <h4 className="text-base font-normal text-text mb-4">Add new {addNewLabel.toLowerCase()}</h4>
            
            <div className="space-y-4">
              <div className="flex items-baseline gap-6 border-b border-text pb-1">
                <label className="text-label font-normal text-text flex-shrink-0">
                  Name
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="bg-transparent text-input font-light text-text flex-1 outline-none"
                  placeholder="Enter name..."
                />
              </div>

              {requiresWebsite && (
                <div className="flex items-baseline gap-6 border-b border-text pb-1">
                  <label className="text-label font-normal text-text flex-shrink-0">
                    Website
                  </label>
                  <input
                    type="text"
                    value={newWebsite}
                    onChange={(e) => setNewWebsite(e.target.value)}
                    className="bg-transparent text-input font-light text-text flex-1 outline-none"
                    placeholder="https://example.com"
                  />
                </div>
              )}

              <div className="flex gap-4 pt-2">
                <PaperButton variant="default" onClick={handleCancelAdd}>
                  Cancel
                </PaperButton>
                <PaperButton 
                  variant="primary" 
                  onClick={() => handleAddNewItem()}
                  disabled={!newName.trim() || (requiresWebsite && !newWebsite.trim()) || isAdding}
                >
                  {isAdding ? 'Adding...' : `Add ${addNewLabel.toLowerCase()}`}
                </PaperButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export { PaperMultiSelect }