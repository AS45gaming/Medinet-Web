/**
 * Security Logger Middleware
 * Logs all security-related requests for audit trail
 */

import { logger } from '../../utils/logger.js';

export const securityLogger = (req, res, next) => {
    const startTime = Date.now();

    // Log request
    logger.info('Security API Request', {
        method: req.method,
        path: req.path,
        ip: req.ip || req.connection.remoteAddress,
        user: req.user?.email || 'anonymous',
        user_agent: req.get('user-agent'),
        timestamp: new Date().toISOString()
    });

    // Capture response
    const originalSend = res.send;
    res.send = function (data) {
        const duration = Date.now() - startTime;

        // Log response
        logger.info('Security API Response', {
            method: req.method,
            path: req.path,
            status: res.statusCode,
            duration: `${duration}ms`,
            ip: req.ip || req.connection.remoteAddress,
            user: req.user?.email || 'anonymous',
            timestamp: new Date().toISOString()
        });

        originalSend.call(this, data);
    };

    next();
};