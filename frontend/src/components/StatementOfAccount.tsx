import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { Box } from '@mui/material'
import {
  Plus,
  Download,
  Printer,
  Search,
  CreditCard,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react'
import DashboardHeader from '../shared/components/DashboardHeader'
import { clientService, jobOrderService } from '../services'
import { api } from '../services/axiosInstance'
import { useDesign } from '../theme/design'
import { formatShortDate } from '../shared/utils/dateUtils'
import { extractList, makeIdempotencyKey } from '../shared/utils/apiHelpers'
import { cachedFetch, invalidateCache } from '../shared/utils/queryCache'
import {
  deriveDrNo,
  estimateCaseUnitAndTotal,
  parseOrderSpecs,
  printStatementOfAccount,
} from '../shared/utils/labPrint'
import { Button, Field, Modal, SkeletonRows, StatusPill, useToast } from '../shared/ui'

const PAYMENT_MODES = ['Cash', 'GCash', 'Bank Transfer', 'Check'] as const
type PaymentMode = (typeof PAYMENT_MODES)[number]
const LEDGER_PAGE_SIZE = 8

interface LedgerRow {
  key: string
  jobOrderID: number
  date: string
  drNo: string
  jobCode: string
  patient: string
  remark: string
  description: string
  qty: number
  price: number
  type: 'charge' | 'payment'
  mode?: string
  amount: number
  status: string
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
  const [page, setPage] = useState(1)
  const [expandedOrderIds, setExpandedOrderIds] = useState<Set<number>>(new Set())

  useEffect(() => {
    setPage(1)
  }, [selectedClientId, filterType, searchTerm])

  const toggleOrderExpand = (jobOrderID: number) => {
    setExpandedOrderIds((prev) => {
      const next = new Set(prev)
      if (next.has(jobOrderID)) next.delete(jobOrderID)
      else next.add(jobOrderID)
      return next
    })
  }

  const [payModalOpen, setPayModalOpen] = useState(false)
  const [payOrderId, setPayOrderId] = useState<number | ''>('')
  const [payAmount, setPayAmount] = useState('')
  const [payMode, setPayMode] = useState<PaymentMode>('Cash')
  const [payRef, setPayRef] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    try {
      const [cliRes, ordRes, payRes] = await Promise.all([
        clientService.getAll(),
        jobOrderService.getAll(),
        cachedFetch('payments:all', () =>
          api.get('/payments').catch(() => ({ data: [] }))
        ),
      ])
      const cliList = extractList(cliRes)
      setClients(cliList)
      setSelectedClientId((prev) =>
        prev || (cliList.length > 0 ? cliList[0].clientID : '')
      )
      setOrders(extractList(ordRes))
      setPayments(extractList(payRes?.data || payRes))
    } catch {
      show('Failed to load statement data.', 'error')
    } finally {
      setLoading(false)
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
    const charges: LedgerRow[] = clientOrders.map((o) => {
      const specs = parseOrderSpecs(o.jobOrderDescription)
      const { unitPrice, qty, total } = estimateCaseUnitAndTotal(
        o.jobOrderDescription,
        o.jobOrderQuantity
      )
      return {
        key: `chg-${o.jobOrderID}`,
        jobOrderID: o.jobOrderID,
        date: o.dateAdded || '',
        drNo: deriveDrNo(o.jobOrderID, o.remarks),
        jobCode: String(o.jobOrderID),
        patient: o.patientName || 'Patient',
        remark: o.remarks || '',
        description: specs.title,
        qty,
        price: unitPrice,
        type: 'charge',
        amount: total,
        status: String(o.jobOrderStatus || 'new').toUpperCase(),
      }
    })

    const credits: LedgerRow[] = payments
      .filter((p) => orderIds.has(Number(p.jobOrderID)))
      .map((p) => {
        const amt = Math.abs(Number(p.amount) || 0)
        const mode = parsePaymentMode(p.notes)
        return {
          key: `pay-${p.paymentID || p.id}`,
          jobOrderID: p.jobOrderID,
          date: p.paymentDate || p.createdAt || '',
          drNo: deriveDrNo(p.jobOrderID, p.notes),
          jobCode: '',
          patient: '',
          remark: p.notes || '',
          description: `Deposit (${mode})`,
          qty: 1,
          price: amt,
          type: 'payment',
          mode,
          amount: -amt,
          status: String(p.status || 'completed').toUpperCase(),
        }
      })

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
      .reduce((sum, r) => sum + Math.abs(r.amount), 0)
    return { charges, paid, balance: Math.max(0, charges - paid) }
  }, [ledgerRows])

  const caseBalances = useMemo(() => {
    const map = new Map<number, { total: number; paid: number; remaining: number }>()
    for (const o of clientOrders) {
      const id = Number(o.jobOrderID)
      const { total } = estimateCaseUnitAndTotal(o.jobOrderDescription, o.jobOrderQuantity)
      const paid = payments
        .filter((p) => Number(p.jobOrderID) === id)
        .reduce((sum, p) => sum + Math.abs(Number(p.amount) || 0), 0)
      map.set(id, { total, paid, remaining: Math.max(0, total - paid) })
    }
    return map
  }, [clientOrders, payments])

  const visibleRows = useMemo(() => {
    const q = searchTerm.toLowerCase().trim()
    return ledgerRows.filter((r) => {
      if (filterType !== 'all' && r.type !== filterType) return false
      if (!q) return true
      return (
        r.description.toLowerCase().includes(q) ||
        r.patient.toLowerCase().includes(q) ||
        r.drNo.toLowerCase().includes(q) ||
        (r.mode || '').toLowerCase().includes(q) ||
        String(r.jobOrderID).includes(q)
      )
    })
  }, [ledgerRows, filterType, searchTerm])

  const caseGroups = useMemo(() => {
    const q = searchTerm.toLowerCase().trim()
    const paymentsByOrder = new Map<number, LedgerRow[]>()
    for (const r of ledgerRows) {
      if (r.type !== 'payment') continue
      const id = Number(r.jobOrderID)
      const arr = paymentsByOrder.get(id) || []
      arr.push(r)
      paymentsByOrder.set(id, arr)
    }

    return ledgerRows
      .filter((r) => r.type === 'charge')
      .map((charge) => {
        const id = Number(charge.jobOrderID)
        const orderPayments = paymentsByOrder.get(id) || []
        const bal = caseBalances.get(id) || {
          total: charge.amount,
          paid: 0,
          remaining: charge.amount,
        }
        return { charge, payments: orderPayments, ...bal }
      })
      .filter(({ charge, payments: orderPayments }) => {
        if (!q) return true
        const matchCharge =
          charge.description.toLowerCase().includes(q) ||
          charge.patient.toLowerCase().includes(q) ||
          charge.drNo.toLowerCase().includes(q) ||
          String(charge.jobOrderID).includes(q)
        const matchPayment = orderPayments.some(
          (p) =>
            (p.mode || '').toLowerCase().includes(q) ||
            p.remark.toLowerCase().includes(q)
        )
        return matchCharge || matchPayment
      })
  }, [ledgerRows, caseBalances, searchTerm])

  const activeItemsCount =
    filterType === 'payment' ? visibleRows.length : caseGroups.length
  const totalPages = Math.max(1, Math.ceil(activeItemsCount / LEDGER_PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageStart = (safePage - 1) * LEDGER_PAGE_SIZE
  const pagedPayments = visibleRows.slice(pageStart, pageStart + LEDGER_PAGE_SIZE)
  const pagedGroups = caseGroups.slice(pageStart, pageStart + LEDGER_PAGE_SIZE)

  const openPaymentModal = () => {
    const firstOrder =
      clientOrders.find((o) => (caseBalances.get(Number(o.jobOrderID))?.remaining ?? 0) > 0) ||
      clientOrders[0]
    const bal = firstOrder ? caseBalances.get(Number(firstOrder.jobOrderID))?.remaining ?? 0 : 0
    setPayOrderId(firstOrder ? firstOrder.jobOrderID : '')
    setPayAmount(bal > 0 ? String(bal) : '')
    setPayMode('Cash')
    setPayRef('')
    setPayModalOpen(true)
  }

  const handleRecordPayment = async () => {
    if (submitting) return
    const amt = Number(payAmount)
    if (!payOrderId || !amt || amt <= 0) {
      show('Select a case and enter a valid amount.', 'error')
      return
    }
    const selectedBal = caseBalances.get(Number(payOrderId))
    if (!selectedBal || selectedBal.remaining <= 0) {
      show('This case is already fully paid.', 'error')
      return
    }
    if (amt > selectedBal.remaining) {
      show(`Amount exceeds remaining balance (₱${selectedBal.remaining.toLocaleString()}).`, 'error')
      return
    }
    setSubmitting(true)
    try {
      const notes = `Method: ${payMode}${
        payRef.trim() ? ` | Ref: ${payRef.trim()}` : ''
      }`
      await api.post(
        '/payments',
        {
          jobOrderID: Number(payOrderId),
          amount: amt,
          caseTotal: selectedBal.total,
          status: 'completed',
          paymentDate: new Date().toISOString(),
          notes,
        },
        { headers: { 'Idempotency-Key': makeIdempotencyKey() } },
      )
      show(`Recorded ₱${amt.toLocaleString()} (${payMode}) payment.`, 'success')
      invalidateCache('payments:')
      setPayModalOpen(false)
      await loadData()
    } catch (err: any) {
      show(err?.response?.data?.message || 'Failed to record payment.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const selectedClinicName =
    clients.find((cl) => Number(cl.clientID) === Number(selectedClientId))
      ?.clientName || `Client #${selectedClientId}`

  const handlePrintSoa = () => {
    printStatementOfAccount({
      dentist: selectedClinicName,
      rows: visibleRows.map((r) => ({
        date: formatShortDate(r.date),
        drNo: r.drNo,
        jobCode: r.jobCode,
        patient: r.patient,
        remark: r.remark,
        description: r.description,
        qty: r.qty,
        price: r.price,
        amount: r.amount,
      })),
      totalBalance: totals.balance,
    })
  }

  const handleExportCsv = () => {
    const header = 'Date,DR No,JobCode,Patient,Remark,Description,Qty,Price,Amount\n'
    const body = visibleRows
      .map(
        (r) =>
          `"${formatShortDate(r.date)}","${r.drNo}","${r.jobCode}","${r.patient.replace(/"/g, '""')}","${r.remark.replace(/"/g, '""')}","${r.description.replace(/"/g, '""')}","${r.qty}","${r.price}","${r.amount}"`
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
        action={null}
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
          <Button variant="secondary" size="md" icon={<Printer size={15} />} onClick={handlePrintSoa} disabled={visibleRows.length === 0} style={{ minHeight: 40 }}>
            Print SOA
          </Button>
          <Button variant="secondary" size="md" icon={<Download size={15} />} onClick={handleExportCsv} style={{ minHeight: 40 }}>
            Export CSV
          </Button>
          <Button
            variant="primary"
            size="md"
            icon={<Plus size={15} />}
            disabled={clientOrders.length === 0 || totals.balance <= 0}
            onClick={openPaymentModal}
            style={{ minHeight: 40 }}
          >
            Record Payment
          </Button>
        </Box>
      </Box>

      {/* Ledger List */}
      {loading ? (
        <SkeletonRows count={5} variant="soa" />
      ) : activeItemsCount === 0 ? (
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
          {filterType === 'payment'
            ? pagedPayments.map((row, idx) => {
                const isLast = idx === pagedPayments.length - 1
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
                        <StatusPill tone="success">DEPOSIT • {row.mode}</StatusPill>
                        <span style={{ fontWeight: 700, color: c.text, fontSize: '0.92rem' }}>
                          {row.description}
                        </span>
                      </Box>
                      <Box sx={{ fontSize: '0.78rem', color: c.textSoft, mt: '3px' }}>
                        {formatShortDate(row.date)}
                        {` · Case #${row.jobOrderID}`}
                        {row.remark ? ` · ${row.remark}` : ''}
                      </Box>
                    </Box>

                    <Box
                      sx={{
                        fontFamily: fonts.display,
                        fontWeight: 800,
                        fontSize: '1.05rem',
                        color: c.success,
                      }}
                    >
                      -₱{Math.abs(row.amount).toLocaleString()}
                    </Box>
                  </Box>
                )
              })
            : pagedGroups.map(({ charge, payments: groupPayments, total, paid, remaining }, idx) => {
                const orderId = Number(charge.jobOrderID)
                const isLast = idx === pagedGroups.length - 1
                const canExpand = filterType === 'all' && groupPayments.length > 0
                const isExpanded = canExpand && expandedOrderIds.has(orderId)

                return (
                  <Box
                    key={charge.key}
                    sx={{ borderBottom: isLast ? 'none' : `1px solid ${c.border}` }}
                  >
                    <Box
                      onClick={canExpand ? () => toggleOrderExpand(orderId) : undefined}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '12px',
                        px: '20px',
                        py: '14px',
                        cursor: canExpand ? 'pointer' : 'default',
                        '&:hover': canExpand ? { bgcolor: c.surfaceAlt } : undefined,
                      }}
                    >
                      <Box sx={{ minWidth: 200, flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <StatusPill tone="warning">DR {charge.drNo}</StatusPill>
                          {remaining <= 0 ? (
                            <StatusPill tone="success">Settled</StatusPill>
                          ) : paid > 0 ? (
                            <StatusPill tone="info">
                              Bal: ₱{remaining.toLocaleString()}
                            </StatusPill>
                          ) : null}
                          <span style={{ fontWeight: 700, color: c.text, fontSize: '0.92rem' }}>
                            {charge.description}
                            {charge.patient ? ` — ${charge.patient}` : ''}
                          </span>
                        </Box>
                        <Box sx={{ fontSize: '0.78rem', color: c.textSoft, mt: '3px' }}>
                          {formatShortDate(charge.date)}
                          {` · JobCode #${charge.jobCode}`}
                          {` · Qty ${charge.qty} × ₱${charge.price.toLocaleString()}`}
                          {groupPayments.length > 0
                            ? ` · ${groupPayments.length} payment${groupPayments.length > 1 ? 's' : ''} (₱${paid.toLocaleString()} paid)`
                            : ''}
                          {charge.remark ? ` · ${charge.remark}` : ''}
                        </Box>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Box
                          sx={{
                            fontFamily: fonts.display,
                            fontWeight: 800,
                            fontSize: '1.05rem',
                            color: c.text,
                          }}
                        >
                          ₱{total.toLocaleString()}
                        </Box>
                        {canExpand && (
                          <Box
                            sx={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              color: c.textSoft,
                            }}
                            aria-label={isExpanded ? 'Collapse payments' : 'Expand payments'}
                          >
                            {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                          </Box>
                        )}
                      </Box>
                    </Box>

                    {isExpanded && (
                      <Box
                        sx={{
                          bgcolor: c.surfaceAlt,
                          borderTop: `1px solid ${c.border}`,
                          px: '20px',
                          py: '8px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px',
                        }}
                      >
                        {groupPayments.map((pay) => (
                          <Box
                            key={pay.key}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              flexWrap: 'wrap',
                              gap: '8px',
                              pl: '12px',
                              py: '6px',
                              borderLeft: `3px solid ${c.success}`,
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <StatusPill tone="success">DEPOSIT • {pay.mode}</StatusPill>
                              <span style={{ fontSize: '0.82rem', color: c.textSoft }}>
                                {formatShortDate(pay.date)}
                                {pay.remark ? ` · ${pay.remark}` : ''}
                              </span>
                            </Box>
                            <Box
                              sx={{
                                fontFamily: fonts.display,
                                fontWeight: 700,
                                fontSize: '0.92rem',
                                color: c.success,
                              }}
                            >
                              -₱{Math.abs(pay.amount).toLocaleString()}
                            </Box>
                          </Box>
                        ))}
                      </Box>
                    )}
                  </Box>
                )
              })}

          {totalPages > 1 && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '10px',
                px: '20px',
                py: '12px',
                borderTop: `1px solid ${c.border}`,
                bgcolor: c.surfaceAlt,
              }}
            >
              <Box sx={{ fontSize: '0.8rem', color: c.textSoft }}>
                Showing {pageStart + 1}–{Math.min(pageStart + LEDGER_PAGE_SIZE, activeItemsCount)} of{' '}
                {activeItemsCount} {filterType === 'payment' ? 'payments' : 'cases'}
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Button
                  variant="secondary"
                  size="md"
                  icon={<ChevronLeft size={14} />}
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Prev
                </Button>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: c.text }}>
                  Page {safePage} of {totalPages}
                </span>
                <Button
                  variant="secondary"
                  size="md"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </Box>
            </Box>
          )}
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
            <Button type="submit" form="soa-payment-form" variant="primary" size="md" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Payment'}
            </Button>
          </>
        }
      >
        <form
          id="soa-payment-form"
          onSubmit={(e) => {
            e.preventDefault()
            handleRecordPayment()
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <Field label="Case / Job Order" required>
            <select
              className="hjm-input"
              value={payOrderId}
              onChange={(e) => {
                const nextId = e.target.value ? Number(e.target.value) : ''
                setPayOrderId(nextId)
                const nextBal = nextId ? caseBalances.get(Number(nextId))?.remaining ?? 0 : 0
                setPayAmount(nextBal > 0 ? String(nextBal) : '')
              }}
            >
              {clientOrders.map((o) => {
                const bal = caseBalances.get(Number(o.jobOrderID))?.remaining ?? 0
                return (
                  <option key={o.jobOrderID} value={o.jobOrderID} disabled={bal <= 0}>
                    Case #{o.jobOrderID} • {o.patientName || 'Patient'} ({bal <= 0 ? 'Settled' : `Bal: ₱${bal.toLocaleString()}`})
                  </option>
                )
              })}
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
              max={payOrderId ? caseBalances.get(Number(payOrderId))?.remaining || undefined : undefined}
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
        </form>
      </Modal>

      {toast}
    </div>
  )
}

export default StatementOfAccount
