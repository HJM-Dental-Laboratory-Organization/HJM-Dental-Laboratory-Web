import React, { useState } from 'react'
import { Box, Dialog, DialogContent } from '@mui/material'
import {
  CreditCard,
  Download,
  Upload,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  FileText,
  DollarSign,
  X,
  Receipt,
  QrCode,
} from 'lucide-react'
import { Button, Card, StatusPill, Field } from '../../shared/ui'
import { useDesign } from '../../theme/design'

interface ClientInvoice {
  invoiceNumber: string
  caseId: number
  patientName: string
  service: string
  date: string
  amount: number
  status: 'paid' | 'pending' | 'overdue'
}

const SAMPLE_INVOICES: ClientInvoice[] = [
  {
    invoiceNumber: 'INV-2026-089',
    caseId: 73,
    patientName: 'Anonymous (Maria Santos)',
    service: 'Zirconia 3D Multi-Layer Crown (Tooth #11)',
    date: 'Nov 2, 2026',
    amount: 3200,
    status: 'paid',
  },
  {
    invoiceNumber: 'INV-2026-092',
    caseId: 75,
    patientName: 'Anonymous (Juan Cruz)',
    service: 'IPS e.max Press Crown (Tooth #21)',
    date: 'Nov 2, 2026',
    amount: 3500,
    status: 'pending',
  },
  {
    invoiceNumber: 'INV-2026-098',
    caseId: 76,
    patientName: 'Anonymous (Elena Ramos)',
    service: 'Flexible Partial Denture (Upper Arch)',
    date: 'Nov 1, 2026',
    amount: 6800,
    status: 'paid',
  },
  {
    invoiceNumber: 'INV-2026-104',
    caseId: 158,
    patientName: 'patient-keyKcalI',
    service: 'Porcelain-Fused-to-Metal 3-Unit Bridge',
    date: 'Oct 29, 2026',
    amount: 7500,
    status: 'pending',
  },
]

