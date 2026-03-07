const request = require('supertest');
const express = require('express');
const clinicRoutes = require('./clinic.routes');
const { createPool, closePool } = require('../../shared/database/connection');
const { errorHandler } = require('../../shared/middleware/errorHandler.middleware');
const jwt = require('jsonwebtoken');

/**
 * Integration tests for clinic controller and routes
 * Validates: Requirements 25.1-25.6
 */

const app = express();
app.use(express.json());
app.use('/api/clinics', clinicRoutes);
app.use(errorHandler); // Add error handler middleware

// Mock JWT secret for testing
process.env.JWT_SECRET = 'test-secret';

// Generate test token
const generateToken = (user = { userID: 1, email: 'test@example.com', role: 'admin' }) => {
  return jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '1h' });
};

describe('Clinic Controller Integration Tests', () => {
  let testClinicId;
  let authToken;
  let pool;

  beforeAll(async () => {
    authToken = generateToken();
    pool = createPool();
  });

  afterAll(async () => {
    // Clean up test data
    if (testClinicId) {
      await pool.execute('DELETE FROM clinic WHERE clinicID = ?', [testClinicId]);
    }
    await closePool();
  });

  describe('POST /api/clinics', () => {
    it('should create a new clinic with valid data', async () => {
      const response = await request(app)
        .post('/api/clinics')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Clinic Integration',
          address: '123 Test Street'
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('clinicID');
      expect(response.body.data.clinicName).toBe('Test Clinic Integration');
      expect(response.body.data.clinicAddress).toBe('123 Test Street');

      testClinicId = response.body.data.clinicID;
    });

    it('should reject clinic with name too short', async () => {
      const response = await request(app)
        .post('/api/clinics')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'A',
          address: '123 Test Street'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject request without authentication', async () => {
      const response = await request(app)
        .post('/api/clinics')
        .send({
          name: 'Test Clinic',
          address: '123 Test Street'
        });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/clinics', () => {
    it('should retrieve all clinics', async () => {
      const response = await request(app)
        .get('/api/clinics')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should reject request without authentication', async () => {
      const response = await request(app)
        .get('/api/clinics');

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/clinics/:id', () => {
    it('should retrieve clinic by ID', async () => {
      const response = await request(app)
        .get(`/api/clinics/${testClinicId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.clinicID).toBe(testClinicId);
    });

    it('should return 404 for non-existent clinic', async () => {
      const response = await request(app)
        .get('/api/clinics/999999')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/clinics/:id', () => {
    it('should update clinic with valid data', async () => {
      const response = await request(app)
        .put(`/api/clinics/${testClinicId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Updated Test Clinic',
          address: '456 Updated Street'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.clinicName).toBe('Updated Test Clinic');
      expect(response.body.data.clinicAddress).toBe('456 Updated Street');
    });

    it('should reject update with invalid name length', async () => {
      const response = await request(app)
        .put(`/api/clinics/${testClinicId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'A'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/clinics/:id', () => {
    it('should delete clinic without dependent clients', async () => {
      const response = await request(app)
        .delete(`/api/clinics/${testClinicId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify deletion
      const verifyResponse = await request(app)
        .get(`/api/clinics/${testClinicId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(verifyResponse.status).toBe(404);

      testClinicId = null; // Prevent cleanup attempt
    });
  });
});
