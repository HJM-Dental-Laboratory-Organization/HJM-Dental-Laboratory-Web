const ClientService = require('./client.service');
const { sendSuccess, sendError } = require('../../shared/utils/response');
const logger = require('../../shared/utils/logger');

/**
 * Client controller for handling client endpoints
 * Validates: Requirements 5.1-5.6
 */
class ClientController {
  constructor() {
    this.clientService = new ClientService();
  }

  /**
   * Create client endpoint handler
   * POST /api/clients
   */
  async createClient(req, res) {
    try {
      const clientData = req.body;
      
      const client = await this.clientService.createClient(clientData);
      
      return sendSuccess(res, client, 201);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get all clients endpoint handler
   * GET /api/clients
   */
  async getClients(req, res) {
    try {
      const filters = req.query;
      
      const clients = await this.clientService.getClients(filters);
      
      return sendSuccess(res, clients, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get clients by clinic ID endpoint handler
   * GET /api/clients/clinic/:clinicId
   */
  async getClientsByClinic(req, res) {
    try {
      const clinicId = parseInt(req.params.clinicId, 10);
      const clients = await this.clientService.getClientsByClinicId(clinicId);
      return sendSuccess(res, clients, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get client by ID endpoint handler
   * GET /api/clients/:id
   */
  async getClientById(req, res) {
    try {
      const clientId = parseInt(req.params.id, 10);
      
      const client = await this.clientService.getClientById(clientId);
      
      return sendSuccess(res, client, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Update client endpoint handler
   * PUT /api/clients/:id
   */
  async updateClient(req, res) {
    try {
      const clientId = parseInt(req.params.id, 10);
      const updateData = req.body;
      
      const client = await this.clientService.updateClient(clientId, updateData);
      
      return sendSuccess(res, client, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Delete client endpoint handler
   * DELETE /api/clients/:id
   */
  async deleteClient(req, res) {
    try {
      const clientId = parseInt(req.params.id, 10);
      
      await this.clientService.deleteClient(clientId);
      
      return sendSuccess(res, { message: 'Client deleted successfully' }, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }
}

module.exports = ClientController;