export const ClientBilling: React.FC = () => {
  const { c, fonts } = useDesign()
  const [invoices, setInvoices] = useState<ClientInvoice[]>(SAMPLE_INVOICES)
  const [openPaymentModal, setOpenPaymentModal] = useState(false)
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'paid'>('all')

  // Payment Submission Form
  const [payMethod, setPayMethod] = useState('GCash')
  const [payAmount, setPayAmount] = useState('11000')
  const [referenceNum, setReferenceNum] = useState('')
  const [payDate, setPayDate] = useState(() => new Date().toISOString().split('T')[0])
  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [submittingPayment, setSubmittingPayment] = useState(false)
  const [successPaymentMsg, setSuccessPaymentMsg] = useState('')

  const totalOutstanding = invoices
    .filter((inv) => inv.status === 'pending' || inv.status === 'overdue')
    .reduce((sum, inv) => sum + inv.amount, 0)

  const totalPaid = invoices
    .filter((inv) => inv.status === 'paid')
    .reduce((sum, inv) => sum + inv.amount, 0)

  const filteredInvoices = invoices.filter((inv) => {
    if (filterStatus === 'pending') return inv.status === 'pending' || inv.status === 'overdue'
    if (filterStatus === 'paid') return inv.status === 'paid'
    return true
  })

  const handleSubmitProof = (e: React.FormEvent) => {
    e.preventDefault()
    if (!referenceNum.trim()) return

    setSubmittingPayment(true)
    setTimeout(() => {
      setSubmittingPayment(false)
      setOpenPaymentModal(false)
      setSuccessPaymentMsg(`Payment of ₱${Number(payAmount).toLocaleString()} recorded! Reference #${referenceNum.trim()} is pending lab verification.`)
      setReferenceNum('')
      setReceiptFile(null)
    }, 500)
  }

  const handlePrintSOA = () => {
    window.print()
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {successPaymentMsg && (
        <Box
          sx={{
            padding: '14px 18px',
            borderRadius: '12px',
            bgcolor: `${c.success}18`,
            border: `1px solid ${c.success}`,
            color: c.success,
            fontWeight: 600,
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>{successPaymentMsg}</span>
          <button
            type="button"
            onClick={() => setSuccessPaymentMsg('')}
            style={{ border: 'none', background: 'none', color: c.success, cursor: 'pointer' }}
          >
            ×
          </button>
        </Box>
      )}

      {/* Summary KPI Strips */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, gap: '16px' }}>
        <Box
          sx={{
            bgcolor: c.surface,
            borderRadius: '16px',
            p: '20px 24px',
            border: `1px solid ${c.border}`,
            boxShadow: c.shadow,
          }}
        >
          <Box sx={{ fontSize: '0.8rem', fontWeight: 600, color: c.textMute, textTransform: 'uppercase' }}>
            Current Outstanding Balance
          </Box>
          <Box sx={{ fontSize: '1.8rem', fontWeight: 800, color: c.warning, fontFamily: fonts.display, my: '6px' }}>
            ₱{totalOutstanding.toLocaleString()}
          </Box>
          <Box sx={{ fontSize: '0.8rem', color: c.textSoft }}>
            From pending & active prescription cases
          </Box>
        </Box>

        <Box
          sx={{
            bgcolor: c.surface,
            borderRadius: '16px',
            p: '20px 24px',
            border: `1px solid ${c.border}`,
            boxShadow: c.shadow,
          }}
        >
          <Box sx={{ fontSize: '0.8rem', fontWeight: 600, color: c.textMute, textTransform: 'uppercase' }}>
            Total Settled This Month
          </Box>
          <Box sx={{ fontSize: '1.8rem', fontWeight: 800, color: c.success, fontFamily: fonts.display, my: '6px' }}>
            ₱{totalPaid.toLocaleString()}
          </Box>
          <Box sx={{ fontSize: '0.8rem', color: c.textSoft }}>
            Verified lab payments on record
          </Box>
        </Box>

        <Box
          sx={{
            bgcolor: c.surface,
            borderRadius: '16px',
            p: '20px 24px',
            border: `1px solid ${c.border}`,
            boxShadow: c.shadow,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '10px',
          }}
        >
          <Button
            variant="primary"
            icon={<Upload size={17} />}
            onClick={() => setOpenPaymentModal(true)}
            fullWidth
          >
            Upload Payment Proof
          </Button>
          <Button
            variant="secondary"
            icon={<Download size={17} />}
            onClick={handlePrintSOA}
            fullWidth
          >
            Export Statement PDF
          </Button>
        </Box>
      </Box>

      {/* Itemized Invoices Table */}
      <Box
        sx={{
          bgcolor: c.surface,
          borderRadius: '16px',
          border: `1px solid ${c.border}`,
          boxShadow: c.shadow,
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            p: '18px 24px',
            borderBottom: `1px solid ${c.border}`,
          }}
        >
          <Box>
            <Box sx={{ fontSize: '1.15rem', fontWeight: 700, fontFamily: fonts.display, color: c.text }}>
              Prescription Invoices & Charges
            </Box>
            <Box sx={{ fontSize: '0.82rem', color: c.textSoft }}>
              Itemized charges per completed and active laboratory order
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: '6px' }}>
            {(['all', 'pending', 'paid'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                style={{
                  padding: '5px 12px',
                  borderRadius: '16px',
                  border: filterStatus === st ? `1px solid ${c.primary}` : `1px solid ${c.border}`,
                  backgroundColor: filterStatus === st ? c.primary : c.surfaceAlt,
                  color: filterStatus === st ? '#FFFFFF' : c.textSoft,
                  fontSize: '0.8rem',
                  fontWeight: filterStatus === st ? 700 : 500,
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                }}
              >
                {st}
              </button>
            ))}
          </Box>
        </Box>

        <div style={{ overflowX: 'auto' }}>
          <table className="hjm-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Case #</th>
                <th>Patient</th>
                <th>Service / Spec</th>
                <th>Date</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
                <th style={{ textAlign: 'center' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((inv) => (
                <tr key={inv.invoiceNumber}>
                  <td style={{ fontWeight: 700, color: c.primary }}>{inv.invoiceNumber}</td>
                  <td>#{inv.caseId}</td>
                  <td>{inv.patientName}</td>
                  <td style={{ color: c.textSoft }}>{inv.service}</td>
                  <td>{inv.date}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>₱{inv.amount.toLocaleString()}</td>
                  <td style={{ textAlign: 'center' }}>
                    <StatusPill tone={inv.status === 'paid' ? 'success' : 'warning'}>
                      {inv.status.toUpperCase()}
                    </StatusPill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Box>

      {/* Upload Payment Proof Modal */}
      <Dialog
        open={openPaymentModal}
        onClose={() => setOpenPaymentModal(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: c.surface,
            color: c.text,
            borderRadius: '20px',
            border: `1px solid ${c.borderStrong}`,
            p: 0,
            overflow: 'hidden',
          },
        }}
      >
        <DialogContent sx={{ p: '24px' }}>
          <form onSubmit={handleSubmitProof}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: '14px', borderBottom: `1px solid ${c.border}`, mb: '18px' }}>
              <Box sx={{ fontSize: '1.2rem', fontWeight: 700, fontFamily: fonts.display, color: c.text }}>
                Submit Proof of Payment
              </Box>
              <button
                type="button"
                onClick={() => setOpenPaymentModal(false)}
                style={{ border: 'none', background: 'none', color: c.textSoft, cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </Box>

            {/* Lab Bank Details Card */}
            <Box
              sx={{
                bgcolor: c.surfaceAlt,
                border: `1px solid ${c.border}`,
                borderRadius: '12px',
                p: '14px 16px',
                mb: '18px',
                fontSize: '0.84rem',
              }}
            >
              <Box sx={{ fontWeight: 700, color: c.text, mb: '4px' }}>
                HJM Dental Laboratory Payment Accounts
              </Box>
              <Box sx={{ color: c.textSoft, lineHeight: 1.6 }}>
                • <strong>BDO Current:</strong> 0012-3456-7890 (HJM Dental Lab Inc)<br />
                • <strong>BPI Account:</strong> 9876-5432-10 (HJM Dental Lab Inc)<br />
                • <strong>GCash / Maya:</strong> 0917-888-HJM1 (HJM Dental Lab)
              </Box>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <Field label="Payment Method" required>
                  <select
                    className="hjm-input"
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                  >
                    <option value="GCash">GCash</option>
                    <option value="Maya">Maya</option>
                    <option value="BDO Online">BDO Bank Transfer</option>
                    <option value="BPI Online">BPI Bank Transfer</option>
                    <option value="Check">Check Deposit</option>
                  </select>
                </Field>

                <Field label="Amount Paid (₱)" required>
                  <input
                    type="number"
                    className="hjm-input"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    required
                  />
                </Field>
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <Field label="Transaction Reference #" required hint="From banking or GCash receipt">
                  <input
                    type="text"
                    className="hjm-input"
                    placeholder="e.g. 1002938475"
                    value={referenceNum}
                    onChange={(e) => setReferenceNum(e.target.value)}
                    required
                  />
                </Field>

                <Field label="Payment Date" required>
                  <input
                    type="date"
                    className="hjm-input"
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    required
                  />
                </Field>
              </Box>

              <Field label="Upload Receipt Screenshot">
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="hjm-input"
                  onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                />
              </Field>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', pt: '10px' }}>
                <Button variant="ghost" onClick={() => setOpenPaymentModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" loading={submittingPayment}>
                  Submit Payment Record
                </Button>
              </Box>
            </Box>
          </form>
        </DialogContent>
      </Dialog>
    </Box>
  )
}

