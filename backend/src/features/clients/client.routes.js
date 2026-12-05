const express = require('express');
const ClientController = require('./client.controller');
const { validateBody } = require('../../shared/middleware/validator.middleware');
const {
  authenticateToken,
  requireLabRead,
  requireCaseWrite,
} = require('../../shared/middleware/auth.middleware');
const {
  createClientSchema,
  updateClientSchema
} = require('./client.validator');

const router = express.Router();
const clientController = new ClientController();

/**
 * POST /api/clients
 * Create new client
 * Requires authentication
 * Validates: Requirements 5.1, 5.2
 */
router.post(
  '/',
  authenticateToken,
  requireCaseWrite,
  validateBody(createClientSchema),
  (req, res) => clientController.createClient(req, res)
);

/**
 * GET /api/clients
 * Get all clients with optional filtering
 * Requires authentication
 * Validates: Requirement 5.3
 */
router.get(
  '/',
  authenticateToken,
  requireLabRead,
  (req, res) => clientController.getClients(req, res)
);

/**
 * GET /api/clients/clinic/:clinicId
 * Get clients by clinic ID
 * Requires authentication
 */
router.get(
  '/clinic/:clinicId',
  authenticateToken,
  requireLabRead,
  (req, res) => clientController.getClientsByClinic(req, res)
);

/**
 * GET /api/clients/:id
 * Get client by ID
 * Requires authentication
 * Validates: Requirement 5.4
 */
router.get(
  '/:id',
  authenticateToken,
  requireLabRead,
  (req, res) => clientController.getClientById(req, res)
);

/**
 * PUT /api/clients/:id
 * Update client
 * Requires authentication
 * Validates: Requirements 5.5, 5.1
 */
router.put(
  '/:id',
  authenticateToken,
  requireCaseWrite,
  validateBody(updateClientSchema),
  (req, res) => clientController.updateClient(req, res)
);

/**
 * DELETE /api/clients/:id
 * Delete client (checks for dependent job orders)
 * Requires authentication
 * Validates: Requirements 5.6, 5.7
 */
router.delete(
  '/:id',
  authenticateToken,
  requireCaseWrite,
  (req, res) => clientController.deleteClient(req, res)
);

module.exports = router;
