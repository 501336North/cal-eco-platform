const crypto = require('crypto');
const UserModel = require('../models/user.model');
const config = require('../config');
const logger = require('../utils/logger');

/**
 * Verify webhook signature using HMAC-SHA256
 */
function verifySignature(payload, signature) {
  if (!signature) return false;

  const expected = crypto
    .createHmac('sha256', config.WEBHOOK_SECRET)
    .update(JSON.stringify(payload))
    .digest('hex');

  try {
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  } catch {
    return false;
  }
}

/**
 * Middleware to authenticate webhook requests
 */
exports.authenticateWebhook = (req, res, next) => {
  const signature = req.headers['x-webhook-signature'];

  if (!verifySignature(req.body, signature)) {
    logger.warn('Webhook auth failed', { ip: req.ip, path: req.path });
    return res.status(401).json({ success: false, msg: 'Invalid webhook signature' });
  }
  next();
};

/**
 * Handle BSC deposit confirmation
 */
exports.bscDepositConfirmed = async (req, res) => {
  try {
    const { transaction_id, busd_amount, token, user_id, address } = req.body;

    if (!transaction_id) {
      return res.status(400).json({ success: false, msg: 'transaction_id required' });
    }
    if (!user_id || !address) {
      return res.status(400).json({ success: false, msg: 'user_id and address required' });
    }
    if (busd_amount !== undefined && (isNaN(parseFloat(busd_amount)) || parseFloat(busd_amount) < 0)) {
      return res.status(400).json({ success: false, msg: 'Invalid busd_amount' });
    }
    if (token !== undefined && (isNaN(parseFloat(token)) || parseFloat(token) < 0)) {
      return res.status(400).json({ success: false, msg: 'Invalid token amount' });
    }

    await UserModel.userBalanceUpdate({ id: transaction_id, busd_amount, token, user_id, address });
    return res.status(200).json({ success: true });
  } catch (err) {
    logger.error('Webhook error:', err);
    return res.status(500).json({ success: false, msg: 'Internal error' });
  }
};


