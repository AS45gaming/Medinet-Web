import jwt from 'jsonwebtoken';
import createError from 'http-errors';

// Dynamic secret resolution to ensure env is loaded
const getSecret = () => process.env.JWT_SECRET || 'medinet_secret_fallback_key';
const getRefreshSecret = () => process.env.REFRESH_TOKEN_SECRET || 'medinet_refresh_fallback_key';

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN || '30d';

// Generate JWT token
export const generateToken = (payload) => {
  try {
    return jwt.sign(payload, getSecret(), {
      expiresIn: JWT_EXPIRES_IN,
      issuer: 'medinet-api',
      audience: 'medinet-users'
    });
  } catch (error) {
    throw createError(500, 'Token generation failed');
  }
};

// Generate refresh token
export const generateRefreshToken = (payload) => {
  try {
    return jwt.sign(payload, getRefreshSecret(), {
      expiresIn: REFRESH_TOKEN_EXPIRES_IN,
      issuer: 'medinet-api',
      audience: 'medinet-users'
    });
  } catch (error) {
    throw createError(500, 'Refresh token generation failed');
  }
};

// Verify JWT token
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, getSecret(), {
      issuer: 'medinet-api',
      audience: 'medinet-users'
    });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw createError(401, 'Token expired');
    } else if (error.name === 'JsonWebTokenError') {
      throw createError(401, 'Invalid token');
    } else {
      throw createError(401, 'Token verification failed');
    }
  }
};

// Verify refresh token
export const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, getRefreshSecret(), {
      issuer: 'medinet-api',
      audience: 'medinet-users'
    });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw createError(401, 'Refresh token expired');
    } else if (error.name === 'JsonWebTokenError') {
      throw createError(401, 'Invalid refresh token');
    } else {
      throw createError(401, 'Refresh token verification failed');
    }
  }
};

// Decode token without verification (for inspection)
export const decodeToken = (token) => {
  try {
    return jwt.decode(token);
  } catch (error) {
    throw createError(400, 'Token decoding failed');
  }
};

export default {
  generateToken,
  generateRefreshToken,
  verifyToken,
  verifyRefreshToken,
  decodeToken
};