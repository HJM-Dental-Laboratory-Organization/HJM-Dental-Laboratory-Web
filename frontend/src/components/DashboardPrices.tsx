import React, { useState } from 'react'
import { Box } from '@mui/material'
import { useTheme } from '../context/ThemeContext'

interface Product {
  product: string
  description: string
  unit: string
  price: string
}

const sampleProducts: Product[] = [
  {
    product: 'Flexible Denture',
    description: 'Full flexible denture a2',
    unit: 'pc',
    price: '₱3,500',
  },
  {
    product: 'Retainer',
    description: 'Invisible retainer',
    unit: 'pc',
    price: '₱1,200',
  },
  {
    product: 'Plastic Jacket',
    description: 'Unit plastic jacket a2',
    unit: 'pc',
    price: '₱1,800',
  },
  {
    product: 'Flexible Post',
    description: 'Post flexible a3.5',
    unit: 'pc',
    price: '₱900',
  },
]

const DashboardPrices: React.FC = () => {
  const { darkMode } = useTheme()
  const [products, setProducts] = useState<Product[]>(sampleProducts)
  const [currentPage, setCurrentPage] = useState(1)
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const itemsPerPage = 10

  const bgColor = darkMode ? '#0f1115' : '#f6f7fb'
  const panelColor = darkMode ? '#171a21' : '#ffffff'
  const panel2Color = darkMode ? '#1d222b' : '#f1f4f9'
  const textColor = darkMode ? '#e7ecf3' : '#101319'
  const borderColor = darkMode ? '#2a2f3a' : '#e5e7eb'
  const mutedColor = darkMode ? '#a8b0bd' : '#4b5563'
  const tableHeaderBg = darkMode ? '#1d222b' : '#f1f4f9'
  const tableRowBg = darkMode ? '#171a21' : '#ffffff'
  const tableRowAltBg = darkMode ? '#0f1115' : '#f1f4f9'

  // Filter and paginate products
  const filteredProducts = products.filter(
    (p) =>
      p.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.description.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage)

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor }}>
      {/* Welcome Card */}
      <Box
        sx={{
          display: 'flex',
          gap: '16px',
          marginBottom: '16px',
        }}
      >
        <Box
          sx={{
            bgcolor: panel2Color,
            border: `1px solid ${borderColor}`,
            borderRadius: '14px',
            padding: '18px 24px',
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
            flex: 1,
            minWidth: 0,
          }}
        >
          <Box>
            <p style={{ margin: '0 0 8px 0', fontSize: '15px', fontWeight: 500 }}>
              Welcome to Price List!
            </p>
            <Box sx={{ display: 'flex', gap: '24px', marginTop: '6px' }}>
              <Box>
                <div style={{ fontSize: '13px', color: mutedColor }}>Products</div>
                <b
                  style={{
                    fontSize: '18px',
                    color: '#2f7dff',
                    fontWeight: 700,
                    display: 'block',
                    marginTop: '2px',
                  }}
                >
                  {products.length}
                </b>
              </Box>
              <Box>
                <div style={{ fontSize: '13px', color: mutedColor }}>Updated</div>
                <b
                  style={{
                    fontSize: '18px',
                    color: '#2f7dff',
                    fontWeight: 700,
                    display: 'block',
                    marginTop: '2px',
                  }}
                >
                  2024
                </b>
              </Box>
            </Box>
          </Box>
          <img
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Ccircle cx='24' cy='24' r='20' fill='%23e7ecf3'/%3E%3C/svg%3E"
            alt="User"
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: panelColor,
              objectFit: 'cover',
            }}
          />
        </Box>
        <Box
          sx={{
            bgcolor: panel2Color,
            border: `1px solid ${borderColor}`,
            borderRadius: '14px',
            padding: '18px 24px',
            display: 'flex',
            alignItems: 'center',
            fontSize: '22px',
            fontWeight: 700,
            color: '#2f7dff',
            minWidth: '160px',
            justifyContent: 'center',
            whiteSpace: 'nowrap',
          }}
        >
          <span id="clock">--:--:--</span>
        </Box>
      </Box>

      {/* Price List Section */}
      <Box
        sx={{
          bgcolor: panel2Color,
          border: `1px solid ${borderColor}`,
          borderRadius: '14px',
          padding: '18px 24px',
          marginBottom: '16px',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            marginBottom: '12px',
            flexWrap: 'wrap',
          }}
        >
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, letterSpacing: '0.3px' }}>
            Product Prices
          </h3>
          <Box sx={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value)
                setCurrentPage(1)
              }}
              disabled={isLoading}
              style={{
                flex: 1,
                maxWidth: '300px',
                padding: '8px 14px',
                borderRadius: '999px',
                border: `1px solid ${borderColor}`,
                background: panelColor,
                color: textColor,
                outline: 'none',
                fontFamily: 'inherit',
                fontSize: '14px',
                transition: 'border-color 0.2s',
                opacity: isLoading ? 0.5 : 1,
                cursor: isLoading ? 'not-allowed' : 'text',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#2f7dff'
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = borderColor
              }}
            />
            <span style={{ fontSize: '12px', color: mutedColor, whiteSpace: 'nowrap' }}>
              {filteredProducts.length} items
            </span>
          </Box>
        </Box>

        {error && (
          <Box
            sx={{
              padding: '16px',
              marginBottom: '16px',
              backgroundColor: darkMode ? 'rgba(255, 77, 79, 0.08)' : 'rgba(255, 77, 79, 0.06)',
              border: '1px solid #ff4d4f',
              borderRadius: '8px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ color: '#ff4d4f', fontSize: '14px', fontWeight: 500 }}>
              Error loading products: {error}
            </div>
            <button
              onClick={() => setError(null)}
              style={{
                padding: '6px 12px',
                backgroundColor: '#ff4d4f',
                color: '#ffffff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 500,
                transition: 'opacity 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '0.8'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '1'
              }}
            >
              Dismiss
            </button>
          </Box>
        )}

        {isLoading ? (
          <Box sx={{ padding: '48px 24px', textAlign: 'center' }}>
            <div
              style={{ fontSize: '16px', fontWeight: 600, color: textColor, marginBottom: '8px' }}
            >
              Loading products...
            </div>
            <div style={{ fontSize: '14px', color: mutedColor, marginBottom: '16px' }}>
              Please wait while we fetch the price list
            </div>
            <Box sx={{ marginTop: '16px' }}>
              <div
                style={{
                  display: 'inline-block',
                  width: '40px',
                  height: '40px',
                  border: `3px solid ${panel2Color}`,
                  borderTop: '3px solid #2f7dff',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite',
                }}
              />
              <style>{`
                @keyframes spin {
                  0% { transform: rotate(0deg); }
                  100% { transform: rotate(360deg); }
                }
              `}</style>
            </Box>
          </Box>
        ) : (
          <>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                marginBottom: '12px',
              }}
            >
              <thead>
                <tr>
                  {['Product', 'Description', 'Unit', 'Price'].map((header) => (
                    <th
                      key={header}
                      style={{
                        border: `1px solid ${borderColor}`,
                        padding: '8px 10px',
                        textAlign: 'left',
                        fontSize: '13px',
                        background: panel2Color,
                        color: mutedColor,
                        fontWeight: 600,
                      }}
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginatedProducts.map((product, idx) => (
                  <tr
                    key={idx}
                    style={{
                      backgroundColor: panelColor,
                      transition: 'background-color 0.2s ease',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = darkMode ? '#1f2530' : '#f5f6f8'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = panelColor
                    }}
                  >
                    <td
                      style={{
                        border: `1px solid ${borderColor}`,
                        padding: '8px 10px',
                        textAlign: 'left',
                        fontSize: '13px',
                        color: textColor,
                      }}
                    >
                      {product.product}
                    </td>
                    <td
                      style={{
                        border: `1px solid ${borderColor}`,
                        padding: '8px 10px',
                        textAlign: 'left',
                        fontSize: '13px',
                        color: textColor,
                      }}
                    >
                      {product.description}
                    </td>
                    <td
                      style={{
                        border: `1px solid ${borderColor}`,
                        padding: '8px 10px',
                        textAlign: 'left',
                        fontSize: '13px',
                        color: textColor,
                      }}
                    >
                      {product.unit}
                    </td>
                    <td
                      style={{
                        border: `1px solid ${borderColor}`,
                        padding: '8px 10px',
                        textAlign: 'left',
                        fontSize: '13px',
                        color: textColor,
                        fontWeight: 600,
                      }}
                    >
                      {product.price}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {paginatedProducts.length === 0 && (
              <Box sx={{ textAlign: 'center', padding: '24px', color: mutedColor }}>
                <p style={{ margin: 0, fontSize: '14px' }}>
                  {filteredProducts.length === 0
                    ? 'No products found matching your search'
                    : 'No products available'}
                </p>
              </Box>
            )}

            {totalPages > 1 && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '8px',
                  marginTop: '16px',
                  paddingTop: '12px',
                  borderTop: `1px solid ${borderColor}`,
                }}
              >
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: currentPage === 1 ? panel2Color : '#2f7dff',
                    color: currentPage === 1 ? mutedColor : '#ffffff',
                    border: `1px solid ${borderColor}`,
                    borderRadius: '6px',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    fontSize: '12px',
                    fontWeight: 500,
                    transition: 'all 0.2s',
                  }}
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    style={{
                      padding: '6px 10px',
                      backgroundColor: currentPage === page ? '#2f7dff' : panel2Color,
                      color: currentPage === page ? '#ffffff' : textColor,
                      border: `1px solid ${borderColor}`,
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 500,
                      transition: 'all 0.2s',
                    }}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: currentPage === totalPages ? panel2Color : '#2f7dff',
                    color: currentPage === totalPages ? mutedColor : '#ffffff',
                    border: `1px solid ${borderColor}`,
                    borderRadius: '6px',
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    fontSize: '12px',
                    fontWeight: 500,
                    transition: 'all 0.2s',
                  }}
                >
                  Next
                </button>
              </Box>
            )}
          </>
        )}
      </Box>

      <Box sx={{ marginTop: '16px', color: mutedColor, fontSize: '12px', textAlign: 'center' }}>
        © HJM Dental Laboratory · v1.0
      </Box>
    </Box>
  )
}

export default DashboardPrices
