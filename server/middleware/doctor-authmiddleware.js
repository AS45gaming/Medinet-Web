
import jwt from 'jsonwebtoken';
import Doctor from '../models/Doctor.js';
import createError from 'http-errors';

const JWT_SECRET = process.env.JWT_SECRET || 'your-fallback-secret-key';

export const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    console.log('[Auth Middleware] Token present:', token ? 'YES' : 'NO');

    if (!token) {
      console.log('[Auth Middleware] No token provided');
      throw createError(401, 'Not authorized to access this route');
    }

    try {
      // Verify with same options used during token generation
      const decoded = jwt.verify(token, JWT_SECRET, {
        issuer: 'medinet-api',
        audience: 'medinet-users'
      });
      
      console.log('[Auth Middleware] Token decoded successfully, doctor id:', decoded.id);
      
      const doctor = await Doctor.findById(decoded.id).select('-password');
      if (!doctor) {
        console.log('[Auth Middleware] Doctor not found for id:', decoded.id);
        throw createError(401, 'Doctor not found');
      }

      if (!doctor.isActive) {
        console.log('[Auth Middleware] Doctor account is deactivated');
        throw createError(401, 'Account is deactivated');
      }

      console.log('[Auth Middleware] Auth successful for doctor:', doctor.email);
      req.user = doctor;
      next();
    } catch (error) {
      console.log('[Auth Middleware] Token verification failed:', error.message);
      if (error.name === 'TokenExpiredError') {
        throw createError(401, 'Token expired, please login again');
      } else if (error.name === 'JsonWebTokenError') {
        throw createError(401, 'Invalid token');
      }
      throw createError(401, 'Not authorized to access this route');
    }
  } catch (error) {
    next(error);
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(createError(403, `User role ${req.user.role} is not authorized to access this route`));
    }
    next();
  };
};