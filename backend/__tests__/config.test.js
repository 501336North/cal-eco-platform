/**
 * Config Security Tests
 * TDD RED: These tests should FAIL initially
 */

describe('Config Security', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  describe('Production Environment Validation', () => {
    it('should throw error when JWT_SECRET_KEY missing in production', () => {
      process.env.NODE_ENV = 'production';
      delete process.env.JWT_SECRET_KEY;

      expect(() => {
        require('../config');
      }).toThrow('JWT_SECRET_KEY');
    });

    it('should throw error when WEBHOOK_SECRET missing in production', () => {
      process.env.NODE_ENV = 'production';
      process.env.JWT_SECRET_KEY = 'test-secret';
      delete process.env.WEBHOOK_SECRET;

      expect(() => {
        require('../config');
      }).toThrow('WEBHOOK_SECRET');
    });

    it('should not throw in development without env vars', () => {
      process.env.NODE_ENV = 'development';
      delete process.env.JWT_SECRET_KEY;
      delete process.env.WEBHOOK_SECRET;

      expect(() => {
        require('../config');
      }).not.toThrow();
    });
  });

  describe('CORS_ORIGINS Configuration', () => {
    it('should parse CORS_ORIGINS from comma-separated string', () => {
      process.env.NODE_ENV = 'development';
      process.env.CORS_ORIGINS = 'http://a.com, http://b.com';

      const config = require('../config');
      expect(config.CORS_ORIGINS).toEqual(['http://a.com', 'http://b.com']);
    });

    it('should use default CORS_ORIGINS in development', () => {
      process.env.NODE_ENV = 'development';
      delete process.env.CORS_ORIGINS;

      const config = require('../config');
      expect(config.CORS_ORIGINS).toContain('http://localhost:2468');
    });
  });

  describe('Config Values', () => {
    it('should expose WEBHOOK_SECRET config', () => {
      process.env.NODE_ENV = 'development';
      const config = require('../config');
      expect(config).toHaveProperty('WEBHOOK_SECRET');
    });

    it('should expose MAX_REQUEST_SIZE config', () => {
      process.env.NODE_ENV = 'development';
      const config = require('../config');
      expect(config).toHaveProperty('MAX_REQUEST_SIZE');
    });
  });
});
