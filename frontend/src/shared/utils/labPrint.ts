import { LAB_SERVICES } from '../constants/labServices'

export const HJM_LAB_INFO = {
  name: 'HJM Dental Laboratory Co. Inc.',
  address: '521 Int. Inocencio St. Pasay City',
  landline: '8889-1099 / 844-45-09 / 845-07-11',
  cellphone: '0919-321-9329',
  email: 'serdlab@ymail.com',
} as const

export const escapeHtml = (val: unknown): string =>
  String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

export const openPrintWindow = (html: string): void => {
  const win = window.open('', '_blank', 'width=900,height=720')
  if (!win) return
  win.document.open()
  win.document.write(html)
  win.document.close()
  win.focus()
  setTimeout(() => win.print(), 250)
}

export const parseOrderSpecs = (desc?: string | null) => {
  const raw = String(desc || '')
  const first = raw.split('|')[0]?.trim() || ''
  const title = first.replace(/^Type:\s*/i, '').trim() || 'Dental Restoration'
  const shadeMatch = raw.match(/Shade:\s*([^|]+)/i)
  const teethMatch = raw.match(/Teeth:\s*([^|]+)/i)
  const modeMatch = raw.match(/Mode:\s*([^|]+)/i)
  const genderMatch = raw.match(/Gender:\s*([^|]+)/i)
  const ageMatch = raw.match(/Age:\s*([^|]+)/i)
  const facialMatch = raw.match(/Facial Form:\s*([^|]+)/i)
  return {
    title,
    shade: shadeMatch ? shadeMatch[1].trim() : '',
    teeth: teethMatch ? teethMatch[1].trim() : '',
    workMode: modeMatch ? modeMatch[1].trim() : '',
    gender: genderMatch ? genderMatch[1].trim() : '',
    age: ageMatch ? ageMatch[1].trim() : '',
    facialForm: facialMatch ? facialMatch[1].trim() : '',
  }
}

export const estimateCaseUnitAndTotal = (
  desc?: string | null,
  qty = 1,
): { unitPrice: number; qty: number; total: number } => {
  const safeQty = Math.max(1, Number(qty) || 1)
  const text = String(desc || '').toLowerCase()
  const match = LAB_SERVICES.find((s) => text.includes(s.name.toLowerCase()))
  const unitPrice = match ? match.price : 0
  return { unitPrice, qty: safeQty, total: unitPrice * safeQty }
}

