import { api } from './axiosInstance';
import { API_ENDPOINTS } from '../constants';
import { JobOrder, Clinic, Client } from '../types/api';

/**
 * Global search API service module
 */

export const searchService = {
  search: async (query: string) => {
    const lowerQuery = query.toLowerCase();

    try {
      const response = await api.get(API_ENDPOINTS.SEARCH, { params: { q: lowerQuery } });
      if (response.data && response.data.cases) {
        return response.data;
      }
    } catch (error) {
      // Continue to fallback search
    }

    // Fallback: fetch all data and search client-side
    try {
      const [jobOrdersRes, clinicsRes, clientsRes] = await Promise.all([
        api.get(API_ENDPOINTS.JOB_ORDERS),
        api.get(API_ENDPOINTS.CLINICS),
        api.get(API_ENDPOINTS.CLIENTS),
      ]);

      const jobOrders = jobOrdersRes.data.value || [];
      const clinics = clinicsRes.data.value || [];
      const clients = clientsRes.data.value || [];

      const filteredCases = jobOrders.filter((job: JobOrder) => {
        const caseNum = String(job.caseID || '').toLowerCase();
        const patientName = (job.patientName || '').toLowerCase();
        const description = (job.jobOrderDescription || '').toLowerCase();

        return (
          caseNum.includes(lowerQuery) ||
          patientName.includes(lowerQuery) ||
          description.includes(lowerQuery)
        );
      });

      const filteredClinics = clinics.filter((clinic: Clinic) => {
        const name = (clinic.clinicName || '').toLowerCase();
        const address = (clinic.clinicAddress || '').toLowerCase();

        return name.includes(lowerQuery) || address.includes(lowerQuery);
      });

      const filteredClients = clients.filter((client: Client) => {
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
  },
};
