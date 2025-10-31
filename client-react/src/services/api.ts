import axios from 'axios';
import { Client, Clinic, JobOrder } from '../types/api';

const api = axios.create({
  baseURL: 'http://localhost:3000/api'
});

export const getClients = async (): Promise<Client[]> => {
  const response = await api.get('/clients');
  return response.data;
};

export const createClient = async (client: Pick<Client, 'name' | 'email'>): Promise<Client> => {
  const response = await api.post('/clients', client);
  return response.data;
};

export const getClinics = async (): Promise<Clinic[]> => {
  const response = await api.get('/clinics');
  return response.data;
};

export const getJobOrders = async (): Promise<JobOrder[]> => {
  const response = await api.get('/joborders');
  return response.data;
};