import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { Box } from '@mui/material'
import { Plus, Download, Search, CreditCard } from 'lucide-react'
import DashboardHeader from '../shared/components/DashboardHeader'
import { clientService, jobOrderService } from '../services'
import { api } from '../services/axiosInstance'
import { useDesign } from '../theme/design'
import { LAB_SERVICES } from '../shared/constants/labServices'
import { formatShortDate } from '../shared/utils/dateUtils'
import { Button, Field, Modal, StatusPill, useToast } from '../shared/ui'

const PAYMENT_MODES = ['Cash', 'GCash', 'Bank Transfer', 'Check'] as const
type PaymentMode = (typeof PAYMENT_MODES)[number]

interface LedgerRow {
  key: string
  jobOrderID: number
  date: string
  description: string
  type: 'charge' | 'payment'
  mode?: string
  amount: number
  status: string
}

const toList = (res: any): any[] =>
  Array.isArray(res?.data)
    ? res.data
    : Array.isArray(res?.value)
      ? res.value
      : Array.isArray(res)
        ? res
        : []

const estimateCasePrice = (desc?: string, qty = 1): number => {
  const text = String(desc || '').toLowerCase()
  const match = LAB_SERVICES.find((s) => text.includes(s.name.toLowerCase()))
  const unitPrice = match ? match.price : 0
  return unitPrice * Math.max(1, Number(qty) || 1)
}

const parsePaymentMode = (notes?: string | null): string => {
  const m = String(notes || '').match(/Method:\s*([^|]+)/i)
  return m ? m[1].trim() : 'Cash'
}

