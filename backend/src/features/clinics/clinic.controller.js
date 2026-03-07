const ClinicService = require('./clinic.service');
const { sendSuccess, sendError } = require('../../shared/utils/response');
const logger = require('../../shared/utils/logger');

/**
 * Clinic controller for handling clinic endpoints
 * Validates: Requirements 25.1, 25.2, 25.3, 25.4, 25.5, 25.6
 */
class ClinicController {
  constructor() {
    this.clinicService = new ClinicService();
  }

  /**
   * Create clinic endpoint handler
   * POST /api/clinics
   */
  async createClinic(req, res) {
    try {
      const clinicData = req.body;
      
      const clinic = await this.clinicService.createClinic(clinicData);
      
      return sendSuccess(res, clinic, 201);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get all clinics endpoint handler
   * GET /api/clinics
   */
  async getClinics(req, res) {
    try {
      const filters = req.query;
      
      const clinics = await this.clinicService.getClinics(filters);
      
      return sendSuccess(res, clinics, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get clinic by ID endpoint handler
   * GET /api/clinics/:id
   */
  async getClinicById(req, res) {
    try {
      const clinicId = parseInt(req.params.id, 10);
      
      const clinic = await this.clinicService.getClinicById(clinicId);
      
      return sendSuccess(res, clinic, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Update clinic endpoint handler
   * PUT /api/clinics/:id
   */
  async updateClinic(req, res) {
    try {
      const clinicId = parseInt(req.params.id, 10);
      const updateData = req.body;
      
      const clinic = await this.clinicService.updateClinic(clinicId, updateData);
      
      return sendSuccess(res, clinic, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Delete clinic endpoint handler
   * DELETE /api/clinics/:id
   */
  async deleteClinic(req, res) {
    try {
      const clinicId = parseInt(req.params.id, 10);
      
      await this.clinicService.deleteClinic(clinicId);
      
      return sendSuccess(res, { message: 'Clinic deleted successfully' }, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }
}

module.exports = ClinicController;
