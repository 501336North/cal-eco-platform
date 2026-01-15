/**
 * Routes Security Tests
 * TDD RED: Path traversal prevention tests
 */

describe('Routes Security', () => {
  let app, request;

  beforeAll(() => {
    process.env.NODE_ENV = 'development';
    app = require('../app').app;
    request = require('supertest');
  });

  describe('Image Path Traversal Prevention', () => {
    // Note: Express normalizes basic ../ at router level, returning 404
    // Our handler catches encoded variants that bypass Express normalization

    it('should reject encoded path traversal attempt (%2e%2e)', async () => {
      const response = await request(app).get('/api/images/%2e%2e%2fconfig.js');
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject double-encoded path traversal', async () => {
      const response = await request(app).get('/api/images/%252e%252e%252fconfig.js');
      expect(response.status).toBe(400);
    });

    it('should reject path with encoded slash', async () => {
      const response = await request(app).get('/api/images/foo%2fbar.png');
      expect(response.status).toBe(400);
    });

    it('should reject path with encoded backslash', async () => {
      const response = await request(app).get('/api/images/foo%5cbar.png');
      expect(response.status).toBe(400);
    });

    it('should return 404 for valid image path that does not exist', async () => {
      const response = await request(app).get('/api/images/nonexistent.png');
      expect(response.status).toBe(404);
    });
  });
});