export const deriveDrNo = (
  jobOrderID: number | string,
  remarks?: string | null,
): string => {
  const m = String(remarks || '').match(/DR[:#\s-]*([0-9-]+)/i)
  if (m?.[1]) return m[1]
  return `88 - ${40000 + Number(jobOrderID || 0)}`
}

const fmtMoney = (n: number) =>
  n.toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

const BASE_PRINT_CSS = `
  @page { size: A4; margin: 14mm; }
  * { box-sizing: border-box; }
  body {
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    color: #0f172a;
    margin: 0;
    padding: 0;
    font-size: 12px;
    line-height: 1.4;
  }
  .lab-head {
    border-bottom: 2px dashed #334155;
    padding-bottom: 10px;
    margin-bottom: 12px;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }
  .lab-name { font-size: 18px; font-weight: 800; color: #0f172a; }
  .lab-sub { font-size: 11px; color: #475569; margin-top: 2px; }
  table { width: 100%; border-collapse: collapse; margin-top: 10px; }
  th, td { padding: 6px 8px; text-align: left; font-size: 11.5px; }
  th {
    border-top: 1px dashed #334155;
    border-bottom: 1px dashed #334155;
    font-weight: 700;
    text-transform: uppercase;
    font-size: 10.5px;
  }
  .num { text-align: right; font-variant-numeric: tabular-nums; }
  .neg { color: #b91c1c; font-weight: 700; }
`

export interface DeliveryReceiptData {
  drNo: string
  dentist: string
  address: string
  remarks?: string
  dateStr: string
  timeStr: string
  jobCode: number
  patient: string
  tooth: string
  description: string
  qty: number
  unitPrice: number
  amount: number
  previousBalance: number
  overallBalance: number
}

export function printDeliveryReceipt(d: DeliveryReceiptData): void {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>DR ${escapeHtml(d.drNo)} - ${escapeHtml(HJM_LAB_INFO.name)}</title>
  <style>${BASE_PRINT_CSS}</style>
</head>
<body>
  <div class="lab-head">
    <div>
      <div class="lab-name">${escapeHtml(HJM_LAB_INFO.name)}</div>
      <div class="lab-sub">${escapeHtml(HJM_LAB_INFO.address)}</div>
      <div class="lab-sub">Cell no ${escapeHtml(HJM_LAB_INFO.cellphone)} · Landline ${escapeHtml(HJM_LAB_INFO.landline)}</div>
    </div>
    <div style="text-align:right;">
      <div style="font-size:13px;font-weight:800;">DELIVERY RECEIPT</div>
      <div style="font-size:12px;font-weight:700;color:#0072b2;">DR No. ${escapeHtml(d.drNo)}</div>
    </div>
  </div>

  <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
    <div>
      <div><strong>Dentist:</strong> ${escapeHtml(d.dentist)}</div>
      <div><strong>Address:</strong> ${escapeHtml(d.address)}</div>
      <div><strong>Remarks:</strong> ${escapeHtml(d.remarks || '—')}</div>
    </div>
    <div style="text-align:right;">
      <div><strong>Date:</strong> ${escapeHtml(d.dateStr)}</div>
      <div><strong>Time:</strong> ${escapeHtml(d.timeStr)}</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Job Code</th>
        <th>Patient</th>
        <th>Tooth</th>
        <th>Description</th>
        <th class="num">Qty</th>
        <th class="num">Price</th>
        <th class="num">Amount</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>${escapeHtml(d.jobCode)}</td>
        <td>${escapeHtml(d.patient)}</td>
        <td>${escapeHtml(d.tooth || '—')}</td>
        <td>${escapeHtml(d.description)}</td>
        <td class="num">${escapeHtml(d.qty)}</td>
        <td class="num">${fmtMoney(d.unitPrice)}</td>
        <td class="num">${fmtMoney(d.amount)}</td>
      </tr>
    </tbody>
  </table>

  <div style="margin-top:16px;margin-left:auto;width:260px;border-top:1px dashed #334155;padding-top:8px;">
    <div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:6px;">
      <span>Total Amount</span>
      <span>${fmtMoney(d.amount)}</span>
    </div>
    <div style="display:flex;justify-content:space-between;color:#475569;margin-bottom:4px;">
      <span>Previous balance</span>
      <span>${fmtMoney(d.previousBalance)}</span>
    </div>
    <div style="display:flex;justify-content:space-between;font-weight:800;color:#b91c1c;border-top:1px dashed #334155;padding-top:6px;">
      <span>Overall Balance</span>
      <span>${fmtMoney(d.overallBalance)}</span>
    </div>
  </div>
</body>
</html>`
  openPrintWindow(html)
}

export interface SoaPrintRow {
  date: string
  drNo: string
  jobCode: string
  patient: string
  remark: string
  description: string
  qty: number
  price: number
  amount: number
}

export function printStatementOfAccount(data: {
  dentist: string
  rows: SoaPrintRow[]
  totalBalance: number
}): void {
  const rowsHtml = data.rows
    .map(
      (r) => `
      <tr>
        <td>${escapeHtml(r.date)}</td>
        <td>${escapeHtml(r.drNo)}</td>
        <td>${escapeHtml(r.jobCode)}</td>
        <td>${escapeHtml(r.patient)}</td>
        <td>${escapeHtml(r.remark)}</td>
        <td>${escapeHtml(r.description)}</td>
        <td class="num">${escapeHtml(r.qty)}</td>
        <td class="num">${fmtMoney(r.price)}</td>
        <td class="num ${r.amount < 0 ? 'neg' : ''}">${fmtMoney(r.amount)}</td>
      </tr>`,
    )
    .join('')

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Statement of Account - ${escapeHtml(data.dentist)}</title>
  <style>${BASE_PRINT_CSS}</style>
</head>
<body>
  <div class="lab-head">
    <div>
      <div class="lab-name">${escapeHtml(HJM_LAB_INFO.name)}</div>
      <div class="lab-sub">${escapeHtml(HJM_LAB_INFO.address)} · Cell ${escapeHtml(HJM_LAB_INFO.cellphone)}</div>
    </div>
    <div style="text-align:right;font-size:16px;font-weight:800;">Statement of Account</div>
  </div>

  <div style="margin-bottom:10px;">
    <strong>Dentist:</strong> ${escapeHtml(data.dentist)}
  </div>

  <table>
    <thead>
      <tr>
        <th>Date</th>
        <th>DR No</th>
        <th>JobCode</th>
        <th>Patient</th>
        <th>Remark</th>
        <th>Description</th>
        <th class="num">Qty</th>
        <th class="num">Price</th>
        <th class="num">Amount</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>

  <div style="margin-top:16px;text-align:right;font-size:14px;font-weight:800;">
    Current Balance: PHP ${fmtMoney(data.totalBalance)}
  </div>
  <div style="margin-top:20px;font-size:10px;color:#64748b;">
    Printed ${escapeHtml(new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }))}
  </div>
</body>
</html>`
  openPrintWindow(html)
}

export interface RiderStop {
  rider: string
  clinic: string
  kind: 'P' | 'D' | 'DP'
  refCode: string
  amount: number
}

export function printRiderRunSheet(dateLabel: string, stops: RiderStop[]): void {
  const byRider = new Map<string, RiderStop[]>()
  stops.forEach((s) => {
    const key = s.rider || 'Unassigned'
    const list = byRider.get(key) || []
    list.push(s)
    byRider.set(key, list)
  })

  const sections = Array.from(byRider.entries())
    .map(
      ([rider, items]) => `
      <div style="margin-bottom:16px;page-break-inside:avoid;">
        <div style="font-size:13px;font-weight:800;border-bottom:1px solid #0f172a;padding-bottom:4px;margin-bottom:6px;">
          Messenger: ${escapeHtml(rider)} (${items.length} stops)
        </div>
        <table>
          <thead>
            <tr>
              <th>Type</th>
              <th>Clinic / Dentist</th>
              <th>DR / Pickup Ref</th>
              <th class="num">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${items
              .map(
                (i) => `
              <tr>
                <td><strong>${escapeHtml(i.kind)}</strong></td>
                <td>${escapeHtml(i.clinic)}</td>
                <td>${escapeHtml(i.refCode)}</td>
                <td class="num">${i.amount > 0 ? fmtMoney(i.amount) : '—'}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>`,
    )
    .join('')

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Daily Rider Run Sheet - ${escapeHtml(dateLabel)}</title>
  <style>${BASE_PRINT_CSS}</style>
</head>
<body>
  <div class="lab-head">
    <div>
      <div class="lab-name">${escapeHtml(HJM_LAB_INFO.name)}</div>
      <div class="lab-sub">Daily Messenger Dispatch &amp; Pick-up Sheet</div>
    </div>
    <div style="text-align:right;font-weight:700;">Date: ${escapeHtml(dateLabel)}</div>
  </div>
  ${sections || '<p>No stops scheduled.</p>'}
</body>
</html>`
  openPrintWindow(html)
}
