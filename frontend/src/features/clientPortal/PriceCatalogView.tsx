import React, { useState } from 'react'
import { Box } from '@mui/material'
import { Search, Clock } from 'lucide-react'
import { useDesign } from '../../theme/design'
import {
  LAB_SERVICES,
  LAB_SERVICE_CATEGORIES,
} from '../../shared/constants/labServices'

export const PriceCatalogView: React.FC = () => {
  const { c, fonts } = useDesign()
  const [activeCategory, setActiveCategory] = useState<string>('All')
  const [search, setSearch] = useState('')

  const filtered = LAB_SERVICES.filter((p) => {
    const matchCat = activeCategory === 'All' || p.category === activeCategory
    const matchSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Controls Bar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          bgcolor: c.surface,
          p: '16px 20px',
          borderRadius: '16px',
          border: `1px solid ${c.border}`,
          boxShadow: c.shadow,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '240px' }}>
          <Search size={18} style={{ color: c.textSoft }} />
          <input
            type="text"
            className="hjm-input"
            style={{ border: 'none', background: 'transparent' }}
            placeholder="Search dental laboratory services..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Box>

        <Box sx={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {LAB_SERVICE_CATEGORIES.map((cat) => {
            const active = activeCategory === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                style={{
                  padding: '6px 14px',
                  minHeight: '36px',
                  borderRadius: '20px',
                  border: active ? `1px solid ${c.primary}` : `1px solid ${c.border}`,
                  backgroundColor: active ? c.primary : c.surfaceAlt,
                  color: active ? '#FFFFFF' : c.textSoft,
                  fontSize: '0.82rem',
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer',
                }}
              >
                {cat}
              </button>
            )
          })}
        </Box>
      </Box>

      {/* Product Cards Grid */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: '16px' }}>
        {filtered.map((item) => (
          <Box
            key={item.id}
            sx={{
              bgcolor: c.surface,
              borderRadius: '16px',
              border: `1px solid ${c.border}`,
              p: '20px 22px',
              boxShadow: c.shadow,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '14px',
            }}
          >
            <div>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
                <Box>
                  <Box sx={{ fontWeight: 700, fontSize: '1.05rem', color: c.text, fontFamily: fonts.display }}>
                    {item.name}
                  </Box>
                  <Box sx={{ fontSize: '0.78rem', color: c.primary, fontWeight: 600, mt: '2px' }}>
                    {item.category}
                  </Box>
                </Box>
                <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                  <Box sx={{ fontSize: '1.25rem', fontWeight: 800, color: c.text, fontFamily: fonts.display }}>
                    ₱{item.price.toLocaleString()}
                  </Box>
                  <Box sx={{ fontSize: '0.72rem', color: c.textMute }}>{item.unit}</Box>
                </Box>
              </Box>

              <Box sx={{ fontSize: '0.84rem', color: c.textSoft, mt: '10px', lineHeight: 1.5 }}>
                {item.description}
              </Box>
            </div>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                pt: '12px',
                borderTop: `1px solid ${c.border}`,
                fontSize: '0.78rem',
                color: c.textSoft,
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Clock size={14} style={{ color: c.info }} />
                <strong>{item.turnaroundDays} working days</strong>
              </span>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  )
}
