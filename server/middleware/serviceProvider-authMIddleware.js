import jwt from 'jsonwebtoken';
import ServiceProvider from '../models/ServiceProviderAdmin.js';

/**
 * Service Provider Auth Middleware
 * Verifies JWT token and attaches full provider data to req.user
 */
export const serviceProviderAuth = async (req, res, next) => {
    try {
        // Extract token from Authorization header
        const authHeader = req.header('Authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.',
            });
        }

        const token = authHeader.replace('Bearer ', '');

        // Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Fetch provider from database (exclude sensitive fields)
        const provider = await ServiceProvider.findById(decoded.providerId).select(
            '-password -uniqueToken'
        );

        if (!provider) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token. Provider not found.',
            });
        }

        if (!provider.isActive) {
            return res.status(403).json({
                success: false,
                message: 'Account is deactivated. Please contact support.',
            });
        }

        // Attach provider data to req.user for downstream use
        req.user = {
            providerId: provider._id,
            organizationName: provider.organizationName,
            organizationType: provider.organizationType,
            workRole: provider.workRole,
            email: provider.email,
            phone: provider.phone,
            address: provider.address,
            city: provider.city,
            state: provider.state,
            country: provider.country,
            isVerified: provider.isVerified,
            isActive: provider.isActive,
            createdAt: provider.createdAt,
        };

        // Also keep full provider doc available
        req.provider = provider;
        req.providerId = provider._id;

        next();
    } catch (error) {
        console.error('ServiceProvider Auth Middleware Error:', error.message);

        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Invalid token.',
            });
        }

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token has expired. Please login again.',
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Internal server error during authentication.',
        });
    }
};

export default serviceProviderAuth;