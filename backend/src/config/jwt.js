require('dotenv').config();

const secret = process.env.JWT_SECRET;
if (!secret?.trim() && (process.env.RENDER || process.env.NODE_ENV === 'production')) {
  throw new Error('Set JWT_SECRET in the backend environment before starting TruckMania.');
}

module.exports = secret || 'dev-secret-change-me';
