import axios from 'axios';
import { Client, Clinic, JobOrder, ApiResponse, DashboardStats } from '../types/api';

// Use environment variable for API URL, fallback to relative path for Docker environments
const getApiBaseUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_URL;

  // If no env URL or if it's localhost (not accessible from browser), use relative paths
  if (!envUrl || envUrl.includes('localhost') || envUrl.includes('127.0.0.1')) {
    return '/api';
  }
  if (envUrl) {
    return `${envUrl}/api`;
  }

  // Fallback to relative path for Docker environments
  return '/api';
};

const api = axios.create({
  baseURL: getApiBaseUrl()
});

// Add JWT token to all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hjm_auth_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Don't auto-redirect to login for auth endpoints (login/register/forgot)
      const url = error.config?.url || '';
      if (!url.includes('/auth/login') && !url.includes('/auth/register') && !url.includes('/auth/forgot-password')) {
        localStorage.removeItem('hjm_auth_token');
        localStorage.removeItem('hjm_user');
        window.location.href = '/login';
      }
      // Otherwise let the caller handle the error (so login page doesn't reload on invalid creds)
    }
    return Promise.reject(error);
  }
);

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

export const getUsers = async () => {
  const response = await api.get('/users');
  // response.data expected: { success: true, data: [...] }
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

// --- Auth API calls ---
export const login = (email: string, password: string) => {
  console.log('[API] Login attempt:', { email, apiBaseUrl: api.defaults.baseURL });
  return api.post('/auth/login', { email, password }).then(res => {
    console.log('[API] Login response:', res.data);
    return res;
  }).catch(err => {
    const errorDetails = {
      status: err.response?.status,
      statusText: err.response?.statusText,
      data: err.response?.data,
      message: err.message,
      url: err.config?.url,
      baseURL: err.config?.baseURL,
      code: err.code
    };
    console.error('[API] Login error details:', JSON.stringify(errorDetails, null, 2));
    console.error('[API] Full error:', err.toString());
    throw err;
  });
};

export const register = (name: string, email: string, password: string, inviteCode: string) =>
  api.post('/auth/register', { name, email, password, inviteCode });

export const getCurrentUser = () => api.get('/auth/me');

export const logout = () => api.post('/auth/logout');

export const forgotPassword = (email: string) => api.post('/auth/forgot-password', { email });
export const resetPassword = (token: string, password: string) =>
  api.post('/auth/reset-password', { token, password });

export default api;
