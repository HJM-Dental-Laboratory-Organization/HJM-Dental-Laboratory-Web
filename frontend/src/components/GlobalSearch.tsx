import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { searchService } from '../services'
import { JobOrder, Clinic, Client } from '../types/api'
import { Search, Loader2, X, FileText, Building2, Users, ArrowRight } from 'lucide-react'

interface SearchResult {
  type: 'case' | 'clinic' | 'client'
  id: number
  title: string
  subtitle?: string
  path: string
}

interface GlobalSearchProps {
  darkMode: boolean
  borderColor: string
  textColor: string
  mutedColor: string
  panelColor: string
}

export default function GlobalSearch({
  darkMode,
  borderColor,
  textColor,
  mutedColor,
  panelColor,
}: GlobalSearchProps) {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const [isFocused, setIsFocused] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim().length > 0) {
        performSearch(query)
      } else {
        setResults([])
        setShowDropdown(false)
      }
    }, 250)

    return () => clearTimeout(timer)
  }, [query])

  // Global '/' keyboard listener
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== inputRef.current) {
        const target = e.target as HTMLElement | null
        const isTyping = target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
        if (!isTyping) {
          e.preventDefault()
          inputRef.current?.focus()
        }
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [])

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const performSearch = async (searchQuery: string) => {
    setIsLoading(true)
    try {
      const data = await searchService.search(searchQuery.toLowerCase())
      const formattedResults: SearchResult[] = []

      // Cases
      if (data.cases && Array.isArray(data.cases)) {
        data.cases.forEach((jobOrder: JobOrder) => {
          formattedResults.push({
            type: 'case',
            id: jobOrder.jobOrderID || 0,
            title: `Job Order #${jobOrder.jobOrderID || jobOrder.caseID || 'N/A'}`,
            subtitle: `Patient: ${jobOrder.patientName || 'Unknown'}`,
            path: `/in`,
          })
        })
      }

      // Clinics
      if (data.clinics && Array.isArray(data.clinics)) {
        data.clinics.forEach((clinic: Clinic) => {
          formattedResults.push({
            type: 'clinic',
            id: clinic.clinicID || 0,
            title: clinic.clinicName || 'Unknown Clinic',
            subtitle: clinic.clinicAddress || undefined,
            path: `/out`,
          })
        })
      }

      // Clients / Dentists
      if (data.clients && Array.isArray(data.clients)) {
        data.clients.forEach((client: Client) => {
          formattedResults.push({
            type: 'client',
            id: client.clientID || 0,
            title: client.clientName || 'Unknown Client',
            subtitle: client.contactInfo || undefined,
            path: `/out`,
          })
        })
      }

      setResults(formattedResults)
      setShowDropdown(true)
      setSelectedIndex(-1)
    } catch (error) {
      console.warn('Search query failed:', error)
      setResults([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown || results.length === 0) return

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0))
        break
      case 'ArrowUp':
        e.preventDefault()
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1))
        break
      case 'Enter':
        e.preventDefault()
        if (selectedIndex >= 0 && selectedIndex < results.length) {
          handleSelect(results[selectedIndex])
        }
        break
      case 'Escape':
        e.preventDefault()
        setShowDropdown(false)
        break
    }
  }

  const handleSelect = (result: SearchResult) => {
    navigate(result.path)
    setQuery('')
    setShowDropdown(false)
  }

  const handleClear = () => {
    setQuery('')
    setResults([])
    setShowDropdown(false)
    inputRef.current?.focus()
  }

  const groupedResults = {
    case: results.filter((r) => r.type === 'case'),
    clinic: results.filter((r) => r.type === 'clinic'),
    client: results.filter((r) => r.type === 'client'),
  }

  const categoryMeta: Record<string, { label: string; icon: React.ElementType }> = {
    case: { label: 'Job Orders', icon: FileText },
    clinic: { label: 'Dental Clinics', icon: Building2 },
    client: { label: 'Dentists / Clients', icon: Users },
  }

  return (
    <div
      ref={dropdownRef}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '380px',
      }}
    >
      {/* Search Input Container */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          width: '100%',
        }}
      >
        {/* Left Icon (Search or Spinner) */}
        <div
          style={{
            position: 'absolute',
            left: '11px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: isFocused ? 'var(--c-primary, #0D9488)' : mutedColor,
            pointerEvents: 'none',
            transition: 'color 0.15s ease',
          }}
        >
          {isLoading ? (
            <Loader2 size={15} className="spin-icon" />
          ) : (
            <Search size={15} />
          )}
        </div>

        {/* Input Field */}
        <input
          ref={inputRef}
          type="text"
          className="topbar-search"
          placeholder="Search cases, clinics, patients..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            setIsFocused(true)
            if (query.trim().length > 0) setShowDropdown(true)
          }}
          onBlur={() => setIsFocused(false)}
          style={{
            width: '100%',
            height: '36px',
            paddingLeft: '34px',
            paddingRight: query ? '56px' : '36px',
            borderRadius: '9999px',
            border: `1px solid ${isFocused ? 'var(--c-primary, #0D9488)' : borderColor}`,
            backgroundColor: darkMode ? '#1E293B' : '#FFFFFF',
            color: textColor,
            fontSize: '0.86rem',
            fontFamily: 'inherit',
            outline: 'none',
            boxShadow: isFocused ? '0 0 0 3px rgba(13, 148, 136, 0.15)' : '0 1px 3px rgba(15, 23, 42, 0.05)',
            transition: 'all 0.15s ease',
            boxSizing: 'border-box',
          }}
          aria-label="Search cases, clinics, and patients"
        />

        {/* Right Controls: Clear (X) and Shortcut (/ or ⌘K) */}
        <div
          style={{
            position: 'absolute',
            right: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          {query && (
            <button
              type="button"
              onClick={handleClear}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                border: 'none',
                background: darkMode ? '#334155' : '#CBD5E1',
                color: textColor,
                cursor: 'pointer',
                padding: 0,
              }}
              title="Clear search"
              aria-label="Clear search"
            >
              <X size={11} />
            </button>
          )}

          <kbd
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: '18px',
              height: '18px',
              padding: '0 4px',
              fontSize: '11px',
              fontWeight: 600,
              borderRadius: '4px',
              border: `1px solid ${borderColor}`,
              backgroundColor: darkMode ? '#0F172A' : '#FFFFFF',
              color: mutedColor,
              lineHeight: 1,
              userSelect: 'none',
              pointerEvents: 'none',
            }}
            title="Press '/' to search"
          >
            /
          </kbd>
        </div>
      </div>

      {/* Command-Palette Style Dropdown */}
      {showDropdown && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            right: 0,
            backgroundColor: panelColor,
            border: `1px solid ${borderColor}`,
            borderRadius: '8px',
            boxShadow: '0 10px 25px -5px rgba(0,0,0,0.18), 0 8px 10px -6px rgba(0,0,0,0.1)',
            maxHeight: '340px',
            overflowY: 'auto',
            zIndex: 110,
            padding: '4px',
          }}
        >
          {results.length === 0 && !isLoading ? (
            <div
              style={{
                padding: '20px 14px',
                textAlign: 'center',
                color: mutedColor,
                fontSize: '0.85rem',
              }}
            >
              No results found for "<strong>{query}</strong>"
            </div>
          ) : (
            Object.entries(groupedResults).map(([type, items]) => {
              if (items.length === 0) return null
              const meta = categoryMeta[type]
              const CategoryIcon = meta.icon

              return (
                <div key={type} style={{ marginBottom: '4px' }}>
                  {/* Category Header */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 10px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: mutedColor,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                    }}
                  >
                    <CategoryIcon size={12} />
                    <span>{meta.label}</span>
                  </div>

                  {/* Items */}
                  {items.map((result) => {
                    const globalIdx = results.indexOf(result)
                    const isSelected = selectedIndex === globalIdx

                    return (
                      <div
                        key={`${result.type}-${result.id}`}
                        onClick={() => handleSelect(result)}
                        onMouseEnter={() => setSelectedIndex(globalIdx)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '8px 10px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          backgroundColor: isSelected
                            ? darkMode
                              ? 'rgba(255, 255, 255, 0.08)'
                              : '#F0FDFA'
                            : 'transparent',
                          transition: 'background-color 0.12s ease',
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: '0.88rem',
                              fontWeight: 600,
                              color: isSelected ? 'var(--c-primary, #0D9488)' : textColor,
                            }}
                          >
                            {result.title}
                          </div>
                          {result.subtitle && (
                            <div
                              style={{
                                fontSize: '0.78rem',
                                color: mutedColor,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {result.subtitle}
                            </div>
                          )}
                        </div>

                        {isSelected && (
                          <ArrowRight
                            size={14}
                            style={{ color: 'var(--c-primary, #0D9488)', flexShrink: 0 }}
                          />
                        )}
                      </div>
                    )
                  })}
                </div>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
