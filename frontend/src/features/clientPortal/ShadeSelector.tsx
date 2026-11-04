import React from 'react'
import { Box } from '@mui/material'
import { useDesign } from '../../theme/design'

export interface ShadeSpecs {
  shadeGuide: string
  bodyShade: string
  stumpShade: string
  translucency: string
  glazeTexture: string
}

const VITA_CLASSICAL = [
  'A1', 'A2', 'A3', 'A3.5', 'A4',
  'B1', 'B2', 'B3', 'B4',
  'C1', 'C2', 'C3', 'C4',
  'D2', 'D3', 'D4',
  'BL1', 'BL2', 'BL3', 'BL4',
]

const STUMP_SHADES = ['None', 'ND1', 'ND2', 'ND3', 'ND4', 'ND5', 'ND6', 'ND7', 'ND8', 'ND9']
const TRANSLUCENCY_OPTIONS = ['Standard (ST)', 'High Translucency (HT)', 'Ultra Translucent (UT)', '3D Multi-Layer Gradient']
const TEXTURE_OPTIONS = ['Natural Satin Glaze', 'High Luster Gloss', 'Matte / Low Luster', 'Heavy Mamelon Characterization']

export interface ShadeSelectorProps {
  value: ShadeSpecs
  onChange: (specs: ShadeSpecs) => void
  disabled?: boolean
}

export const ShadeSelector: React.FC<ShadeSelectorProps> = ({ value, onChange, disabled = false }) => {
  const { c } = useDesign()

  const setField = (field: keyof ShadeSpecs, val: string) => {
    if (disabled) return
    onChange({ ...value, [field]: val })
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Body Shade Pill Selector */}
      <Box>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <label style={{ fontSize: '0.85rem', fontWeight: 600, color: c.text }}>
            Body Shade (VITA Classical & Bleach) *
          </label>
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: c.primary }}>
            Selected: {value.bodyShade || 'None'}
          </span>
        </div>

        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px',
            maxHeight: '120px',
            overflowY: 'auto',
            padding: '4px',
            border: `1px solid ${c.border}`,
            borderRadius: '10px',
            bgcolor: c.surfaceAlt,
          }}
        >
          {VITA_CLASSICAL.map((shade) => {
            const isSelected = value.bodyShade === shade
            return (
              <button
                key={shade}
                type="button"
                disabled={disabled}
                onClick={() => setField('bodyShade', shade)}
                style={{
                  padding: '5px 11px',
                  borderRadius: '6px',
                  border: isSelected ? `2px solid ${c.primary}` : `1px solid ${c.border}`,
                  backgroundColor: isSelected ? c.primary : c.surface,
                  color: isSelected ? '#FFFFFF' : c.text,
                  fontWeight: isSelected ? 700 : 500,
                  fontSize: '0.8rem',
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  transition: 'all 0.12s ease',
                }}
              >
                {shade}
              </button>
            )
          })}
        </Box>
      </Box>

      {/* Grid of Stump Shade, Translucency, and Glaze Texture */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' }, gap: '12px' }}>
        {/* Stump Shade */}
        <div>
          <label className="hjm-label" style={{ fontSize: '0.82rem' }}>
            Stump / Prep Shade (ND)
          </label>
          <select
            className="hjm-input"
            disabled={disabled}
            value={value.stumpShade}
            onChange={(e) => setField('stumpShade', e.target.value)}
          >
            {STUMP_SHADES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Translucency */}
        <div>
          <label className="hjm-label" style={{ fontSize: '0.82rem' }}>
            Translucency Grade
          </label>
          <select
            className="hjm-input"
            disabled={disabled}
            value={value.translucency}
            onChange={(e) => setField('translucency', e.target.value)}
          >
            {TRANSLUCENCY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* Glaze & Surface Texture */}
        <div>
          <label className="hjm-label" style={{ fontSize: '0.82rem' }}>
            Surface Texture / Finish
          </label>
          <select
            className="hjm-input"
            disabled={disabled}
            value={value.glazeTexture}
            onChange={(e) => setField('glazeTexture', e.target.value)}
          >
            {TEXTURE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </Box>
    </Box>
  )
}

