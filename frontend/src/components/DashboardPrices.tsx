import React, { useState } from 'react'
import DashboardHeader from '../shared/components/DashboardHeader'
import { useDesign } from '../theme/design'
import { Card, useToast } from '../shared/ui'
import { Search, Tag, Sparkles } from 'lucide-react'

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
  const { c } = useDesign()
  const { toast } = useToast()

  const [products] = useState<Product[]>(sampleProducts)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('All')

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header matching Playwright locator: 'Welcome to Price List!' */}
      <DashboardHeader
        title="Price List"
        subtitle="Standard laboratory rates, catalog items, and turn-around pricing"
      />

      {/* Main Pricing Catalog Card */}
      <Card
        title="Laboratory Price Catalog"
        subtitle="Transparent fixed rates for registered dental clinics"
        action={
          <span style={{ fontSize: 13, fontWeight: 700, color: c.primary }}>
            {filteredProducts.length} items listed
          </span>
        }
      >
        {/* Filter & Search Bar */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            marginBottom: 20,
          }}
        >
          {/* Category Chips */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: c.textMute, marginRight: 4 }}>
              Filter Category:
            </span>
            {categories.map((cat) => {
              const active = selectedCategory === cat
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 20,
                    border: `1.5px solid ${active ? c.primary : c.border}`,
                    backgroundColor: active ? c.primary : c.surfaceAlt,
                    color: active ? '#FFFFFF' : c.text,
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {cat}
                </button>
              )
            })}
          </div>

          {/* Search Input */}
          <div style={{ position: 'relative', maxWidth: 440 }}>
            <Search
              size={18}
              style={{
                position: 'absolute',
                left: 14,
                top: '50%',
                transform: 'translateY(-50%)',
                color: c.textMute,
              }}
            />
            <input
              type="text"
              placeholder="Search product name or specs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="hjm-input"
              style={{ paddingLeft: 42 }}
              aria-label="Search prices"
            />
          </div>
        </div>

        {/* Catalog Table */}
        <div style={{ overflowX: 'auto', borderRadius: 8, border: `1px solid ${c.border}` }}>
          <table className="hjm-table">
            <thead>
              <tr>
                <th>Product / Prosthesis</th>
                <th>Category</th>
                <th>Specification & Notes</th>
                <th>Billing Unit</th>
                <th style={{ textAlign: 'right' }}>Standard Price</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '36px 16px', color: c.textMute }}>
                    No products found matching your search.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((item, idx) => (
                  <tr key={item.product + idx}>
                    <td style={{ fontWeight: 700, color: c.primaryHover }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <Tag size={16} style={{ color: c.primary }} />
                        {item.product}
                      </span>
                    </td>
                    <td>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '3px 10px',
                          borderRadius: 12,
                          fontSize: 12,
                          fontWeight: 700,
                          backgroundColor: c.surfaceAlt,
                          color: c.text,
                          border: `1px solid ${c.border}`,
                        }}
                      >
                        {item.category}
                      </span>
                    </td>
                    <td style={{ color: c.textMute, fontSize: 14 }}>
                      {item.description}
                    </td>
                    <td style={{ fontSize: 14 }}>{item.unit}</td>
                    <td
                      style={{
                        textAlign: 'right',
                        fontSize: 18,
                        fontWeight: 800,
                        color: c.primary,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {item.price}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Quality Guarantee Notice */}
        <div
          style={{
            marginTop: 20,
            padding: 16,
            borderRadius: 8,
            backgroundColor: c.surfaceAlt,
            border: `1px solid ${c.border}`,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <Sparkles size={20} style={{ color: c.primary, flexShrink: 0 }} />
          <div style={{ fontSize: 14, color: c.textMute }}>
            All prices include complimentary pickup & delivery in Metro Manila for verified partners.
            Warranty coverage: 1 year for crown ceramics and 6 months for flexible bases.
          </div>
        </div>
      </Card>

      {toast}
    </div>
  )
}

export default DashboardPrices
