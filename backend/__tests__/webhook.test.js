/**
 * Webhook Security Tests
 * TDD RED: These tests should FAIL initially
 */

const crypto = require('crypto');

// Helper to generate valid HMAC signature
function generateSignature(payload, secret) {
  return crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex');
}

describe('Webhook Authentication', () => {
  let app, request;
  const WEBHOOK_SECRET = 'dev-webhook-secret';

  beforeAll(() => {
    process.env.NODE_ENV = 'development';
    app = require('../app').app;
    request = require('supertest');
  });

  describe('Signature Verification', () => {
    const validPayload = {
      transaction_id: 'tx123',
      user_id: 1,
      address: '0x1234567890123456789012345678901234567890',
      busd_amount: 100,
      token: 1000
    };

    it('should reject request without X-Webhook-Signature header', async () => {
      const response = await request(app)
        .post('/api/v1/webhooks/bsc/deposit-confirmed')
        .send(validPayload);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should reject request with invalid signature', async () => {
      const response = await request(app)
        .post('/api/v1/webhooks/bsc/deposit-confirmed')
        .set('X-Webhook-Signature', 'invalid-signature')
        .send(validPayload);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should accept request with valid HMAC-SHA256 signature', async () => {
      const signature = generateSignature(validPayload, WEBHOOK_SECRET);

      const response = await request(app)
        .post('/api/v1/webhooks/bsc/deposit-confirmed')
        .set('X-Webhook-Signature', signature)
        .send(validPayload);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('Payload Validation', () => {
    it('should reject request without transaction_id', async () => {
      const payload = {
        user_id: 1,
        address: '0x1234567890123456789012345678901234567890',
        busd_amount: 100
      };
      const signature = generateSignature(payload, WEBHOOK_SECRET);

      const response = await request(app)
        .post('/api/v1/webhooks/bsc/deposit-confirmed')
        .set('X-Webhook-Signature', signature)
        .send(payload);

      expect(response.status).toBe(400);
      expect(response.body.msg).toContain('transaction_id');
    });

    it('should reject request without user_id', async () => {
      const payload = {
        transaction_id: 'tx123',
        address: '0x1234567890123456789012345678901234567890',
        busd_amount: 100
      };
      const signature = generateSignature(payload, WEBHOOK_SECRET);

      const response = await request(app)
        .post('/api/v1/webhooks/bsc/deposit-confirmed')
        .set('X-Webhook-Signature', signature)
        .send(payload);

      expect(response.status).toBe(400);
      expect(response.body.msg).toContain('user_id');
    });

    it('should reject negative busd_amount', async () => {
      const payload = {
        transaction_id: 'tx123',
        user_id: 1,
        address: '0x1234567890123456789012345678901234567890',
        busd_amount: -100,
        token: 1000
      };
      const signature = generateSignature(payload, WEBHOOK_SECRET);

      const response = await request(app)
        .post('/api/v1/webhooks/bsc/deposit-confirmed')
        .set('X-Webhook-Signature', signature)
        .send(payload);

      expect(response.status).toBe(400);
      expect(response.body.msg).toContain('Invalid');
    });
  });
});
