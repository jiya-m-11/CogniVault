const jwt = require('jsonwebtoken');
const User = require('../models/User');

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret && process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable must be set in production.');
  }
  return secret || 'super_secret_jwt_key_change_in_production';
}

/**
 * Verifies the Bearer JWT issued by the auth service and attaches the live user record to req.user.
 */
async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    const token = authHeader.slice(7).trim();
    if (!token || token === 'null' || token === 'undefined') {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid authentication token.' });
    }
    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'Account suspended.' });
    }

    req.user = user;
    req.token = token;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

/**
 * Requires an authenticated super admin user (fail-closed, no fallback).
 */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.isAdmin !== true) {
    return res.status(403).json({ message: 'Forbidden. Super Admin access required.' });
  }
  next();
}

/**
 * Checks whether the authenticated user can access the given workspaceId.
 */
function hasWorkspaceAccess(user, workspaceId) {
  if (!user) return false;
  if (user.isAdmin === true) return true;
  if (!user.workspace || !workspaceId) return false;
  return user.workspace.toString() === workspaceId.toString();
}

module.exports = {
  requireAuth,
  requireAdmin,
  hasWorkspaceAccess,
};
