import { HJM_LAB_INFO } from './labPrint'

export interface CaseReportData {
  jobOrderID: number
  patientName?: string | null
  clinicName: string
  contact?: string
  statusLabel: string
  dateReceived: string
  dueDate: string
  restoration: string
  category?: string
  quantity: number
  shade?: string
  teeth?: string[]
  physicalItems?: string[]
  clinicalNotes?: string
  encodedBy?: string
  facialForm?: string
  gender?: string
  age?: string
  workMode?: string
}

const escapeHtml = (val: string) =>
  val
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

export function printCaseReport(data: CaseReportData): void {
  const printedAt = new Date().toLocaleString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  const teethHtml =
    data.teeth && data.teeth.length > 0
      ? data.teeth.map((t) => `<span class="chip">${escapeHtml(t)}</span>`).join('')
      : '<span class="muted">Not specified</span>'

  const itemsHtml =
    data.physicalItems && data.physicalItems.length > 0
      ? data.physicalItems.map((i) => `<span class="chip">${escapeHtml(i)}</span>`).join('')
      : '<span class="muted">None listed</span>'

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Case #${data.jobOrderID} - HJM Dental Laboratory</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      color: #0f172a;
      margin: 0;
      padding: 0;
      font-size: 12px;
      line-height: 1.45;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 12px;
      margin-bottom: 16px;
    }
    .brand h1 { margin: 0; font-size: 18px; letter-spacing: -0.02em; }
    .brand p { margin: 2px 0 0; color: #475569; font-size: 11px; }
    .case-meta { text-align: right; }
    .case-id { font-size: 18px; font-weight: 800; color: #0072b2; }
    .status-badge {
      display: inline-block;
      margin-top: 4px;
      padding: 2px 8px;
      border: 1px solid #0f172a;
      border-radius: 4px;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
    }
    .section { margin-bottom: 16px; }
    .section-title {
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #475569;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 4px;
      margin-bottom: 8px;
    }
    table.grid { width: 100%; border-collapse: collapse; }
    table.grid td {
      padding: 6px 8px;
      border: 1px solid #e2e8f0;
      vertical-align: top;
      width: 50%;
    }
    .label { font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; }
    .value { font-size: 12px; font-weight: 600; color: #0f172a; margin-top: 2px; }
    .notes-box {
      border: 1px solid #cbd5e1;
      background: #f8fafc;
      border-radius: 6px;
      padding: 10px 12px;
      min-height: 54px;
    }
    .chip {
      display: inline-block;
      border: 1px solid #cbd5e1;
      background: #f8fafc;
      border-radius: 4px;
      padding: 2px 7px;
      margin: 2px 4px 2px 0;
      font-size: 11px;
      font-weight: 600;
    }
    .muted { color: #64748b; font-style: italic; }
    .signatures {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 18px;
      margin-top: 28px;
      padding-top: 12px;
    }
    .sig-box { border-top: 1px solid #0f172a; padding-top: 5px; font-size: 10px; color: #475569; }
    .footer {
      margin-top: 20px;
      border-top: 1px dashed #cbd5e1;
      padding-top: 8px;
      font-size: 10px;
      color: #64748b;
      display: flex;
      justify-content: space-between;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">
      <h1>${escapeHtml(HJM_LAB_INFO.name)}</h1>
      <p>${escapeHtml(HJM_LAB_INFO.address)} &bull; Tel: ${escapeHtml(HJM_LAB_INFO.landline)}</p>
      <p>Cell: ${escapeHtml(HJM_LAB_INFO.cellphone)} &bull; Email: ${escapeHtml(HJM_LAB_INFO.email)}</p>
    </div>
    <div class="case-meta">
      <div class="case-id">J.O. #${data.jobOrderID}</div>
      <div class="status-badge">${escapeHtml(data.statusLabel)}</div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Patient &amp; Clinic Details</div>
    <table class="grid">
      <tr>
        <td><div class="label">Patient Name</div><div class="value">${escapeHtml(data.patientName || 'Anonymous Patient')}</div></td>
        <td><div class="label">Prescribing Clinic / Dentist</div><div class="value">${escapeHtml(data.clinicName)}</div></td>
      </tr>
      <tr>
        <td><div class="label">Date Received</div><div class="value">${escapeHtml(data.dateReceived)}</div></td>
        <td><div class="label">Target Due Date</div><div class="value">${escapeHtml(data.dueDate)}</div></td>
      </tr>
      <tr>
        <td><div class="label">Clinic Contact</div><div class="value">${escapeHtml(data.contact || 'On file')}</div></td>
        <td><div class="label">Encoded By</div><div class="value">${escapeHtml(data.encodedBy || 'Staff / Portal')}</div></td>
      </tr>
      ${
        data.gender || data.age || data.facialForm || data.workMode
          ? `<tr>
        <td><div class="label">Patient Profile</div><div class="value">${escapeHtml(
          [data.gender, data.age ? `Age ${data.age}` : '', data.facialForm ? `Facial: ${data.facialForm}` : '']
            .filter(Boolean)
            .join(' · ') || '—'
        )}</div></td>
        <td><div class="label">Order Mode</div><div class="value">${escapeHtml(data.workMode || 'Direct')}</div></td>
      </tr>`
          : ''
      }
    </table>
  </div>

  <div class="section">
    <div class="section-title">Restoration Specifications</div>
    <table class="grid">
      <tr>
        <td><div class="label">Laboratory Service / Restoration</div><div class="value">${escapeHtml(data.restoration)}</div></td>
        <td><div class="label">Category &amp; Quantity</div><div class="value">${escapeHtml(data.category || 'Dental Prosthesis')} &bull; ${data.quantity} Unit(s)</div></td>
      </tr>
      <tr>
        <td><div class="label">Vita Shade</div><div class="value">${escapeHtml(data.shade || 'Not specified')}</div></td>
        <td><div class="label">Tooth Numbers</div><div class="value">${teethHtml}</div></td>
      </tr>
      <tr>
        <td colspan="2"><div class="label">Physical Materials Included</div><div class="value">${itemsHtml}</div></td>
      </tr>
    </table>
  </div>

  <div class="section">
    <div class="section-title">Clinical Instructions &amp; Lab Remarks</div>
    <div class="notes-box">${escapeHtml(data.clinicalNotes || 'No special clinical instructions provided.')}</div>
  </div>

  <div class="signatures">
    <div class="sig-box">Verified By (Lab Supervisor) &amp; Date</div>
    <div class="sig-box">Assigned Technician &amp; Bench #</div>
    <div class="sig-box">Clinic Sign-Off (Received By &amp; Date)</div>
  </div>

  <div class="footer">
    <span>HJM Dental Laboratory Management Information System</span>
    <span>Printed: ${escapeHtml(printedAt)}</span>
  </div>
</body>
</html>`

  const iframe = document.createElement('iframe')
  iframe.style.position = 'fixed'
  iframe.style.right = '0'
  iframe.style.bottom = '0'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  document.body.appendChild(iframe)

  const doc = iframe.contentWindow?.document
  if (!doc || !iframe.contentWindow) {
    document.body.removeChild(iframe)
    return
  }

  doc.open()
  doc.write(html)
  doc.close()

  iframe.contentWindow.focus()
  setTimeout(() => {
    iframe.contentWindow?.print()
    setTimeout(() => {
      if (iframe.parentNode) document.body.removeChild(iframe)
    }, 1000)
  }, 150)
}
