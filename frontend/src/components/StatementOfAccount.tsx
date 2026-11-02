import React, { useState, useEffect } from 'react'
import { Box } from '@mui/material'
import { clinicService, jobOrderService } from '../services'
import { useTheme } from '../context/ThemeContext'

interface Transaction {
  id: number
  date: string
  description: string
  type: 'debit' | 'credit'
  amount: number
  balance: number
}

interface ClinicAccount {
  clinicID: number
  clinicName: string
  accountNumber: string
  openingBalance: number
  totalDebits: number
  totalCredits: number
  currentBalance: number
}

const StatementOfAccount: React.FC = () => {
  const { darkMode } = useTheme()
  const [accounts, setAccounts] = useState<ClinicAccount[]>([])
  const [selectedClinic, setSelectedClinic] = useState<ClinicAccount | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [filterType, setFilterType] = useState<'all' | 'debit' | 'credit'>('all')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    async function fetchAccounts() {
      try {
        const clinicsRes = await clinicService.getAll()
        const clinics = clinicsRes.value || []
        const mappedAccounts = clinics.map((c: any, idx: number) => ({
          clinicID: c.clinicID,
          clinicName: c.clinicName,
          accountNumber: `ACC-${String(c.clinicID).padStart(3, '0')}`,
          openingBalance: 0,
          totalDebits: 0,
          totalCredits: 0,
          currentBalance: 0,
        }))
        setAccounts(mappedAccounts)
        if (mappedAccounts.length > 0) setSelectedClinic(mappedAccounts[0])
      } catch (err) {
        console.error('Error fetching accounts:', err)
      }
    }
    fetchAccounts()
  }, [])

  useEffect(() => {
    async function fetchTransactions() {
      if (!selectedClinic) return
      try {
        const jobOrdersRes = await jobOrderService.getAll()
        const jobOrders = jobOrdersRes.value || []
        const mappedTransactions: Transaction[] = jobOrders
          .filter((j: any) => j.clinicID === selectedClinic.clinicID)
          .map((j: any, idx: number) => ({
            id: j.jobOrderID,
            date: j.dateAdded || '',
            description: j.jobOrderDescription || '',
            type: 'debit',
            amount: j.jobOrderPrice || 0,
            balance: 0,
          }))
        setTransactions(mappedTransactions)
      } catch (err) {
        console.error('Error fetching transactions:', err)
      }
    }
    fetchTransactions()
  }, [selectedClinic])

  const bgColor = darkMode ? '#0f1115' : '#f6f7fb'
  const panelColor = darkMode ? '#171a21' : '#ffffff'
  const panel2Color = darkMode ? '#1d222b' : '#f1f4f9'
  const textColor = darkMode ? '#e7ecf3' : '#101319'
  const borderColor = darkMode ? '#2a2f3a' : '#e5e7eb'
  const mutedColor = darkMode ? '#a8b0bd' : '#4b5563'
  const tableHeaderBg = darkMode ? '#1d222b' : '#f1f4f9'
  const tableRowBg = darkMode ? '#171a21' : '#ffffff'
  const tableRowAltBg = darkMode ? '#0f1115' : '#f1f4f9'

  const filteredTransactions = transactions
    .filter((t) => {
      const matchesType = filterType === 'all' || t.type === filterType
      const matchesSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase())
      return matchesType && matchesSearch
    })
    .slice(0, 20)

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor, padding: '24px' }}>
      {/* Account Selection and Summary */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr 1fr',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        <Box
          sx={{
            bgcolor: panelColor,
            border: `1px solid ${borderColor}`,
            borderRadius: '14px',
            padding: '18px 20px',
          }}
        >
          <label
            style={{
              display: 'block',
              fontSize: '12px',
              color: mutedColor,
              marginBottom: '8px',
              fontWeight: 500,
            }}
          >
            Select Clinic Account
          </label>
          <select
            value={selectedClinic ? selectedClinic.clinicID : ''}
            onChange={(e) => {
              const clinic = accounts.find((c) => c.clinicID === parseInt(e.target.value))
              if (clinic) setSelectedClinic(clinic)
            }}
            style={{
              width: '100%',
              padding: '8px 12px',
              backgroundColor: panel2Color,
              border: `1px solid ${borderColor}`,
              borderRadius: '6px',
              color: textColor,
              fontFamily: 'inherit',
              fontSize: '13px',
              boxSizing: 'border-box',
            }}
          >
            {accounts.map((acc) => (
              <option key={acc.clinicID} value={acc.clinicID}>
                {acc.clinicName} ({acc.accountNumber})
              </option>
            ))}
          </select>
        </Box>

        <Box
          sx={{
            bgcolor: panel2Color,
            border: `1px solid ${borderColor}`,
            borderRadius: '14px',
            padding: '18px 20px',
          }}
        >
          <div
            style={{ fontSize: '12px', color: mutedColor, marginBottom: '6px', fontWeight: 500 }}
          >
            Opening Balance
          </div>
          <b style={{ fontSize: '18px', color: '#2f7dff', fontWeight: 700 }}>
            {selectedClinic ? `₱${selectedClinic.openingBalance.toLocaleString('en-PH')}` : '₱0.00'}
          </b>
        </Box>

        <Box
          sx={{
            bgcolor: panel2Color,
            border: `1px solid ${borderColor}`,
            borderRadius: '14px',
            padding: '18px 20px',
          }}
        >
          <div
            style={{ fontSize: '12px', color: mutedColor, marginBottom: '6px', fontWeight: 500 }}
          >
            Total Credits
          </div>
          <b style={{ fontSize: '18px', color: '#39d98a', fontWeight: 700 }}>
            {selectedClinic ? `₱${selectedClinic.totalCredits.toLocaleString('en-PH')}` : '₱0.00'}
          </b>
        </Box>

        <Box
          sx={{
            bgcolor: panel2Color,
            border: `1px solid ${borderColor}`,
            borderRadius: '14px',
            padding: '18px 20px',
          }}
        >
          <div
            style={{ fontSize: '12px', color: mutedColor, marginBottom: '6px', fontWeight: 500 }}
          >
            Current Balance
          </div>
          <b style={{ fontSize: '18px', color: '#2f7dff', fontWeight: 700 }}>
            {selectedClinic ? `₱${selectedClinic.currentBalance.toLocaleString('en-PH')}` : '₱0.00'}
          </b>
        </Box>
      </Box>

      {/* Account Details Card */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: '14px',
          padding: '24px',
          marginBottom: '24px',
        }}
      >
        <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 600 }}>Account Details</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
          <div>
            <div
              style={{ fontSize: '12px', color: mutedColor, marginBottom: '6px', fontWeight: 500 }}
            >
              Clinic Name
            </div>
            <div style={{ fontSize: '14px', fontWeight: 500 }}>
              {selectedClinic ? selectedClinic.clinicName : '—'}
            </div>
          </div>
          <div>
            <div
              style={{ fontSize: '12px', color: mutedColor, marginBottom: '6px', fontWeight: 500 }}
            >
              Account Number
            </div>
            <div style={{ fontSize: '14px', fontWeight: 500 }}>
              {selectedClinic ? selectedClinic.accountNumber : '—'}
            </div>
          </div>
          <div>
            <div
              style={{ fontSize: '12px', color: mutedColor, marginBottom: '6px', fontWeight: 500 }}
            >
              Total Debits
            </div>
            <div style={{ fontSize: '14px', fontWeight: 500, color: '#ff4d4f' }}>
              {selectedClinic ? `₱${selectedClinic.totalDebits.toLocaleString('en-PH')}` : '₱0.00'}
            </div>
          </div>
        </div>
      </Box>

      {/* Filter and Search */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: '14px',
          padding: '16px 20px',
          marginBottom: '24px',
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setFilterType('all')}
            style={{
              padding: '6px 12px',
              backgroundColor: filterType === 'all' ? '#2f7dff' : panel2Color,
              color: filterType === 'all' ? '#ffffff' : textColor,
              border: `1px solid ${borderColor}`,
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 500,
              transition: 'all 0.2s',
            }}
          >
            All
          </button>
          <button
            onClick={() => setFilterType('debit')}
            style={{
              padding: '6px 12px',
              backgroundColor: filterType === 'debit' ? '#ff4d4f' : panel2Color,
              color: filterType === 'debit' ? '#ffffff' : textColor,
              border: `1px solid ${borderColor}`,
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 500,
              transition: 'all 0.2s',
            }}
          >
            Debits
          </button>
          <button
            onClick={() => setFilterType('credit')}
            style={{
              padding: '6px 12px',
              backgroundColor: filterType === 'credit' ? '#39d98a' : panel2Color,
              color: filterType === 'credit' ? '#ffffff' : textColor,
              border: `1px solid ${borderColor}`,
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 500,
              transition: 'all 0.2s',
            }}
          >
            Credits
          </button>
        </div>
        <input
          type="text"
          placeholder="Search transactions..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            flex: 1,
            minWidth: '200px',
            padding: '8px 12px',
            backgroundColor: panel2Color,
            border: `1px solid ${borderColor}`,
            borderRadius: '6px',
            color: textColor,
            fontFamily: 'inherit',
            fontSize: '13px',
            boxSizing: 'border-box',
          }}
        />
        <button
          style={{
            padding: '8px 16px',
            backgroundColor: '#2f7dff',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '13px',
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
          Export
        </button>
      </Box>

      {/* Transactions Table */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: '14px',
          overflow: 'hidden',
        }}
      >
        {filteredTransactions.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: tableHeaderBg }}>
                <th
                  style={{
                    padding: '12px 16px',
                    textAlign: 'left',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: mutedColor,
                    borderBottom: `1px solid ${borderColor}`,
                  }}
                >
                  Date
                </th>
                <th
                  style={{
                    padding: '12px 16px',
                    textAlign: 'left',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: mutedColor,
                    borderBottom: `1px solid ${borderColor}`,
                  }}
                >
                  Description
                </th>
                <th
                  style={{
                    padding: '12px 16px',
                    textAlign: 'right',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: mutedColor,
                    borderBottom: `1px solid ${borderColor}`,
                  }}
                >
                  Debit
                </th>
                <th
                  style={{
                    padding: '12px 16px',
                    textAlign: 'right',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: mutedColor,
                    borderBottom: `1px solid ${borderColor}`,
                  }}
                >
                  Credit
                </th>
                <th
                  style={{
                    padding: '12px 16px',
                    textAlign: 'right',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: mutedColor,
                    borderBottom: `1px solid ${borderColor}`,
                  }}
                >
                  Balance
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((transaction, index) => (
                <tr
                  key={transaction.id}
                  style={{
                    backgroundColor: index % 2 === 0 ? tableRowBg : tableRowAltBg,
                    borderBottom: `1px solid ${borderColor}`,
                    transition: 'background-color 0.2s ease',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = darkMode ? '#1f2530' : '#f5f6f8'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor =
                      index % 2 === 0 ? tableRowBg : tableRowAltBg
                  }}
                >
                  <td
                    style={{
                      padding: '12px 16px',
                      fontSize: '13px',
                      color: textColor,
                      borderRight: `1px solid ${borderColor}`,
                    }}
                  >
                    {transaction.date}
                  </td>
                  <td
                    style={{
                      padding: '12px 16px',
                      fontSize: '13px',
                      color: textColor,
                      borderRight: `1px solid ${borderColor}`,
                      maxWidth: '400px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {transaction.description}
                  </td>
                  <td
                    style={{
                      padding: '12px 16px',
                      fontSize: '13px',
                      textAlign: 'right',
                      color: transaction.type === 'debit' ? '#ff4d4f' : mutedColor,
                      fontWeight: transaction.type === 'debit' ? 600 : 400,
                      borderRight: `1px solid ${borderColor}`,
                    }}
                  >
                    {transaction.type === 'debit'
                      ? `₱${transaction.amount.toLocaleString('en-PH')}`
                      : '—'}
                  </td>
                  <td
                    style={{
                      padding: '12px 16px',
                      fontSize: '13px',
                      textAlign: 'right',
                      color: transaction.type === 'credit' ? '#39d98a' : mutedColor,
                      fontWeight: transaction.type === 'credit' ? 600 : 400,
                      borderRight: `1px solid ${borderColor}`,
                    }}
                  >
                    {transaction.type === 'credit'
                      ? `₱${transaction.amount.toLocaleString('en-PH')}`
                      : '—'}
                  </td>
                  <td
                    style={{
                      padding: '12px 16px',
                      fontSize: '13px',
                      textAlign: 'right',
                      fontWeight: 600,
                      color: '#2f7dff',
                    }}
                  >
                    ₱{transaction.balance.toLocaleString('en-PH')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <Box sx={{ padding: '48px 24px', textAlign: 'center' }}>
            <div
              style={{ fontSize: '16px', fontWeight: 600, color: textColor, marginBottom: '8px' }}
            >
              No transactions yet
            </div>
            <div style={{ fontSize: '14px', color: mutedColor }}>
              {accounts.length === 0
                ? 'No clinic accounts available'
                : 'This clinic has no transactions'}
            </div>
          </Box>
        )}
      </Box>

      {/* Summary Footer */}
      {filteredTransactions.length > 0 && (
        <Box
          sx={{
            bgcolor: panelColor,
            border: `1px solid ${borderColor}`,
            borderRadius: '14px',
            padding: '16px 20px',
            marginTop: '16px',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '24px',
          }}
        >
          <div>
            <div style={{ fontSize: '12px', color: mutedColor, marginBottom: '4px' }}>
              Total Debits
            </div>
            <div style={{ fontSize: '16px', fontWeight: 600, color: '#ff4d4f' }}>
              ₱
              {filteredTransactions
                .filter((t) => t.type === 'debit')
                .reduce((sum, t) => sum + t.amount, 0)
                .toLocaleString('en-PH')}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '12px', color: mutedColor, marginBottom: '4px' }}>
              Total Credits
            </div>
            <div style={{ fontSize: '16px', fontWeight: 600, color: '#39d98a' }}>
              ₱
              {filteredTransactions
                .filter((t) => t.type === 'credit')
                .reduce((sum, t) => sum + t.amount, 0)
                .toLocaleString('en-PH')}
            </div>
          </div>
        </Box>
      )}
    </Box>
  )
}

export default StatementOfAccount
