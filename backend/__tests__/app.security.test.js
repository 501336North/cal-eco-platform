/**
 * Express Security Tests
 * TDD RED: These tests should FAIL initially
 */

describe('Express Security', () => {
  let app, request;

  beforeAll(() => {
    process.env.NODE_ENV = 'development';
    app = require('../app').app;
    request = require('supertest');
  });

  describe('Security Headers (Helmet)', () => {
    it('should include X-Content-Type-Options header', async () => {
      const response = await request(app).get('/');
      expect(response.headers['x-content-type-options']).toBe('nosniff');
    });

    it('should include X-Frame-Options header', async () => {
      const response = await request(app).get('/');
      expect(response.headers['x-frame-options']).toBeDefined();
    });

    it('should include X-XSS-Protection header', async () => {
      const response = await request(app).get('/');
      // Helmet may or may not include this, but should have some XSS protection
      expect(response.headers['x-xss-protection'] || response.headers['content-security-policy']).toBeDefined();
    });
  });

  describe('CORS Configuration', () => {
    it('should allow requests from configured origins', async () => {
      const response = await request(app)
        .options('/')
        .set('Origin', 'http://localhost:2468')
        .set('Access-Control-Request-Method', 'GET');

      expect(response.headers['access-control-allow-origin']).toBe('http://localhost:2468');
    });

    it('should not allow requests from unauthorized origins', async () => {
      const response = await request(app)
        .options('/')
        .set('Origin', 'http://evil.com')
        .set('Access-Control-Request-Method', 'GET');

      expect(response.headers['access-control-allow-origin']).not.toBe('http://evil.com');
    });
  });

  describe('Request Size Limits', () => {
    it('should reject request body exceeding size limit', async () => {
      // Generate a large payload (> 10kb default limit)
      const largePayload = { data: 'x'.repeat(20000) };

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(largePayload);

      expect(response.status).toBe(413);
    });
  });
});
