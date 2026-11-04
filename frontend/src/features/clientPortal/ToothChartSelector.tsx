import React, { useState } from 'react'
import { Box } from '@mui/material'
import { useDesign } from '../../theme/design'

export type NumberingSystem = 'FDI' | 'Universal'

export interface ToothInfo {
  fdi: number
  universal: number
  name: string
  arch: 'upper' | 'lower'
  quadrant: 1 | 2 | 3 | 4
}

// Full adult dentition mapping
const TEETH_DATA: ToothInfo[] = [
  // Upper Right (Quadrant 1)
  { fdi: 18, universal: 1, name: 'Upper Right 3rd Molar', arch: 'upper', quadrant: 1 },
  { fdi: 17, universal: 2, name: 'Upper Right 2nd Molar', arch: 'upper', quadrant: 1 },
  { fdi: 16, universal: 3, name: 'Upper Right 1st Molar', arch: 'upper', quadrant: 1 },
  { fdi: 15, universal: 4, name: 'Upper Right 2nd Premolar', arch: 'upper', quadrant: 1 },
  { fdi: 14, universal: 5, name: 'Upper Right 1st Premolar', arch: 'upper', quadrant: 1 },
  { fdi: 13, universal: 6, name: 'Upper Right Canine', arch: 'upper', quadrant: 1 },
  { fdi: 12, universal: 7, name: 'Upper Right Lateral Incisor', arch: 'upper', quadrant: 1 },
  { fdi: 11, universal: 8, name: 'Upper Right Central Incisor', arch: 'upper', quadrant: 1 },
  // Upper Left (Quadrant 2)
  { fdi: 21, universal: 9, name: 'Upper Left Central Incisor', arch: 'upper', quadrant: 2 },
  { fdi: 22, universal: 10, name: 'Upper Left Lateral Incisor', arch: 'upper', quadrant: 2 },
  { fdi: 23, universal: 11, name: 'Upper Left Canine', arch: 'upper', quadrant: 2 },
  { fdi: 24, universal: 12, name: 'Upper Left 1st Premolar', arch: 'upper', quadrant: 2 },
  { fdi: 25, universal: 13, name: 'Upper Left 2nd Premolar', arch: 'upper', quadrant: 2 },
  { fdi: 26, universal: 14, name: 'Upper Left 1st Molar', arch: 'upper', quadrant: 2 },
  { fdi: 27, universal: 15, name: 'Upper Left 2nd Molar', arch: 'upper', quadrant: 2 },
  { fdi: 28, universal: 16, name: 'Upper Left 3rd Molar', arch: 'upper', quadrant: 2 },
  // Lower Right (Quadrant 4)
  { fdi: 48, universal: 32, name: 'Lower Right 3rd Molar', arch: 'lower', quadrant: 4 },
  { fdi: 47, universal: 31, name: 'Lower Right 2nd Molar', arch: 'lower', quadrant: 4 },
  { fdi: 46, universal: 30, name: 'Lower Right 1st Molar', arch: 'lower', quadrant: 4 },
  { fdi: 45, universal: 29, name: 'Lower Right 2nd Premolar', arch: 'lower', quadrant: 4 },
  { fdi: 44, universal: 28, name: 'Lower Right 1st Premolar', arch: 'lower', quadrant: 4 },
  { fdi: 43, universal: 27, name: 'Lower Right Canine', arch: 'lower', quadrant: 4 },
  { fdi: 42, universal: 26, name: 'Lower Right Lateral Incisor', arch: 'lower', quadrant: 4 },
  { fdi: 41, universal: 25, name: 'Lower Right Central Incisor', arch: 'lower', quadrant: 4 },
  // Lower Left (Quadrant 3)
  { fdi: 31, universal: 24, name: 'Lower Left Central Incisor', arch: 'lower', quadrant: 3 },
  { fdi: 32, universal: 23, name: 'Lower Left Lateral Incisor', arch: 'lower', quadrant: 3 },
  { fdi: 33, universal: 22, name: 'Lower Left Canine', arch: 'lower', quadrant: 3 },
  { fdi: 34, universal: 21, name: 'Lower Left 1st Premolar', arch: 'lower', quadrant: 3 },
  { fdi: 35, universal: 20, name: 'Lower Left 2nd Premolar', arch: 'lower', quadrant: 3 },
  { fdi: 36, universal: 19, name: 'Lower Left 1st Molar', arch: 'lower', quadrant: 3 },
  { fdi: 37, universal: 18, name: 'Lower Left 2nd Molar', arch: 'lower', quadrant: 3 },
  { fdi: 38, universal: 17, name: 'Lower Left 3rd Molar', arch: 'lower', quadrant: 3 },
]

