import React, { useState } from 'react'
import { Box, Tooltip } from '@mui/material'
import { useTheme } from '../context/ThemeContext'
import DashboardHeader from '../shared/components/DashboardHeader'
import { Search, Tag, FileText, CheckCircle2 } from 'lucide-react'

export interface Product {
  product: string
  description: string
  unit: string
  price: string
  category: 'Dentures' | 'Retainers' | 'Crowns' | 'Posts'
}

const sampleProducts: Product[] = [
  {
    product: 'Flexible Denture',
    description: 'Full flexible upper or lower denture (Shade A2/A3)',
    unit: 'Per Piece',
    price: '₱3,500',
    category: 'Dentures',
  },
  {
    product: 'Invisible Retainer',
    description: 'Clear vacuum-formed orthodontic retainer (Upper/Lower)',
    unit: 'Per Piece',
    price: '₱1,200',
    category: 'Retainers',
  },
  {
    product: 'Plastic Jacket Crown',
    description: 'Unit acrylic plastic jacket crown with natural finish',
    unit: 'Per Unit',
    price: '₱1,800',
    category: 'Crowns',
  },
  {
    product: 'Flexible Post',
    description: 'Post flexible fiberglass core build-up (Shade A3.5)',
    unit: 'Per Piece',
    price: '₱900',
    category: 'Posts',
  },
  {
    product: 'Porcelain Fused to Metal (PFM)',
    description: 'Standard high-strength metal ceramic crown',
    unit: 'Per Unit',
    price: '₱2,800',
    category: 'Crowns',
  },
  {
    product: 'Full Zirconia Crown',
    description: 'Monolithic translucent zirconia crown with high durability',
    unit: 'Per Unit',
    price: '₱4,500',
    category: 'Crowns',
  },
  {
    product: 'Hawley Retainer',
    description: 'Custom acrylic plate with stainless steel labial bow',
    unit: 'Per Piece',
    price: '₱1,600',
    category: 'Retainers',
  },
  {
    product: 'Denture Reline / Repair',
    description: 'Hard or soft acrylic base relining and crack repair',
    unit: 'Per Arch',
    price: '₱1,100',
    category: 'Dentures',
  },
]

const DashboardPrices: React.FC = () => {
  const { darkMode } = useTheme()
  const [products] = useState<Product[]>(sampleProducts)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('All')

  const bgColor = darkMode ? '#0b0f19' : '#f8fafc'
  const panelColor = darkMode ? '#131b2e' : '#ffffff'
  const panel2Color = darkMode ? '#1e293b' : '#f1f5f9'
  const textColor = darkMode ? '#ffffff' : '#0f172a'
  const borderColor = darkMode ? '#334155' : '#cbd5e1'
  const mutedColor = darkMode ? '#94a3b8' : '#475569'

  const categories = ['All', 'Dentures', 'Retainers', 'Crowns', 'Posts']

  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory
    const matchesSearch =
      searchTerm === '' ||
      p.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.description.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesCategory && matchesSearch
  })

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor }}>
      {/* Header matching Playwright locator */}
      <DashboardHeader
        title="Price List"
        subtitle="Standard dental laboratory service fees and product catalog"
        stats={[
          { label: 'Total Services', value: products.length, color: '#38bdf8' },
          { label: 'Categories', value: 4, color: '#10b981' },
          { label: 'Updated', value: '2026', color: '#f59e0b' },
        ]}
      />

      {/* Search & Category Filter Toolbar */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `2px solid ${borderColor}`,
          borderRadius: '16px',
          padding: '18px 22px',
          marginBottom: '24px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          boxShadow: '0 4px 14px rgba(0,0,0,0.06)',
        }}
      >
        {/* Search Input */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            bgcolor: panel2Color,
            border: `2px solid ${borderColor}`,
            borderRadius: '10px',
            padding: '10px 16px',
            flex: 1,
            maxWidth: '420px',
            minWidth: '260px',
          }}
        >
          <Search size={20} color={mutedColor} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search products or descriptions..."
            style={{
              border: 'none',
              background: 'transparent',
              color: textColor,
              fontSize: '15px',
              fontWeight: 600,
              outline: 'none',
              width: '100%',
            }}
          />
        </Box>

        {/* Category Filter Pills */}
        <Box sx={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '10px 18px',
                borderRadius: '10px',
                border: `2px solid ${selectedCategory === cat ? '#2563eb' : borderColor}`,
                background: selectedCategory === cat ? '#2563eb' : panel2Color,
                color: selectedCategory === cat ? '#ffffff' : textColor,
                fontSize: '14px',
                fontWeight: 800,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {cat}
            </button>
          ))}
        </Box>
      </Box>

      {/* Product Cards Grid - High Contrast for Elderly Users */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
          gap: '20px',
        }}
      >
        {filteredProducts.map((p, idx) => (
          <Box
            key={idx}
            sx={{
              bgcolor: panelColor,
              border: `2px solid ${borderColor}`,
              borderTop: '6px solid #2563eb',
              borderRadius: '14px',
              padding: '22px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '14px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              transition: 'all 0.2s ease',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 24px rgba(37,99,235,0.18)',
                borderColor: '#2563eb',
              },
            }}
          >
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <Box
                  sx={{
                    fontSize: '12px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    color: '#38bdf8',
                    letterSpacing: '0.5px',
                  }}
                >
                  {p.category}
                </Box>
                <Box
                  sx={{
                    bgcolor: panel2Color,
                    border: `1.5px solid ${borderColor}`,
                    borderRadius: '6px',
                    padding: '2px 8px',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: mutedColor,
                  }}
                >
                  {p.unit}
                </Box>
              </Box>

              <Box sx={{ fontSize: '18px', fontWeight: 800, color: textColor, marginBottom: '6px' }}>
                {p.product}
              </Box>
              <Box sx={{ fontSize: '14px', color: mutedColor, lineHeight: 1.5 }}>
                {p.description}
              </Box>
            </Box>

            <Box
              sx={{
                borderTop: `1.5px solid ${borderColor}`,
                paddingTop: '14px',
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
              }}
            >
              <Box sx={{ fontSize: '13px', fontWeight: 700, color: mutedColor }}>
                Standard Fee:
              </Box>
              <Box
                sx={{
                  fontSize: '24px',
                  fontWeight: 900,
                  color: '#10b981',
                  letterSpacing: '0.5px',
                }}
              >
                {p.price}
              </Box>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  )
}

export default DashboardPrices
