import React, { useState } from 'react'
import { Box } from '@mui/material'
import { Search, Clock, ShieldCheck, Sparkles, Layers } from 'lucide-react'
import { useDesign } from '../../theme/design'

interface CatalogProduct {
  id: string
  name: string
  category: 'Fixed' | 'Removable' | 'Implant' | 'Appliance'
  material: string
  turnaroundDays: number
  warrantyYears: number
  price: number
  description: string
}

const PRODUCTS: CatalogProduct[] = [
  {
    id: 'p-1',
    name: 'Zirconia 3D Multi-Layer (Full Contour)',
    category: 'Fixed',
    material: 'Ultra-translucent multi-layered zirconia (1100 MPa)',
    turnaroundDays: 4,
    warrantyYears: 5,
    price: 3200,
    description: 'Natural optical gradation with lifelike incisal translucency. Ideal for both anterior and posterior crowns.',
  },
  {
    id: 'p-2',
    name: 'IPS e.max Press Crown / Veneer',
    category: 'Fixed',
    material: 'Lithium Disilicate Glass Ceramic (500 MPa)',
    turnaroundDays: 4,
    warrantyYears: 5,
    price: 3500,
    description: 'Gold-standard aesthetics for anterior smile makeovers, laminate veneers, and inlays/onlays.',
  },
  {
    id: 'p-3',
    name: 'Porcelain-Fused-to-Metal (PFM / Co-Cr)',
    category: 'Fixed',
    material: 'Biocompatible Cobalt-Chromium alloy with feldspathic porcelain',
    turnaroundDays: 5,
    warrantyYears: 3,
    price: 2500,
    description: 'Classic high-strength restoration for long-span posterior bridges and bruxist patients.',
  },
  {
    id: 'p-4',
    name: 'Screw-Retained Custom Zirconia Implant Crown',
    category: 'Implant',
    material: 'Custom titanium interface + monolithic zirconia crown',
    turnaroundDays: 7,
    warrantyYears: 7,
    price: 6500,
    description: 'Precision milled emergence profile with access hole placement. Compatible with Straumann, Osstem, Nobel, etc.',
  },
  {
    id: 'p-5',
    name: 'Valplast Flexible Partial Denture',
    category: 'Removable',
    material: 'Thermoplastic nylon resin (monomer-free)',
    turnaroundDays: 5,
    warrantyYears: 2,
    price: 6800,
    description: 'Lightweight, unbreakable, tissue-colored clasps offering exceptional patient comfort and aesthetics.',
  },
  {
    id: 'p-6',
    name: 'Complete Acrylic Denture (High Impact)',
    category: 'Removable',
    material: 'Lucitone 199 high-impact acrylic + multi-layer composite teeth',
    turnaroundDays: 6,
    warrantyYears: 2,
    price: 8500,
    description: 'Premium festooned and stippled gingival reproduction with high fracture resistance.',
  },
  {
    id: 'p-7',
    name: 'Hard / Soft Dual-Laminate Nightguard',
    category: 'Appliance',
    material: 'Dual-layer thermoformed copolyester (soft inner / hard outer)',
    turnaroundDays: 3,
    warrantyYears: 1,
    price: 2200,
    description: 'Relieves bruxism, protects restorations, and prevents TMJ strain. Comfortable fit without acrylic monomer smell.',
  },
]

export const PriceCatalogView: React.FC = () => {
  const { c, fonts } = useDesign()
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [search, setSearch] = useState('')

  const filtered = PRODUCTS.filter((p) => {
    const matchCat = activeCategory === 'all' || p.category === activeCategory
    const matchSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.material.toLowerCase().includes(search.toLowerCase()) ||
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
            placeholder="Search prosthesis products, materials..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Box>

        <Box sx={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: 'All Products' },
            { id: 'Fixed', label: 'Crown & Bridge' },
            { id: 'Removable', label: 'Dentures' },
            { id: 'Implant', label: 'Implants' },
            { id: 'Appliance', label: 'Appliances / Guards' },
          ].map((cat) => {
            const active = activeCategory === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '20px',
                  border: active ? `1px solid ${c.primary}` : `1px solid ${c.border}`,
                  backgroundColor: active ? c.primary : c.surfaceAlt,
                  color: active ? '#FFFFFF' : c.textSoft,
                  fontSize: '0.82rem',
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer',
                }}
              >
                {cat.label}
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
                    {item.material}
                  </Box>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Box sx={{ fontSize: '1.25rem', fontWeight: 800, color: c.text, fontFamily: fonts.display }}>
                    ₱{item.price.toLocaleString()}
                  </Box>
                  <Box sx={{ fontSize: '0.72rem', color: c.textMute }}>per unit</Box>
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
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <ShieldCheck size={14} style={{ color: c.success }} />
                <strong>{item.warrantyYears} Year Warranty</strong>
              </span>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  )
}

