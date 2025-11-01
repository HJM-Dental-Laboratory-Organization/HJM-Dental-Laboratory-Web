export interface Client {
  id: number;
  name: string;
  email: string | null;
  created_at: string;
}

export interface Clinic {
  id: number;
  name: string;
  address: string | null;
  phone: string | null;
}

export interface JobOrder {
  id: number;
  client_id: number;
  clinic_id: number;
  description: string;
  status: 'new' | 'in-progress' | 'completed';
  created_at: string;
}
