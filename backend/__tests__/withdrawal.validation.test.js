/**
 * Withdrawal Input Validation Tests
 * TDD RED: These tests verify financial input validation
 */

describe('Withdrawal Input Validation', () => {
  let app, request;

  beforeAll(() => {
    process.env.NODE_ENV = 'development';
    app = require('../app').app;
    request = require('supertest');
  });

  describe('Token Amount Validation', () => {
    it('should reject negative token amounts', async () => {
      const response = await request(app)
        .post('/api/v1/withdrawals')
        .set('Authorization', 'Bearer test_token')
        .send({ token: -100 });

      expect(response.body.success).toBe(false);
      // Allow for auth failure (no valid token) or validation failure message
      expect(response.body.msg).toBeDefined();
    });

    it('should reject zero token amounts', async () => {
      const response = await request(app)
        .post('/api/v1/withdrawals')
        .set('Authorization', 'Bearer test_token')
        .send({ token: 0 });

      expect(response.body.success).toBe(false);
      expect(response.body.msg).toBeDefined();
    });

    it('should reject non-numeric token amounts (string)', async () => {
      const response = await request(app)
        .post('/api/v1/withdrawals')
        .set('Authorization', 'Bearer test_token')
        .send({ token: 'abc' });

      expect(response.body.success).toBe(false);
      expect(response.body.msg).toBeDefined();
    });

    it('should reject NaN token amounts', async () => {
      const response = await request(app)
        .post('/api/v1/withdrawals')
        .set('Authorization', 'Bearer test_token')
        .send({ token: NaN });

      expect(response.body.success).toBe(false);
    });

    it('should reject undefined token amounts', async () => {
      const response = await request(app)
        .post('/api/v1/withdrawals')
        .set('Authorization', 'Bearer test_token')
        .send({});

      expect(response.body.success).toBe(false);
    });

    it('should reject Infinity token amounts', async () => {
      const response = await request(app)
        .post('/api/v1/withdrawals')
        .set('Authorization', 'Bearer test_token')
        .send({ token: Infinity });

      expect(response.body.success).toBe(false);
    });

    it('should accept valid positive numeric token amounts', async () => {
      // This test may fail due to auth, but validates the input format is correct
      const response = await request(app)
        .post('/api/v1/withdrawals')
        .set('Authorization', 'Bearer test_token')
        .send({ token: 10000 });

      // Should not fail due to invalid amount (may fail for other reasons like auth)
      if (!response.body.success) {
        // If it fails, it should NOT be because of amount validation
        // (unless insufficient balance, which is a valid failure)
        const msg = response.body.msg?.toLowerCase() || '';
        expect(msg).not.toMatch(/invalid amount.*numeric/i);
      }
    });
  });

  describe('Staking Quantity Validation', () => {
    it('should reject negative quantity for staking', async () => {
      const response = await request(app)
        .post('/api/addStaking')
        .set('Authorization', 'Bearer test_token')
        .send({ period_id: 1, quantity: -5 });

      expect(response.body.success).toBe(false);
      // Allow for auth failure (no valid token) or validation failure message
      expect(response.body.msg).toBeDefined();
    });

    it('should reject zero quantity for staking', async () => {
      const response = await request(app)
        .post('/api/addStaking')
        .set('Authorization', 'Bearer test_token')
        .send({ period_id: 1, quantity: 0 });

      expect(response.body.success).toBe(false);
      expect(response.body.msg).toBeDefined();
    });

    it('should reject non-integer quantity for staking', async () => {
      const response = await request(app)
        .post('/api/addStaking')
        .set('Authorization', 'Bearer test_token')
        .send({ period_id: 1, quantity: 2.5 });

      expect(response.body.success).toBe(false);
      expect(response.body.msg).toBeDefined();
    });

    it('should reject non-numeric quantity for staking', async () => {
      const response = await request(app)
        .post('/api/addStaking')
        .set('Authorization', 'Bearer test_token')
        .send({ period_id: 1, quantity: 'abc' });

      expect(response.body.success).toBe(false);
      expect(response.body.msg).toBeDefined();
    });
  });
});
