const request = require('supertest');
const app = require('./app');
const { closePool } = require('./shared/database/connection');

describe('Express Application Wiring (app.js)', () => {
  beforeAll(() => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';
  });

  afterAll(async () => {
    await closePool();
  });

  describe('Health Check Endpoints', () => {
    it('GET /health should return 200 and healthy status', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('healthy');
      expect(res.body.data).toHaveProperty('database');
    });

    it('GET /api/health should return 200 and healthy status', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('healthy');
    });
  });

  describe('Route Mounting & Authentication Guard', () => {
    const protectedEndpoints = [
      '/api/clients',
      '/api/clinics',
      '/api/joborders',
      '/api/job-orders',
      '/api/dashboard',
      '/api/stats/dashboard',
      '/api/payments',
      '/api/users',
      '/api/invitations',
      '/api/search?q=test'
    ];

    it.each(protectedEndpoints)(
      'GET %s should require authentication (401 without token)',
      async (endpoint) => {
        const res = await request(app).get(endpoint);
        expect(res.status).toBe(401);
        expect(res.body.success).toBe(false);
      }
    );

    it('POST /api/auth/logout should return 200', async () => {
      const res = await request(app).post('/api/auth/logout');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('POST /api/invitations/validate should validate request body properly', async () => {
      const res = await request(app).post('/api/invitations/validate').send({});
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('404 Not Found Handler', () => {
    it('should return 404 for unknown API routes', async () => {
      const res = await request(app).get('/api/non-existent-route');
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });
  });
});