const StatementOfAccount: React.FC = () => {
  const { c, fonts } = useDesign()
  const { show, toast } = useToast()

  const [clients, setClients] = useState<any[]>([])
  const [selectedClientId, setSelectedClientId] = useState<number | ''>('')
  const [orders, setOrders] = useState<any[]>([])
  const [payments, setPayments] = useState<any[]>([])
  const [filterType, setFilterType] = useState<'all' | 'charge' | 'payment'>('all')
  const [searchTerm, setSearchTerm] = useState('')

  const [payModalOpen, setPayModalOpen] = useState(false)
  const [payOrderId, setPayOrderId] = useState<number | ''>('')
  const [payAmount, setPayAmount] = useState('')
  const [payMode, setPayMode] = useState<PaymentMode>('Cash')
  const [payRef, setPayRef] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadData = useCallback(async () => {
    try {
      const [cliRes, ordRes, payRes] = await Promise.all([
        clientService.getAll(),
        jobOrderService.getAll(),
        api.get('/payments').catch(() => ({ data: [] })),
      ])
      const cliList = toList(cliRes)
      setClients(cliList)
      setSelectedClientId((prev) =>
        prev || (cliList.length > 0 ? cliList[0].clientID : '')
      )
      setOrders(toList(ordRes))
      setPayments(toList(payRes?.data || payRes))
    } catch {
      show('Failed to load statement data.', 'error')
    }
  }, [show])

  useEffect(() => {
    loadData()
  }, [loadData])

  const clientOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          Number(o.clientID) === Number(selectedClientId) &&
          !['declined', 'cancelled'].includes(
            String(o.jobOrderStatus || '').toLowerCase()
          )
      ),
    [orders, selectedClientId]
  )

  const ledgerRows = useMemo<LedgerRow[]>(() => {
    const orderIds = new Set(clientOrders.map((o) => Number(o.jobOrderID)))
    const charges: LedgerRow[] = clientOrders.map((o) => ({
      key: `chg-${o.jobOrderID}`,
      jobOrderID: o.jobOrderID,
      date: o.dateAdded || '',
      description: `Case #${o.jobOrderID} • ${o.patientName || 'Patient'}`,
      type: 'charge',
      amount: estimateCasePrice(o.jobOrderDescription, o.jobOrderQuantity),
      status: String(o.jobOrderStatus || 'new').toUpperCase(),
    }))

    const credits: LedgerRow[] = payments
      .filter((p) => orderIds.has(Number(p.jobOrderID)))
      .map((p) => ({
        key: `pay-${p.paymentID || p.id}`,
        jobOrderID: p.jobOrderID,
        date: p.paymentDate || p.createdAt || '',
        description: `Payment for Case #${p.jobOrderID}${
          p.notes ? ` (${p.notes})` : ''
        }`,
        type: 'payment',
        mode: parsePaymentMode(p.notes),
        amount: Number(p.amount) || 0,
        status: String(p.status || 'completed').toUpperCase(),
      }))

    return [...charges, ...credits].sort(
      (a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
    )
  }, [clientOrders, payments])

  const totals = useMemo(() => {
    const charges = ledgerRows
      .filter((r) => r.type === 'charge')
      .reduce((sum, r) => sum + r.amount, 0)
    const paid = ledgerRows
      .filter((r) => r.type === 'payment')
      .reduce((sum, r) => sum + r.amount, 0)
    return { charges, paid, balance: Math.max(0, charges - paid) }
  }, [ledgerRows])

  const visibleRows = useMemo(() => {
    const q = searchTerm.toLowerCase().trim()
    return ledgerRows.filter((r) => {
      if (filterType !== 'all' && r.type !== filterType) return false
      if (!q) return true
      return (
        r.description.toLowerCase().includes(q) ||
        (r.mode || '').toLowerCase().includes(q) ||
        String(r.jobOrderID).includes(q)
      )
    })
  }, [ledgerRows, filterType, searchTerm])

  const openPaymentModal = () => {
    const firstOrder = clientOrders[0]
    setPayOrderId(firstOrder ? firstOrder.jobOrderID : '')
    setPayAmount(
      firstOrder
        ? String(
            estimateCasePrice(
              firstOrder.jobOrderDescription,
              firstOrder.jobOrderQuantity
            ) || ''
          )
        : ''
    )
    setPayMode('Cash')
    setPayRef('')
    setPayModalOpen(true)
  }

  const handleRecordPayment = async () => {
    const amt = Number(payAmount)
    if (!payOrderId || !amt || amt <= 0) {
      show('Select a case and enter a valid amount.', 'error')
      return
    }
    setSubmitting(true)
    try {
      const notes = `Method: ${payMode}${
        payRef.trim() ? ` | Ref: ${payRef.trim()}` : ''
      }`
      await api.post('/payments', {
        jobOrderID: Number(payOrderId),
        amount: amt,
        status: 'completed',
        paymentDate: new Date().toISOString(),
        notes,
      })
      show(`Recorded ₱${amt.toLocaleString()} (${payMode}) payment.`, 'success')
      setPayModalOpen(false)
      await loadData()
    } catch {
      show('Failed to record payment.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleExportCsv = () => {
    const header = 'Date,Type,Case #,Description,Mode,Amount,Status\n'
    const body = visibleRows
      .map(
        (r) =>
          `"${formatShortDate(r.date)}","${r.type}","${r.jobOrderID}","${r.description.replace(/"/g, '""')}","${r.mode || '-'}","${r.amount}","${r.status}"`
      )
      .join('\n')
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `statement-client-${selectedClientId || 'all'}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <DashboardHeader
        title="Statement of Account & Payments"
        subtitle="Track clinic case charges, payment modes (Cash, GCash, Bank, Check), and balances"
      />

      {/* Clinic Selector & Summary Cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1.3fr 1fr 1fr 1fr' },
          gap: '14px',
        }}
      >
        <Box
          sx={{
            p: '16px',
            borderRadius: '14px',
            bgcolor: c.surface,
            border: `1px solid ${c.border}`,
          }}
        >
          <Box sx={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: c.textMute, mb: '6px' }}>
            Select Clinic / Dentist
          </Box>
          <select
            className="hjm-input"
            value={selectedClientId}
            onChange={(e) =>
              setSelectedClientId(e.target.value ? Number(e.target.value) : '')
            }
          >
            {clients.map((cl) => (
              <option key={cl.clientID} value={cl.clientID}>
                {cl.clientName}
              </option>
            ))}
          </select>
        </Box>

        {[
          { label: 'Total Charges', val: totals.charges, color: c.text },
          { label: 'Total Paid', val: totals.paid, color: c.success },
          { label: 'Outstanding Balance', val: totals.balance, color: c.primary },
        ].map((stat) => (
          <Box
            key={stat.label}
            sx={{
              p: '16px',
              borderRadius: '14px',
              bgcolor: c.surface,
              border: `1px solid ${c.border}`,
            }}
          >
            <Box sx={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: c.textMute }}>
              {stat.label}
            </Box>
            <Box sx={{ fontSize: '1.45rem', fontWeight: 800, color: stat.color, fontFamily: fonts.display, mt: '4px' }}>
              ₱{stat.val.toLocaleString()}
            </Box>
          </Box>
        ))}
      </Box>

      {/* Toolbar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          p: '14px 18px',
          bgcolor: c.surface,
          borderRadius: '14px',
          border: `1px solid ${c.border}`,
        }}
      >
        <Box sx={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: 'All' },
            { id: 'charge', label: 'Case Charges' },
            { id: 'payment', label: 'Payments' },
          ].map((tab) => {
            const active = filterType === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id as any)}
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
                {tab.label}
              </button>
            )
          })}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 200, maxWidth: 340 }}>
          <Search size={16} style={{ color: c.textSoft }} />
          <input
            type="text"
            className="hjm-input"
            placeholder="Search case #, description, mode..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </Box>

        <Box sx={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Button variant="secondary" size="md" icon={<Download size={15} />} onClick={handleExportCsv} style={{ minHeight: 40 }}>
            Export CSV
          </Button>
          <Button
            variant="primary"
            size="md"
            icon={<Plus size={15} />}
            disabled={clientOrders.length === 0}
            onClick={openPaymentModal}
            style={{ minHeight: 40 }}
          >
            Record Payment
          </Button>
        </Box>
      </Box>

      {/* Ledger List */}
      {visibleRows.length === 0 ? (
        <Box
          sx={{
            p: '48px 24px',
            textAlign: 'center',
            bgcolor: c.surface,
            borderRadius: '16px',
            border: `1px solid ${c.border}`,
          }}
        >
          <CreditCard size={36} style={{ color: c.textMute, margin: '0 auto 10px' }} />
          <Box sx={{ fontWeight: 600, color: c.text }}>No ledger entries yet</Box>
          <Box sx={{ fontSize: '0.84rem', color: c.textSoft, mt: '4px' }}>
            Active cases and recorded payments for this clinic will appear here.
          </Box>
        </Box>
      ) : (
        <Box
          sx={{
            bgcolor: c.surface,
            border: `1px solid ${c.border}`,
            borderRadius: '16px',
            overflow: 'hidden',
          }}
        >
          {visibleRows.map((row, idx) => {
            const isPay = row.type === 'payment'
            const isLast = idx === visibleRows.length - 1
            return (
              <Box
                key={row.key}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                  px: '20px',
                  py: '14px',
                  borderBottom: isLast ? 'none' : `1px solid ${c.border}`,
                }}
              >
                <Box sx={{ minWidth: 200, flex: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <StatusPill tone={isPay ? 'success' : 'warning'}>
                      {isPay ? `PAID • ${row.mode}` : 'CHARGE'}
                    </StatusPill>
                    <span style={{ fontWeight: 700, color: c.text, fontSize: '0.92rem' }}>
                      {row.description}
                    </span>
                  </Box>
                  <Box sx={{ fontSize: '0.78rem', color: c.textSoft, mt: '3px' }}>
                    {formatShortDate(row.date)} • Status: {row.status}
                  </Box>
                </Box>

                <Box
                  sx={{
                    fontFamily: fonts.display,
                    fontWeight: 800,
                    fontSize: '1.05rem',
                    color: isPay ? c.success : c.text,
                  }}
                >
                  {isPay ? '-' : ''}₱{row.amount.toLocaleString()}
                </Box>
              </Box>
            )
          })}
        </Box>
      )}

      {/* Record Payment Modal */}
      <Modal
        open={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        title="Record Clinic Payment"
        subtitle="Choose case, payment mode, and amount received"
        footer={
          <>
            <Button variant="secondary" size="md" onClick={() => setPayModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="md" disabled={submitting} onClick={handleRecordPayment}>
              {submitting ? 'Saving...' : 'Save Payment'}
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Field label="Case / Job Order" required>
            <select
              className="hjm-input"
              value={payOrderId}
              onChange={(e) => setPayOrderId(e.target.value ? Number(e.target.value) : '')}
            >
              {clientOrders.map((o) => (
                <option key={o.jobOrderID} value={o.jobOrderID}>
                  Case #{o.jobOrderID} • {o.patientName || 'Patient'}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Mode of Payment" required>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {PAYMENT_MODES.map((mode) => {
                const active = payMode === mode
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPayMode(mode)}
                    style={{
                      minHeight: 42,
                      borderRadius: 8,
                      border: active ? `2px solid ${c.primary}` : `1px solid ${c.border}`,
                      backgroundColor: active ? c.primarySoft : c.surfaceAlt,
                      color: active ? c.primary : c.text,
                      fontWeight: active ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    {mode}
                  </button>
                )
              })}
            </div>
          </Field>

          <Field label="Amount (PHP)" required>
            <input
              type="number"
              min="1"
              className="hjm-input"
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              placeholder="e.g. 1800"
            />
          </Field>

          <Field label="Reference # / Check # (Optional)">
            <input
              type="text"
              className="hjm-input"
              value={payRef}
              onChange={(e) => setPayRef(e.target.value)}
              placeholder="e.g. GCash Ref 902134"
            />
          </Field>
        </div>
      </Modal>

      {toast}
    </div>
  )
}

export default StatementOfAccount
