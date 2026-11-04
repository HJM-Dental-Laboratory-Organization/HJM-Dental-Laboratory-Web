export interface Client {
  clientID: number
  clinicID?: number
  clientName: string
  contactInfo?: string
}

export interface Clinic {
  clinicID: number
  clinicName: string
  clinicAddress: string | null
  dentistName?: string
  phone?: string
  email?: string
  status?: 'active' | 'inactive'
}

export interface JobOrder {
  jobOrderID: number
  clientID: number
  caseID?: number
  technicianID?: number
  patientName?: string
  timeAdded?: string
  dateAdded?: string
  jobOrderStatus: 'new' | 'in-progress' | 'completed' | 'cancelled'
  jobOrderDescription?: string
  jobOrderQuantity?: number
  dueDate?: string
  completionDate?: string
  note?: string
  remarks?: string
  imgAttachment?: any
  client_name?: string
  clinic_name?: string
  dentistName?: string
  clientName?: string
}

export interface Payment {
  id: number
  joborder_id: number
  amount: number
  paid_at: string
}

export interface ApiResponse<T> {
  value: T[]
  Count: number
}

export interface DashboardStats {
  totalClients: number
  totalClinics: number
  activeOrders: number
}
