const ClientRepository = require('./client.repository');
const ClinicRepository = require('../clinics/clinic.repository');
const logger = require('../../shared/utils/logger');
const {
  ValidationError,
  NotFoundError
} = require('../../shared/utils/errors');

/**
 * Client service for client management business logic
 * Validates: Requirements 5.1-5.7
 */
class ClientService {
  constructor() {
    this.clientRepository = new ClientRepository();
    this.clinicRepository = new ClinicRepository();
  }

  /**
   * Create new client (validate clinic exists)
   * @param {Object} clientData - Client data
   * @returns {Promise<Object>}
   */
  async createClient(clientData) {
    try {
      // Normalize client name
      const normalizedName = clientData.clientName.trim();

      // If clinic ID is provided, validate it exists
      if (clientData.clinicID) {
        const clinic = await this.clinicRepository.findById(clientData.clinicID);
        if (!clinic) {
          throw new ValidationError('Clinic not found');
        }
      }

      // Create client
      const client = await this.clientRepository.create({
        clientName: normalizedName,
        clinicID: clientData.clinicID || null,
        contactInfo: clientData.contactInfo || null
      });

      logger.info('Client created', {
        clientId: client.clientID,
        name: normalizedName,
        clinicId: clientData.clinicID
      });

      return client;
    } catch (error) {
      logger.error('Create client error', {
        clientData,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Get all clients with optional filtering
   * @param {Object} filters - Optional filters
   * @returns {Promise<Array>}
   */
  async getClients(filters = {}) {
    try {
      let clients;
      if (filters.clinicID) {
        clients = await this.clientRepository.findByClinicId(parseInt(filters.clinicID, 10));
      } else {
        clients = await this.clientRepository.findAll(filters);
      }

      logger.info('Retrieved clients', {
        count: clients.length,
        filters
      });

      return clients;
    } catch (error) {
      logger.error('Get clients error', {
        filters,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Get clients by clinic ID
   * @param {number} clinicId - Clinic ID
   * @returns {Promise<Array>}
   */
  async getClientsByClinicId(clinicId) {
    return this.clientRepository.findByClinicId(clinicId);
  }

  /**
   * Get client by ID
   * @param {number} clientId - Client ID
   * @returns {Promise<Object>}
   */
  async getClientById(clientId) {
    try {
      const client = await this.clientRepository.findById(clientId);

      if (!client) {
        throw new NotFoundError('Client not found');
      }

      return client;
    } catch (error) {
      logger.error('Get client by ID error', {
        clientId,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Update client
   * @param {number} clientId - Client ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>}
   */
  async updateClient(clientId, updateData) {
    try {
      // Check if client exists
      const client = await this.clientRepository.findById(clientId);

      if (!client) {
        throw new NotFoundError('Client not found');
      }

      // If clinic ID is being updated, validate it exists
      if (updateData.clinicID !== undefined && updateData.clinicID !== null) {
        const clinic = await this.clinicRepository.findById(updateData.clinicID);
        if (!clinic) {
          throw new ValidationError('Clinic not found');
        }
      }

      // Map field names if needed
      if (updateData.clientName !== undefined) {
        updateData.clientName = updateData.clientName.trim();
      }

      // Update client
      const updatedClient = await this.clientRepository.update(clientId, updateData);

      logger.info('Client updated', {
        clientId,
        updateData
      });

      return updatedClient;
    } catch (error) {
      logger.error('Update client error', {
        clientId,
        updateData,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Delete client (check for dependent job orders)
   * @param {number} clientId - Client ID
   * @returns {Promise<boolean>}
   */
  async deleteClient(clientId) {
    try {
      // Check if client exists
      const client = await this.clientRepository.findById(clientId);

      if (!client) {
        throw new NotFoundError('Client not found');
      }

      // Check for dependent job orders
      const hasDependentJobOrders = await this.clientRepository.hasDependentJobOrders(clientId);

      if (hasDependentJobOrders) {
        throw new ValidationError('Cannot delete client with associated job orders');
      }

      // Delete client
      const success = await this.clientRepository.delete(clientId);

      if (success) {
        logger.info('Client deleted', {
          clientId
        });
      }

      return success;
    } catch (error) {
      logger.error('Delete client error', {
        clientId,
        error: error.message
      });
      throw error;
    }
  }
}

module.exports = ClientService;
