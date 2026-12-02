const crypto = require('crypto');

/**
 * Compare a candidate password against ADMIN_PASSWORD using constant-time comparison.
 * Hashing both inputs ensures equal buffer lengths for crypto.timingSafeEqual.
 * @param {string} candidate
 * @returns {boolean}
 */
function verifyAdminPassword(candidate) {
  if (typeof candidate !== 'string' || !process.env.ADMIN_PASSWORD) {
    return false;
  }

  const candidateHash = crypto.createHash('sha256').update(candidate, 'utf8').digest();
  const expectedHash = crypto.createHash('sha256').update(process.env.ADMIN_PASSWORD, 'utf8').digest();

  return crypto.timingSafeEqual(candidateHash, expectedHash);
}

/**
 * Middleware to ensure the request belongs to an authenticated administrator session.
 */
function requireAdmin(req, res, next) {
  if (req.session && req.session.isAdmin === true) {
    return next();
  }

  return res.status(401).json({
    success: false,
    message: 'غير مصرح لك بالوصول، يرجى تسجيل الدخول كمدير أولاً',
    errors: []
  });
}

module.exports = {
  verifyAdminPassword,
  requireAdmin
};
