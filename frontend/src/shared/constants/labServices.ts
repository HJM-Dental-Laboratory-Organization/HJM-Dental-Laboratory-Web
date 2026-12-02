export type LabServiceCategory = 'Dentures' | 'Retainers' | 'Crowns' | 'Posts'

export interface LabService {
  id: string
  name: string
  category: LabServiceCategory
  unit: string
  price: number
  turnaroundDays: number
  description: string
}

export const LAB_SERVICES: LabService[] = [
  {
    id: 'flexible-denture',
    name: 'Flexible Denture',
    category: 'Dentures',
    unit: 'Per Piece',
    price: 3500,
    turnaroundDays: 5,
    description: 'Full flexible upper or lower denture (Shade A2/A3)',
  },
  {
    id: 'invisible-retainer',
    name: 'Invisible Retainer',
    category: 'Retainers',
    unit: 'Per Piece',
    price: 1200,
    turnaroundDays: 3,
    description: 'Clear vacuum-formed orthodontic retainer (Upper/Lower)',
  },
  {
    id: 'plastic-jacket-crown',
    name: 'Plastic Jacket Crown',
    category: 'Crowns',
    unit: 'Per Unit',
    price: 1800,
    turnaroundDays: 4,
    description: 'Unit acrylic plastic jacket crown with natural finish',
  },
  {
    id: 'flexible-post',
    name: 'Flexible Post',
    category: 'Posts',
    unit: 'Per Piece',
    price: 900,
    turnaroundDays: 3,
    description: 'Post flexible fiberglass core build-up (Shade A3.5)',
  },
  {
    id: 'pfm',
    name: 'Porcelain Fused to Metal (PFM)',
    category: 'Crowns',
    unit: 'Per Unit',
    price: 2800,
    turnaroundDays: 5,
    description: 'Standard high-strength metal ceramic crown',
  },
  {
    id: 'full-zirconia-crown',
    name: 'Full Zirconia Crown',
    category: 'Crowns',
    unit: 'Per Unit',
    price: 4500,
    turnaroundDays: 4,
    description: 'Monolithic translucent zirconia crown with high durability',
  },
  {
    id: 'hawley-retainer',
    name: 'Hawley Retainer',
    category: 'Retainers',
    unit: 'Per Piece',
    price: 1600,
    turnaroundDays: 3,
    description: 'Custom acrylic plate with stainless steel labial bow',
  },
  {
    id: 'denture-reline-repair',
    name: 'Denture Reline / Repair',
    category: 'Dentures',
    unit: 'Per Arch',
    price: 1100,
    turnaroundDays: 2,
    description: 'Hard or soft acrylic base relining and crack repair',
  },
]

export const LAB_SERVICE_CATEGORIES: Array<'All' | LabServiceCategory> = [
  'All',
  'Dentures',
  'Retainers',
  'Crowns',
  'Posts',
]

export const PHYSICAL_CASE_ITEMS = [
  'Porcelain',
  'Bite wax',
  'Shade guide',
  'Articulator',
] as const
