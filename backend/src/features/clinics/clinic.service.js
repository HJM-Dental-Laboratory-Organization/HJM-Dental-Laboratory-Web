const ClinicRepository = require('./clinic.repository');
const logger = require('../../shared/utils/logger');
const {
  ValidationError,
  NotFoundError,
  ConflictError
} = require('../../shared/utils/errors');

/**
 * Clinic service for clinic management business logic
 * Validates: Requirements 25.1, 25.2, 25.3, 25.4, 25.5, 25.6, 25.7
 */
class ClinicService {
  constructor() {
    this.clinicRepository = new ClinicRepository();
  }

  /**
   * Create new clinic
   * @param {Object} clinicData - Clinic data
   * @returns {Promise<Object>}
   */
  async createClinic(clinicData) {
    try {
      const rawName = clinicData.name || clinicData.clinicName;
      const rawAddress = clinicData.address !== undefined ? clinicData.address : clinicData.clinicAddress;

      // Normalize clinic name
      const normalizedName = rawName.trim();

      // Check if clinic with same name already exists
      const existingClinic = await this.clinicRepository.findByName(normalizedName);
      
      if (existingClinic) {
        throw new ConflictError('A clinic with this name already exists');
      }

      // Create clinic
      const clinic = await this.clinicRepository.create({
        clinicName: normalizedName,
        clinicAddress: rawAddress || null
      });

      logger.info('Clinic created', {
        clinicId: clinic.clinicID,
        name: normalizedName
      });

      return clinic;
    } catch (error) {
      logger.error('Create clinic error', {
        clinicData,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Get all clinics with optional filtering
   * @param {Object} filters - Optional filters
   * @returns {Promise<Array>}
   */
  async getClinics(filters = {}) {
    try {
      const clinics = await this.clinicRepository.findAll(filters);

      logger.info('Retrieved clinics', {
        count: clinics.length,
        filters
      });

      return clinics;
    } catch (error) {
      logger.error('Get clinics error', {
        filters,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Get clinic by ID
   * @param {number} clinicId - Clinic ID
   * @returns {Promise<Object>}
   */
  async getClinicById(clinicId) {
    try {
      const clinic = await this.clinicRepository.findById(clinicId);

      if (!clinic) {
        throw new NotFoundError('Clinic not found');
      }

      return clinic;
    } catch (error) {
      logger.error('Get clinic by ID error', {
        clinicId,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Update clinic
   * @param {number} clinicId - Clinic ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>}
   */
  async updateClinic(clinicId, updateData) {
    try {
      // Check if clinic exists
      const clinic = await this.clinicRepository.findById(clinicId);

      if (!clinic) {
        throw new NotFoundError('Clinic not found');
      }

      // If name is being updated, check for duplicates
      if (updateData.name) {
        const normalizedName = updateData.name.trim();
        const existingClinic = await this.clinicRepository.findByName(normalizedName);
        
        if (existingClinic && existingClinic.clinicID !== clinicId) {
          throw new ConflictError('A clinic with this name already exists');
        }

        updateData.clinicName = normalizedName;
        delete updateData.name;
      }

      // If address is being updated, map to correct column name
      if (updateData.address !== undefined) {
        updateData.clinicAddress = updateData.address;
        delete updateData.address;
      }

      // Update clinic
      const updatedClinic = await this.clinicRepository.update(clinicId, updateData);

      logger.info('Clinic updated', {
        clinicId,
        updateData
      });

      return updatedClinic;
    } catch (error) {
      logger.error('Update clinic error', {
        clinicId,
        updateData,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Delete clinic (check for dependent clients)
   * @param {number} clinicId - Clinic ID
   * @returns {Promise<boolean>}
   */
  async deleteClinic(clinicId) {
    try {
      // Check if clinic exists
      const clinic = await this.clinicRepository.findById(clinicId);

      if (!clinic) {
        throw new NotFoundError('Clinic not found');
      }

      // Check for dependent clients
      const hasDependentClients = await this.clinicRepository.hasDependentClients(clinicId);

      if (hasDependentClients) {
        throw new ValidationError('Cannot delete clinic with associated clients');
      }

      // Delete clinic
      const success = await this.clinicRepository.delete(clinicId);

      if (success) {
        logger.info('Clinic deleted', {
          clinicId
        });
      }

      return success;
    } catch (error) {
      logger.error('Delete clinic error', {
        clinicId,
        error: error.message
      });
      throw error;
    }
  }
}

module.exports = ClinicService;
