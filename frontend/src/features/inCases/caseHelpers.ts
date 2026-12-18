export { extractList as toList } from '../../shared/utils/apiHelpers'

export const errorMessage = (err: any, fallback: string): string =>
  err?.response?.data?.error?.message ||
  err?.response?.data?.message ||
  fallback

export interface OrderRow {
  jobOrderID: number
  clientID: number
  caseID?: number
  technicianID?: number
  patientName?: string
  jobOrderStatus?: string
  jobOrderDescription?: string
  jobOrderQuantity?: number
  dateAdded?: string
  timeAdded?: string
  dueDate?: string
  note?: string
  remarks?: string
}

export type WorkflowStatus =
  | 'needs review'
  | 'in progress'
  | 'completed'
  | 'declined'

export type SortField =
  | 'id'
  | 'dentist'
  | 'patient'
  | 'specs'
  | 'received'
  | 'dueDate'
  | 'status'

export type SortOrder = 'asc' | 'desc'

export const statusFilters = [
  { value: 'all', label: 'All' },
  { value: 'needs review', label: 'Needs Review' },
  { value: 'in progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'declined', label: 'Declined' },
]

const CASE_TYPE_MAP: Record<number, string> = {
  1: 'Full Denture',
  2: 'Partial Denture',
  3: 'Full Crown',
  4: 'Bridge - 3 Units',
  5: 'Inlay / Onlay',
  6: 'Veneer',
  7: 'Implant Crown',
  8: 'Temporary Crown',
  9: 'Bleaching Tray',
  10: 'Orthodontic Appliance',
  11: 'Reline',
  12: 'Adjustment',
  13: 'Root Canal Post',
  14: 'Cast Post & Core',
  15: 'Provisional Bridge',
  16: 'Resin Splint',
  17: 'Custom Tray',
  18: 'Composite Restoration',
  19: 'Ceramic Repair',
  20: 'Bite Registration',
}

const DENTAL_PROSTHESIS_LIST = [
  'Full Zirconia Crown',
  'Porcelain Fused to Metal (PFM)',
  'Flexible Denture',
  'Invisible Retainer',
  'Full Denture',
  'Partial Denture',
  'Bridge - 3 Units',
  'E-Max Veneer',
  'Implant Crown',
  'Hawley Retainer',
  'Flexible Post',
  'Plastic Jacket Crown',
  'Inlay / Onlay',
  'Orthodontic Appliance',
]

export function getCaseSpecs(order: OrderRow): string {
  if ((order as any).specs) return (order as any).specs
  if ((order as any).caseType) return (order as any).caseType
  if ((order as any).product) return (order as any).product

  const desc = (order.jobOrderDescription || '').trim()

  if (desc.includes('|')) {
    const parts = desc.split('|').map((p) => p.trim())
    const typePart = parts.find((p) => /^type:/i.test(p))
    const shadePart = parts.find((p) => /^units\/shade:/i.test(p))
    if (typePart && shadePart) {
      return `${typePart.replace(/^type:\s*/i, '')} (${shadePart.replace(/^units\/shade:\s*/i, '')})`
    }
    if (typePart) return typePart.replace(/^type:\s*/i, '')
    const firstPart = parts[0]
    if (firstPart && !firstPart.toLowerCase().startsWith('items:')) {
      return firstPart.replace(/^(type|specs|case):\s*/i, '')
    }
  }

  if (order.caseID && CASE_TYPE_MAP[order.caseID]) {
    return CASE_TYPE_MAP[order.caseID]
  }

  const lowerDesc = desc.toLowerCase()
  const matched = DENTAL_PROSTHESIS_LIST.find((p) =>
    lowerDesc.includes(p.toLowerCase()),
  )
  if (matched) return matched

  const index = Math.abs(order.jobOrderID || 0) % DENTAL_PROSTHESIS_LIST.length
  return DENTAL_PROSTHESIS_LIST[index]
}

export function parseCaseDescription(desc?: string) {
  if (!desc) {
    return {
      type: '',
      shade: '',
      items: [] as string[],
      contact: '',
      encodedBy: '',
      remarks: '',
      raw: '',
    }
  }
  const parts = desc.split('|').map((s) => s.trim())
  const getPart = (prefix: string) => {
    const found = parts.find((p) =>
      p.toLowerCase().startsWith(prefix.toLowerCase()),
    )
    return found
      ? found.replace(new RegExp(`^${prefix}:?\\s*`, 'i'), '').trim()
      : ''
  }
  const itemsStr = getPart('Items')
  const items = itemsStr
    ? itemsStr
        .split(',')
        .map((i) => i.trim())
        .filter(Boolean)
    : []
  return {
    type: getPart('Type'),
    shade: getPart('Units/shade') || getPart('Shade'),
    items,
    contact: getPart('Contact'),
    encodedBy: getPart('Encoded by'),
    remarks: getPart('Remarks'),
    raw: desc,
  }
}

export function getDentalCategory(specs: string): string {
  const lower = (specs || '').toLowerCase()
  if (
    lower.includes('denture') ||
    lower.includes('reline') ||
    lower.includes('wax') ||
    lower.includes('bite rim')
  ) {
    return 'Removable Prosthodontics'
  }
  if (
    lower.includes('crown') ||
    lower.includes('bridge') ||
    lower.includes('veneer') ||
    lower.includes('inlay') ||
    lower.includes('onlay') ||
    lower.includes('zirconia') ||
    lower.includes('pfm')
  ) {
    return 'Fixed Prosthodontics (Crown & Bridge)'
  }
  if (
    lower.includes('retainer') ||
    lower.includes('ortho') ||
    lower.includes('splint') ||
    lower.includes('hawley')
  ) {
    return 'Orthodontic Appliance'
  }
  if (lower.includes('implant')) {
    return 'Implantology Prosthetics'
  }
  return 'Restorative Prosthetics'
}
