import jwt from 'jsonwebtoken';
import ServiceProvider from '../models/ServiceProviderAdmin.js';

// Auth middleware to verify JWT and attach provider data
export const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch provider from database
    const provider = await ServiceProvider.findById(decoded.providerId).select('-password -uniqueToken');

    if (!provider) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. Provider not found.'
      });
    }

    // Attach provider data to request object
    req.provider = provider;
    req.providerId = decoded.providerId;

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token.'
      });
    } else if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired.'
      });
    } else {
      return res.status(500).json({
        success: false,
        message: 'Internal server error in authentication.'
      });
    }
  }
};

// Optional: Get provider profile endpoint
export const getProviderProfile = async (req, res) => {
  try {
    const provider = req.provider; // Already attached by authMiddleware

    res.json({
      success: true,
      data: {
        organizationName: provider.organizationName,
        organizationType: provider.organizationType,
        workRole: provider.workRole,
        email: provider.email,
        phone: provider.phone,
        address: provider.address,
        city: provider.city,
        state: provider.state,
        country: provider.country,
        createdAt: provider.createdAt
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile.'
    });
  }
};

export default { authMiddleware, getProviderProfile };
