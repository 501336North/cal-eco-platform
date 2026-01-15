/**
 * Security: Error Response Sanitization Tests
 * TDD RED: These tests verify that error responses do not leak stack traces
 */

describe('Error Response Sanitization', () => {
  let app, request;

  beforeAll(() => {
    process.env.NODE_ENV = 'development';
    app = require('../app').app;
    request = require('supertest');
  });

  describe('Error responses should not contain stack traces', () => {
    it('should not include err object in error responses', async () => {
      // Make a request that would trigger an error in the catch block
      // We test by checking the response structure
      const response = await request(app)
        .get('/api/transaction-history')
        .set('Authorization', 'Bearer invalid_token_to_trigger_error');

      // Response should not contain 'err' or 'stack' properties
      if (!response.body.success) {
        expect(response.body).not.toHaveProperty('err');
        expect(response.body).not.toHaveProperty('stack');
        expect(JSON.stringify(response.body)).not.toContain('at ');
        expect(JSON.stringify(response.body)).not.toContain('.js:');
      }
    });

    it('should not expose internal error details in withdrawal history endpoint', async () => {
      const response = await request(app)
        .get('/api/withdraw-history')
        .set('Authorization', 'Bearer invalid_token');

      if (!response.body.success) {
        expect(response.body).not.toHaveProperty('err');
        expect(response.body).not.toHaveProperty('stack');
      }
    });

    it('should not expose internal error details in staking history endpoint', async () => {
      const response = await request(app)
        .get('/api/staking-history')
        .set('Authorization', 'Bearer invalid_token');

      if (!response.body.success) {
        expect(response.body).not.toHaveProperty('err');
        expect(response.body).not.toHaveProperty('stack');
      }
    });

    it('should not expose internal error details in plan details endpoint', async () => {
      const response = await request(app)
        .get('/api/plan-details');

      if (!response.body.success) {
        expect(response.body).not.toHaveProperty('err');
        expect(response.body).not.toHaveProperty('stack');
      }
    });
  });

  describe('Error responses should have safe structure', () => {
    it('should only contain success and msg fields in error responses', async () => {
      const response = await request(app)
        .post('/api/busd-deposit')
        .set('Authorization', 'Bearer invalid')
        .send({ busd_amount: 100 });

      // Even error responses should follow a safe structure
      if (!response.body.success) {
        const allowedKeys = ['success', 'msg', 'message', 'data', 'errors'];
        const responseKeys = Object.keys(response.body);

        responseKeys.forEach(key => {
          // Ensure no 'err' key exists (which would leak stack traces)
          expect(key).not.toBe('err');
          expect(key).not.toBe('error');
          expect(key).not.toBe('stack');
        });
      }
    });
  });
});
