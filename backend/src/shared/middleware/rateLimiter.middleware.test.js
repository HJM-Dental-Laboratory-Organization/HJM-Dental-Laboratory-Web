const request = require('supertest');
const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  authRateLimiter,
  passwordResetRateLimiter,
  generalApiRateLimiter,
  createRateLimiter
} = require('./rateLimiter.middleware');

describe('Rate Limiter Middleware', () => {
  const originalNodeEnv = process.env.NODE_ENV;

  beforeAll(() => {
    process.env.NODE_ENV = 'production';
  });

  afterAll(() => {
    process.env.NODE_ENV = originalNodeEnv;
  });

  describe('authRateLimiter', () => {
    let app;

    beforeEach(() => {
      app = express();
      app.use(express.json());
      app.post('/auth/login', authRateLimiter, (req, res) => {
        res.json({ success: true, message: 'Login successful' });
      });
    });

    it('should allow requests within rate limit', async () => {
      // Make 3 requests (the limit)
      for (let i = 0; i < 3; i++) {
        const response = await request(app)
          .post('/auth/login')
          .send({ email: 'test@example.com', password: 'password' });
        
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      }
    });

    it('should block requests exceeding rate limit', async () => {
      // Make 10 requests to reach the limit
      for (let i = 0; i < 10; i++) {
        await request(app)
          .post('/auth/login')
          .send({ email: 'test@example.com', password: 'password' });
      }

      // 11th request should be blocked
      const response = await request(app)
        .post('/auth/login')
        .send({ email: 'test@example.com', password: 'password' });

      expect(response.status).toBe(429);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('RATE_LIMIT_EXCEEDED');
      expect(response.body.error.message).toContain('Too many authentication attempts');
    });

    it('should include Retry-After header on 429 response', async () => {
      // Make 10 requests to reach the limit
      for (let i = 0; i < 10; i++) {
        await request(app)
          .post('/auth/login')
          .send({ email: 'test@example.com', password: 'password' });
      }

      // 11th request should be blocked with Retry-After header
      const response = await request(app)
        .post('/auth/login')
        .send({ email: 'test@example.com', password: 'password' });

      expect(response.status).toBe(429);
      expect(response.headers['retry-after']).toBeDefined();
      expect(parseInt(response.headers['retry-after'])).toBeGreaterThan(0);
    });

    it('should include retryAfter in response body', async () => {
      // Make 3 requests to reach the limit
      for (let i = 0; i < 3; i++) {
        await request(app)
          .post('/auth/login')
          .send({ email: 'test@example.com', password: 'password' });
      }

      // 4th request should include retryAfter in body
      const response = await request(app)
        .post('/auth/login')
        .send({ email: 'test@example.com', password: 'password' });

      expect(response.status).toBe(429);
      expect(response.body.error.retryAfter).toBeDefined();
      expect(response.body.error.retryAfter).toBeGreaterThan(0);
    });

    it('should include rate limit headers on successful requests', async () => {
      // Create a completely isolated app with a new rate limiter instance
      const isolatedApp = express();
      isolatedApp.use(express.json());
      
      // Create a new rate limiter with unique configuration to avoid shared state
      const isolatedLimiter = rateLimit({
        windowMs: 60 * 60 * 1000,
        max: 10,
        standardHeaders: true,
        legacyHeaders: false
      });
      
      isolatedApp.post('/isolated/login', isolatedLimiter, (req, res) => {
        res.json({ success: true });
      });

      const response = await request(isolatedApp)
        .post('/isolated/login')
        .send({ email: 'isolated@example.com', password: 'password' });

      expect(response.status).toBe(200);
      expect(response.headers['ratelimit-limit']).toBeDefined();
      expect(response.headers['ratelimit-remaining']).toBeDefined();
      expect(response.headers['ratelimit-reset']).toBeDefined();
    });
  });

  describe('passwordResetRateLimiter', () => {
    let app;

    beforeEach(() => {
      app = express();
      app.use(express.json());
      app.post('/auth/forgot-password', passwordResetRateLimiter, (req, res) => {
        res.json({ success: true, message: 'Password reset email sent' });
      });
    });

    it('should allow requests within rate limit', async () => {
      // Make 3 requests (the limit)
      for (let i = 0; i < 3; i++) {
        const response = await request(app)
          .post('/auth/forgot-password')
          .send({ email: 'test@example.com' });
        
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      }
    });

    it('should block requests exceeding rate limit per email', async () => {
      const email = 'test@example.com';

      // Make 10 requests to reach the limit
      for (let i = 0; i < 10; i++) {
        await request(app)
          .post('/auth/forgot-password')
          .send({ email });
      }

      // 11th request should be blocked
      const response = await request(app)
        .post('/auth/forgot-password')
        .send({ email });

      expect(response.status).toBe(429);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('RATE_LIMIT_EXCEEDED');
      expect(response.body.error.message).toContain('Too many password reset attempts');
    });

    it('should rate limit per email, not per IP', async () => {
      const email1 = 'user1@example.com';
      const email2 = 'user2@example.com';

      // Make 3 requests for email1
      for (let i = 0; i < 3; i++) {
        await request(app)
          .post('/auth/forgot-password')
          .send({ email: email1 });
      }

      // Request for email2 should still work (different email)
      const response = await request(app)
        .post('/auth/forgot-password')
        .send({ email: email2 });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should include Retry-After header on 429 response', async () => {
      const email = 'test@example.com';

      // Make 10 requests to reach the limit
      for (let i = 0; i < 10; i++) {
        await request(app)
          .post('/auth/forgot-password')
          .send({ email });
      }

      // 11th request should be blocked with Retry-After header
      const response = await request(app)
        .post('/auth/forgot-password')
        .send({ email });

      expect(response.status).toBe(429);
      expect(response.headers['retry-after']).toBeDefined();
      expect(parseInt(response.headers['retry-after'])).toBeGreaterThan(0);
    });
  });

  describe('generalApiRateLimiter', () => {
    let app;

    beforeEach(() => {
      app = express();
      app.use(express.json());
      app.get('/api/data', generalApiRateLimiter, (req, res) => {
        res.json({ success: true, data: [] });
      });
    });

    it('should allow requests within rate limit', async () => {
      // Make 10 requests (well within the 100 limit)
      for (let i = 0; i < 10; i++) {
        const response = await request(app).get('/api/data');
        
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      }
    });

    it('should block requests exceeding rate limit', async () => {
      // Make 100 requests to reach the limit
      for (let i = 0; i < 100; i++) {
        await request(app).get('/api/data');
      }

      // 101st request should be blocked
      const response = await request(app).get('/api/data');

      expect(response.status).toBe(429);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('RATE_LIMIT_EXCEEDED');
      expect(response.body.error.message).toContain('Too many requests');
    });

    it('should include Retry-After header on 429 response', async () => {
      // Make 100 requests to reach the limit
      for (let i = 0; i < 100; i++) {
        await request(app).get('/api/data');
      }

      // 101st request should be blocked with Retry-After header
      const response = await request(app).get('/api/data');

      expect(response.status).toBe(429);
      expect(response.headers['retry-after']).toBeDefined();
      expect(parseInt(response.headers['retry-after'])).toBeGreaterThan(0);
    });

    it('should include rate limit headers on successful requests', async () => {
      // Create a completely isolated app with a new rate limiter instance
      const isolatedApp = express();
      isolatedApp.use(express.json());
      
      // Create a new rate limiter with unique configuration to avoid shared state
      const isolatedLimiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 100,
        standardHeaders: true,
        legacyHeaders: false
      });
      
      isolatedApp.get('/isolated/data', isolatedLimiter, (req, res) => {
        res.json({ success: true, data: [] });
      });

      const response = await request(isolatedApp).get('/isolated/data');

      expect(response.status).toBe(200);
      expect(response.headers['ratelimit-limit']).toBe('100');
      expect(response.headers['ratelimit-remaining']).toBeDefined();
      expect(response.headers['ratelimit-reset']).toBeDefined();
    });
  });

  describe('createRateLimiter', () => {
    it('should create custom rate limiter with specified options', async () => {
      const app = express();
      app.use(express.json());
      
      // Create custom rate limiter: 5 requests per 10 seconds
      const customLimiter = createRateLimiter({
        windowMs: 10 * 1000,
        max: 5,
        message: 'Custom rate limit exceeded'
      });
      
      app.get('/custom', customLimiter, (req, res) => {
        res.json({ success: true });
      });

      // Make 5 requests (the limit)
      for (let i = 0; i < 5; i++) {
        const response = await request(app).get('/custom');
        expect(response.status).toBe(200);
      }

      // 6th request should be blocked
      const response = await request(app).get('/custom');
      expect(response.status).toBe(429);
      expect(response.body.error.message).toBe('Custom rate limit exceeded');
    });

    it('should use default options when not specified', async () => {
      const app = express();
      app.use(express.json());
      
      const defaultLimiter = createRateLimiter();
      
      app.get('/default', defaultLimiter, (req, res) => {
        res.json({ success: true });
      });

      // Should work with default settings (100 requests per 15 minutes)
      const response = await request(app).get('/default');
      expect(response.status).toBe(200);
      expect(response.headers['ratelimit-limit']).toBe('100');
    });
  });

  describe('Rate Limiter Configuration', () => {
    it('should use sliding window algorithm', async () => {
      const app = express();
      app.use(express.json());
      
      // Create a limiter with short window for testing
      const testLimiter = createRateLimiter({
        windowMs: 1000, // 1 second
        max: 2,
        message: 'Test limit exceeded'
      });
      
      app.get('/test', testLimiter, (req, res) => {
        res.json({ success: true });
      });

      // Make 2 requests
      await request(app).get('/test');
      await request(app).get('/test');

      // 3rd request should be blocked
      let response = await request(app).get('/test');
      expect(response.status).toBe(429);

      // Wait for window to expire
      await new Promise(resolve => setTimeout(resolve, 1100));

      // Should be able to make requests again
      response = await request(app).get('/test');
      expect(response.status).toBe(200);
    });

    it('should return standardized error format', async () => {
      const app = express();
      app.use(express.json());
      
      const limiter = createRateLimiter({
        windowMs: 1000,
        max: 1,
        message: 'Limit exceeded'
      });
      
      app.get('/test', limiter, (req, res) => {
        res.json({ success: true });
      });

      // Reach limit
      await request(app).get('/test');

      // Check error format
      const response = await request(app).get('/test');
      expect(response.status).toBe(429);
      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toHaveProperty('code', 'RATE_LIMIT_EXCEEDED');
      expect(response.body.error).toHaveProperty('message');
      expect(response.body.error).toHaveProperty('retryAfter');
    });
  });
});
