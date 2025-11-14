import axios from 'axios';
import { Client, Clinic, JobOrder, ApiResponse, DashboardStats } from '../types/api';

// Use environment variable for API URL, fallback to relative path for Docker environments
const getApiBaseUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_URL;

  if (envUrl) {
    return `${envUrl}/api`;
  }

  // Fallback to relative path for Docker environments
  return '/api';
};

const api = axios.create({
  baseURL: getApiBaseUrl()
});

export const getClients = async (): Promise<ApiResponse<Client>> => {
  const response = await api.get<ApiResponse<Client>>('/clients');
  return response.data;
};

export const createClient = async (client: Pick<Client, 'clientName' | 'contactInfo' | 'clinicID'>): Promise<Client> => {
  const response = await api.post<Client>('/clients', client);
  return response.data;
};

export const getClinics = async (): Promise<ApiResponse<Clinic>> => {
  const response = await api.get<ApiResponse<Clinic>>('/clinics');
  return response.data;
};

export const createClinic = async (clinic: { name: string; address: string | null }): Promise<Clinic> => {
  const payload = { clinicName: clinic.name, clinicAddress: clinic.address };
  const response = await api.post<Clinic>('/clinics', payload);
  return response.data;
};

export const updateClinic = async (id: number, clinic: { name: string; address: string | null }): Promise<Clinic> => {
  const payload = { clinicName: clinic.name, clinicAddress: clinic.address };
  const response = await api.put<Clinic>(`/clinics/${id}`, payload);
  return response.data;
};

export const getJobOrders = async (): Promise<ApiResponse<JobOrder>> => {
  const response = await api.get<ApiResponse<JobOrder>>('/joborders');
  return response.data;
};

export const getRecentJobOrders = async (limit: number = 5): Promise<JobOrder[]> => {
  const response = await api.get<JobOrder[]>(`/joborders/recent?limit=${limit}`);
  return response.data;
};

export const getDashboardStats = async (): Promise<DashboardStats> => {
  const response = await api.get<DashboardStats>('/stats/dashboard');
  return response.data;
};

export const createJobOrder = async (jobOrder: Pick<JobOrder, 'clientID' | 'caseID' | 'technicianID' | 'patientName' | 'timeAdded' | 'dateAdded' | 'jobOrderStatus' | 'jobOrderDescription' | 'jobOrderQuantity' | 'dueDate' | 'completionDate' | 'note' | 'remarks'>): Promise<JobOrder> => {
  const response = await api.post<JobOrder>('/joborders', jobOrder);
  return response.data;
};

export const globalSearch = async (query: string): Promise<{
  cases: JobOrder[];
  clinics: Clinic[];
  clients: Client[];
}> => {
  const lowerQuery = query.toLowerCase();

  try {
    // Try backend search endpoint first
    const response = await api.get('/search', { params: { q: lowerQuery } });
    if (response.data && response.data.cases) {
      return response.data;
    }
  } catch (error) {
    // Continue to fallback search
  }

  // Fallback: fetch all data and search client-side
  try {
    const [jobOrdersRes, clinicsRes, clientsRes] = await Promise.all([
      api.get<ApiResponse<JobOrder>>('/joborders'),
      api.get<ApiResponse<Clinic>>('/clinics'),
      api.get<ApiResponse<Client>>('/clients'),
    ]);

    const jobOrders = jobOrdersRes.data.value || [];
    const clinics = clinicsRes.data.value || [];
    const clients = clientsRes.data.value || [];

    // Filter based on query
    const filteredCases = jobOrders.filter(job => {
      const caseNum = String(job.caseID || '').toLowerCase();
      const patientName = (job.patientName || '').toLowerCase();
      const description = (job.jobOrderDescription || '').toLowerCase();

      return caseNum.includes(lowerQuery) ||
             patientName.includes(lowerQuery) ||
             description.includes(lowerQuery);
    });

    const filteredClinics = clinics.filter(clinic => {
      const name = (clinic.clinicName || '').toLowerCase();
      const address = (clinic.clinicAddress || '').toLowerCase();

      return name.includes(lowerQuery) || address.includes(lowerQuery);
    });

    const filteredClients = clients.filter(client => {
      const name = (client.clientName || '').toLowerCase();
      const contact = (client.contactInfo || '').toLowerCase();

      return name.includes(lowerQuery) || contact.includes(lowerQuery);
    });

    return {
      cases: filteredCases,
      clinics: filteredClinics,
      clients: filteredClients,
    };
  } catch (error) {
    console.error('Global search error:', error);
    return { cases: [], clinics: [], clients: [] };
  }
};
