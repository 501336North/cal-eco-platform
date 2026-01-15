require('dotenv').config();

const nodeEnv = process.env.NODE_ENV || 'development';

// Production environment validation
if (nodeEnv === 'production') {
  if (!process.env.JWT_SECRET_KEY) {
    throw new Error('JWT_SECRET_KEY environment variable is required in production');
  }
  if (!process.env.WEBHOOK_SECRET) {
    throw new Error('WEBHOOK_SECRET environment variable is required in production');
  }
}

module.exports = {
  JWT_SECRET_KEY: process.env.JWT_SECRET_KEY || 'dev-only-secret-change-in-production',
  SESSION_EXPIRES_IN: process.env.SESSION_EXPIRES_IN || '24h',
  WEBHOOK_SECRET: process.env.WEBHOOK_SECRET || 'dev-webhook-secret',
  CORS_ORIGINS: process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',').map(s => s.trim())
    : ['http://localhost:2468', 'http://localhost:3000'],
  MAX_REQUEST_SIZE: process.env.MAX_REQUEST_SIZE || '10kb',
  imageUrl: process.env.IMAGE_URL || '',
  contractAddress: process.env.CONTRACT_ADDRESS || '0x98Ff86eD5B0dDd3C85115845A90A6066C25bedf9',
  clientDepositAddress: process.env.CLIENT_DEPOSIT_ADDRESS || '0xEfcd2e9ca6483147A25a106C654a6E557eb8f916',
  port: parseInt(process.env.PORT || '1357', 10),
  nodeEnv,
  blockedAddresses: (process.env.BLOCKED_ADDRESSES || '0x91db0dbd7ee9ea405852f65f044739c90cd076d5').split(',').filter(Boolean),
};
