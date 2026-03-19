

import createError from 'http-errors';
import { verifyToken } from '../config/jwt.js';
import Patient from '../models/Patient.js';

export const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Token received:`, token);

    if (!token) {
      console.error(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] No token provided`);
      throw createError(401, 'Authentication token required');
    }

    const decoded = verifyToken(token);
    console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Token decoded for user:`, decoded.id);

    // Set the user ID from the decoded token (not the full patient object)
    req.user = { id: decoded.id };

    next();
  } catch (error) {
    const KolkataTime = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    console.error(`[${KolkataTime}] Auth Error: ${error.message} (Name: ${error.name})`);

    if (error.name === 'TokenExpiredError' || error.message.includes('expired')) {
      return next(createError(401, 'Your session has expired. Please log in again.'));
    }
    next(createError(401, 'Invalid or expired token'));
  }
};

// Optional auth middleware - extracts user if token is present but doesn't fail if missing
export const optionalAuthMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (token) {
      try {
        const decoded = verifyToken(token);
        req.user = { id: decoded.id };
        console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Optional auth - User authenticated:`, decoded.id);
      } catch (error) {
        console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Optional auth - Invalid token, continuing as guest`);
        // Continue without setting user
      }
    } else {
      console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Optional auth - No token, continuing as guest`);
    }

    next();
  } catch (error) {
    // Always continue even if there's an error
    next();
  }
};

export const restrictToVerified = async (req, res, next) => {
  try {
    console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Checking verification for user ID:`, req.user.id);

    const patient = await Patient.findById(req.user.id);
    if (!patient) {
      console.error(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Patient not found in restrictToVerified:`, req.user.id);
      throw createError(404, 'Patient not found');
    }

    if (!patient.isVerified) {
      console.error(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Account not verified for ID:`, req.user.id);
      throw createError(403, 'Account not verified');
    }

    console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] User verified:`, req.user.id);
    next();
  } catch (error) {
    console.error(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Error in restrictToVerified:`, error.message);
    next(error);
  }
};