export interface ToothChartSelectorProps {
  selectedTeeth: number[]
  onChange: (teeth: number[]) => void
  disabled?: boolean
}

export const ToothChartSelector: React.FC<ToothChartSelectorProps> = ({
  selectedTeeth,
  onChange,
  disabled = false,
}) => {
  const { c } = useDesign()
  const [system, setSystem] = useState<NumberingSystem>('FDI')

  const toggleTooth = (fdiNumber: number) => {
    if (disabled) return
    if (selectedTeeth.includes(fdiNumber)) {
      onChange(selectedTeeth.filter((t) => t !== fdiNumber))
    } else {
      onChange([...selectedTeeth, fdiNumber].sort((a, b) => a - b))
    }
  }

  const selectArch = (arch: 'upper' | 'lower') => {
    if (disabled) return
    const archFdis = TEETH_DATA.filter((t) => t.arch === arch).map((t) => t.fdi)
    const allSelected = archFdis.every((num) => selectedTeeth.includes(num))
    if (allSelected) {
      onChange(selectedTeeth.filter((t) => !archFdis.includes(t)))
    } else {
      const merged = Array.from(new Set([...selectedTeeth, ...archFdis])).sort((a, b) => a - b)
      onChange(merged)
    }
  }

  const clearSelection = () => {
    if (disabled) return
    onChange([])
  }

  const q1 = TEETH_DATA.filter((t) => t.quadrant === 1)
  const q2 = TEETH_DATA.filter((t) => t.quadrant === 2)
  const q4 = TEETH_DATA.filter((t) => t.quadrant === 4)
  const q3 = TEETH_DATA.filter((t) => t.quadrant === 3)

  const renderTooth = (t: ToothInfo) => {
    const isSelected = selectedTeeth.includes(t.fdi)
    const displayNumber = system === 'FDI' ? t.fdi : t.universal

    return (
      <button
        key={t.fdi}
        type="button"
        disabled={disabled}
        onClick={() => toggleTooth(t.fdi)}
        title={`${t.name} (FDI: #${t.fdi}, Universal: #${t.universal})`}
        style={{
          width: '32px',
          height: '42px',
          borderRadius: '8px',
          border: isSelected ? `2px solid ${c.primary}` : `1px solid ${c.border}`,
          backgroundColor: isSelected ? `${c.primary}22` : c.surfaceAlt,
          color: isSelected ? c.primary : c.text,
          fontWeight: isSelected ? 700 : 500,
          fontSize: '0.82rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '2px',
          cursor: disabled ? 'not-allowed' : 'pointer',
          transition: 'all 0.15s ease',
          boxShadow: isSelected ? `0 0 0 2px ${c.primary}33` : 'none',
          padding: '2px',
        }}
      >
        <div
          style={{
            width: '12px',
            height: '14px',
            borderRadius: t.arch === 'upper' ? '4px 4px 6px 6px' : '6px 6px 4px 4px',
            backgroundColor: isSelected ? c.primary : c.borderStrong,
            opacity: isSelected ? 1 : 0.6,
          }}
        />
        <span>{displayNumber}</span>
      </button>
    )
  }

  return (
    <Box
      sx={{
        bgcolor: c.surface,
        border: `1px solid ${c.border}`,
        borderRadius: '16px',
        padding: '16px 20px',
        boxShadow: c.shadow,
      }}
    >
      {/* Header with System Switcher and Quick Selectors */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '16px',
          borderBottom: `1px solid ${c.border}`,
          paddingBottom: '12px',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.9rem', fontWeight: 700, color: c.text }}>
            Interactive Odontogram
          </span>
          <span style={{ fontSize: '0.78rem', color: c.textSoft }}>
            (Click teeth to mark prescription)
          </span>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Numbering Switcher */}
          <div
            style={{
              display: 'inline-flex',
              padding: '2px',
              borderRadius: '8px',
              border: `1px solid ${c.border}`,
              backgroundColor: c.surfaceAlt,
            }}
          >
            <button
              type="button"
              onClick={() => setSystem('FDI')}
              style={{
                padding: '4px 10px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: system === 'FDI' ? c.primary : 'transparent',
                color: system === 'FDI' ? '#FFFFFF' : c.textSoft,
                fontWeight: 600,
                fontSize: '0.75rem',
                cursor: 'pointer',
              }}
            >
              FDI (11-48)
            </button>
            <button
              type="button"
              onClick={() => setSystem('Universal')}
              style={{
                padding: '4px 10px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: system === 'Universal' ? c.primary : 'transparent',
                color: system === 'Universal' ? '#FFFFFF' : c.textSoft,
                fontWeight: 600,
                fontSize: '0.75rem',
                cursor: 'pointer',
              }}
            >
              Universal (1-32)
            </button>
          </div>

          <button
            type="button"
            onClick={() => selectArch('upper')}
            style={{
              padding: '5px 10px',
              fontSize: '0.76rem',
              borderRadius: '6px',
              border: `1px solid ${c.border}`,
              backgroundColor: c.surfaceAlt,
              color: c.text,
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            Upper Arch
          </button>
          <button
            type="button"
            onClick={() => selectArch('lower')}
            style={{
              padding: '5px 10px',
              fontSize: '0.76rem',
              borderRadius: '6px',
              border: `1px solid ${c.border}`,
              backgroundColor: c.surfaceAlt,
              color: c.text,
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            Lower Arch
          </button>
          {selectedTeeth.length > 0 && (
            <button
              type="button"
              onClick={clearSelection}
              style={{
                padding: '5px 10px',
                fontSize: '0.76rem',
                borderRadius: '6px',
                border: `1px solid ${c.danger}44`,
                backgroundColor: `${c.danger}11`,
                color: c.danger,
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              Clear
            </button>
          )}
        </Box>
      </Box>

      {/* Visual Dental Arches */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '12px',
          overflowX: 'auto',
          padding: '6px 0',
        }}
      >
        {/* Upper Arch (Maxilla) */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: c.textMute, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Upper Maxillary Arch
          </span>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* Quadrant 1 (Right) */}
            <Box sx={{ display: 'flex', gap: '4px' }}>{q1.map(renderTooth)}</Box>
            {/* Midline Divider */}
            <div
              style={{
                width: '2px',
                height: '42px',
                backgroundColor: c.primary,
                opacity: 0.35,
                borderRadius: '1px',
              }}
            />
            {/* Quadrant 2 (Left) */}
            <Box sx={{ display: 'flex', gap: '4px' }}>{q2.map(renderTooth)}</Box>
          </Box>
        </Box>

        {/* Horizontal Occlusal Plane Separator */}
        <Box
          sx={{
            width: '100%',
            maxWidth: '580px',
            height: '1px',
            backgroundColor: c.border,
            position: 'relative',
            my: '4px',
          }}
        >
          <span
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              backgroundColor: c.surface,
              padding: '0 8px',
              fontSize: '0.7rem',
              color: c.textMute,
              fontWeight: 600,
            }}
          >
            OCCLUSAL PLANE
          </span>
        </Box>

        {/* Lower Arch (Mandible) */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* Quadrant 4 (Right) */}
            <Box sx={{ display: 'flex', gap: '4px' }}>{q4.map(renderTooth)}</Box>
            {/* Midline Divider */}
            <div
              style={{
                width: '2px',
                height: '42px',
                backgroundColor: c.primary,
                opacity: 0.35,
                borderRadius: '1px',
              }}
            />
            {/* Quadrant 3 (Left) */}
            <Box sx={{ display: 'flex', gap: '4px' }}>{q3.map(renderTooth)}</Box>
          </Box>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: c.textMute, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Lower Mandibular Arch
          </span>
        </Box>
      </Box>

      {/* Selected Teeth Summary Badges */}
      <Box
        sx={{
          marginTop: '16px',
          paddingTop: '12px',
          borderTop: `1px solid ${c.border}`,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontSize: '0.82rem', fontWeight: 600, color: c.textSoft }}>
          Selected Teeth ({selectedTeeth.length}):
        </span>
        {selectedTeeth.length === 0 ? (
          <span style={{ fontSize: '0.82rem', color: c.textMute, fontStyle: 'italic' }}>
            None selected (click teeth above or pick arch)
          </span>
        ) : (
          selectedTeeth.map((fdi) => {
            const tooth = TEETH_DATA.find((t) => t.fdi === fdi)
            return (
              <span
                key={fdi}
                style={{
                  padding: '3px 9px',
                  borderRadius: '6px',
                  backgroundColor: `${c.primary}22`,
                  color: c.primary,
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  border: `1px solid ${c.primary}44`,
                }}
              >
                #{system === 'FDI' ? fdi : tooth?.universal || fdi}
                <button
                  type="button"
                  onClick={() => toggleTooth(fdi)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: c.primary,
                    padding: 0,
                    fontSize: '0.75rem',
                    lineHeight: 1,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                  title="Remove tooth"
                >
                  ×
                </button>
              </span>
            )
          })
        )}
      </Box>
    </Box>
  )
}

