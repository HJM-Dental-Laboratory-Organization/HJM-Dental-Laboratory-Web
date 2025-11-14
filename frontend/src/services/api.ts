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
  cases: (JobOrder & { type: 'case' })[];
  clinics: (Clinic & { type: 'clinic' })[];
  clients: (Client & { type: 'client' })[];
}> => {
  try {
    const response = await api.get('/search', { params: { q: query } });
    return response.data || { cases: [], clinics: [], clients: [] };
  } catch (error) {
    // Fallback: search locally if endpoint doesn't exist
    return { cases: [], clinics: [], clients: [] };
  }
};
