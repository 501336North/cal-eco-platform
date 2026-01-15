/**
 * Auth Middleware Tests
 * TDD RED: These tests should FAIL initially
 */

const jwt = require('jsonwebtoken');

describe('Auth Middleware', () => {
  let app, request;
  const JWT_SECRET = 'dev-only-secret-change-in-production';

  beforeAll(() => {
    process.env.NODE_ENV = 'development';
    app = require('../app').app;
    request = require('supertest');
  });

  // Helper to generate test tokens
  function generateToken(payload) {
    return jwt.sign(payload, JWT_SECRET);
  }

  describe('ensureWebToken', () => {
    // Using a protected endpoint to test the middleware
    const protectedEndpoint = '/api/v1/users/me';

    it('should authenticate with "Bearer <token>" format', async () => {
      const token = generateToken({ id: 1, address: '0x123', email: 'test@test.com' });

      const response = await request(app)
        .get(protectedEndpoint)
        .set('Authorization', `Bearer ${token}`);

      // Should not return 401/403 (auth passed, might return 404 or other)
      expect([401, 403]).not.toContain(response.status);
    });

    it('should authenticate with raw token (legacy format)', async () => {
      const token = generateToken({ id: 1, address: '0x123', email: 'test@test.com' });

      const response = await request(app)
        .get(protectedEndpoint)
        .set('Authorization', token);

      expect([401, 403]).not.toContain(response.status);
    });

    it('should return 401 with message for missing token', async () => {
      const response = await request(app)
        .get(protectedEndpoint);

      expect(response.status).toBe(401);
      expect(response.body.msg).toBeDefined();
    });

    it('should return 401 with message for invalid token', async () => {
      const response = await request(app)
        .get(protectedEndpoint)
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
      expect(response.body.msg).toBeDefined();
    });
  });

  describe('ensureWebTokenForAdmin', () => {
    // Using an admin endpoint to test the middleware
    const adminEndpoint = '/api/getuserlist';

    it('should accept token with cpadmin role', async () => {
      const token = generateToken({ id: 1, role: 'cpadmin' });

      const response = await request(app)
        .get(adminEndpoint)
        .set('Authorization', `Bearer ${token}`);

      // Should not return 401/403 (auth passed)
      expect([401, 403]).not.toContain(response.status);
    });

    it('should reject token without cpadmin role', async () => {
      const token = generateToken({ id: 1, role: 'user' });

      const response = await request(app)
        .get(adminEndpoint)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(403);
    });

    it('should reject token with no role field', async () => {
      const token = generateToken({ id: 1 });

      const response = await request(app)
        .get(adminEndpoint)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(403);
    });
  });
});
